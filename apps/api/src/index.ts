
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync, createReadStream } from "node:fs";
import { resolve, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import fastifyWebsocket from "@fastify/websocket";
import { webhookCallback } from "grammy";
import {
  createAdminBot,
  createBot,
  parseAdminTelegramIds,
  resolveWebAppUrls,
} from "@mcee77/bot";
import { openDatabase, resolveAvatarDir } from "@mcee77/db";
import {
  MAX_AVATAR_BYTES,
  clampKarateScore,
  publicDisplayName,
} from "@mcee77/shared";
import { registerAdminRoutes } from "./admin/routes.js";
import {
  resolveTelegramIdentity,
  upsertFromIdentity,
  type IdentityBody,
} from "./auth-identity.js";

loadEnv({ path: resolve(process.cwd(), "../../.env") });
loadEnv();

const __dirname = dirname(fileURLToPath(import.meta.url));
const { users, config: dbConfig } = await openDatabase();
const dbPersistence = dbConfig.persistence;
const host = process.env.API_HOST ?? "0.0.0.0";
/** Railway / Render inject PORT; fall back to API_PORT for local. */
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
const adminBotToken = process.env.ADMIN_BOT_TOKEN?.trim() ?? "";
const adminTelegramIds = parseAdminTelegramIds(
  process.env.ADMIN_TELEGRAM_IDS,
);
const allowDevScoreSubmit = process.env.ALLOW_DEV_SCORE_SUBMIT === "true";

const webAppUrl =
  process.env.WEBAPP_URL?.trim().replace(/\/?$/, "") ||
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : "");

const { miniAppUrl } = resolveWebAppUrls(webAppUrl);

const botModeRaw = (process.env.BOT_MODE ?? "").trim().toLowerCase();
const botMode: "webhook" | "long_polling" | "none" =
  botModeRaw === "webhook" ||
  botModeRaw === "long_polling" ||
  botModeRaw === "none"
    ? botModeRaw
    : process.env.NODE_ENV === "production"
      ? "webhook"
      : "none";

const webhookPath =
  process.env.TELEGRAM_WEBHOOK_PATH?.trim() || "/telegram/webhook";
const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || undefined;

const userCountAtBoot = await users.countUsers();
const avatarRoot = resolveAvatarDir(dbConfig);
mkdirSync(avatarRoot, { recursive: true });

console.log(
  `[db] driver=${dbPersistence.driver}` +
    (dbPersistence.absolutePath
      ? ` path=${dbPersistence.absolutePath}`
      : " path=(postgres)") +
    ` users=${userCountAtBoot}` +
    ` persistent=${dbPersistence.persistent}` +
    (dbPersistence.volumeMountPath
      ? ` volumeMount=${dbPersistence.volumeMountPath}`
      : " volumeMount=(none)"),
);
if (dbPersistence.warning) {
  console.warn(`[db] WARNING: ${dbPersistence.warning}`);
}

const app = Fastify({ logger: true, bodyLimit: MAX_AVATAR_BYTES + 64_000 });
await app.register(fastifyWebsocket);

// MINI APP GLOBAL PRESENCE: distinct verified Telegram accounts currently connected.
type PresenceSocket = { send: (data: string) => void; readyState: number };
type PresenceSession = { socket: PresenceSocket; telegramId: number; lastSeen: number };
const presenceSessions = new Map<number, Set<PresenceSession>>();
const PRESENCE_TTL_MS = 45_000;
const PRESENCE_SWEEP_MS = 5_000;
let lastPresenceCount = -1;

const getPresenceCount = (now = Date.now()) => {
  let count = 0;
  for (const [telegramId, sessions] of presenceSessions) {
    let active = false;
    for (const session of sessions) {
      if (session.socket.readyState === 1 && now - session.lastSeen <= PRESENCE_TTL_MS) {
        active = true;
        break;
      }
    }
    if (active) count++;
    else presenceSessions.delete(telegramId);
  }
  return count;
};

const broadcastPresence = (force = false) => {
  const now = Date.now();
  const count = getPresenceCount(now);
  if (!force && count === lastPresenceCount) return;
  lastPresenceCount = count;
  const payload = JSON.stringify({ type: "presence_count", count, at: now });
  for (const sessions of presenceSessions.values()) {
    for (const session of sessions) {
      if (session.socket.readyState === 1 && now - session.lastSeen <= PRESENCE_TTL_MS) {
        try { session.socket.send(payload); } catch { /* disconnected socket */ }
      }
    }
  }
};

const removePresenceSession = (session: PresenceSession) => {
  const sessions = presenceSessions.get(session.telegramId);
  if (!sessions) return;
  sessions.delete(session);
  if (sessions.size === 0) presenceSessions.delete(session.telegramId);
  broadcastPresence(true);
};

app.get("/ws/presence", { websocket: true }, (socket, request) => {
  let session: PresenceSession | null = null;
  socket.on("message", (raw: unknown) => {
    void (async () => {
      let msg: any;
      try { msg = JSON.parse(String(raw)); }
      catch { socket.send(JSON.stringify({ type: "error", message: "Invalid message" })); return; }

      if (!session) {
        if (msg?.type !== "join" || typeof msg.initData !== "string" || !msg.initData.trim()) {
          socket.send(JSON.stringify({ type: "error", message: "Telegram Mini App authentication required" }));
          socket.close();
          return;
        }
        const identity = resolveTelegramIdentity(
          { initData: msg.initData },
          { botToken, allowDevScoreSubmit: false, log: request.log },
        );
        if (!identity.ok) {
          socket.send(JSON.stringify({ type: "error", message: "Telegram verification failed" }));
          socket.close();
          return;
        }
        session = { socket, telegramId: identity.telegramId, lastSeen: Date.now() };
        let sessions = presenceSessions.get(identity.telegramId);
        if (!sessions) { sessions = new Set<PresenceSession>(); presenceSessions.set(identity.telegramId, sessions); }
        sessions.add(session);
        broadcastPresence(true);
        return;
      }

      if (msg?.type === "ping") {
        session.lastSeen = Date.now();
        const sessions = presenceSessions.get(session.telegramId);
        if (!sessions) {
          const restored = new Set<PresenceSession>([session]);
          presenceSessions.set(session.telegramId, restored);
          broadcastPresence(true);
        } else if (!sessions.has(session)) {
          sessions.add(session);
          broadcastPresence(true);
        }
        try { socket.send(JSON.stringify({ type: "pong", at: session.lastSeen })); } catch { /* disconnected */ }
      }
    })().catch((error) => {
      request.log.error({ error }, "Mini App presence websocket failed");
      if (session) removePresenceSession(session);
    });
  });
  socket.on("close", () => { if (session) removePresenceSession(session); });
  socket.on("error", () => { if (session) removePresenceSession(session); });
});

const presenceSweep = setInterval(() => {
  const before = lastPresenceCount;
  const count = getPresenceCount();
  if (count !== before) broadcastPresence(true);
}, PRESENCE_SWEEP_MS);
presenceSweep.unref();

// BURCHAK real-time matchmaking. Single-process in-memory rooms.
type CornerSide = "white" | "black";
type CornerBoard = (CornerSide | null)[][];
type CornerMove = {
  to: [number, number];
  path: [number, number][];
  type: "step" | "jump";
};
type CornerSocket = { send: (data: string) => void; readyState: number; close?: () => void };
type CornerPlayer = {
  socket: CornerSocket; telegramId: number; name: string;
  side: CornerSide | null; roomId?: string; queueTimer?: ReturnType<typeof setTimeout>;
};
type CornerRoom = {
  id: string; players: [CornerPlayer, CornerPlayer]; board: CornerBoard;
  turn: CornerSide; turnTimer?: ReturnType<typeof setTimeout>;
};
const cornerQueue: CornerPlayer[] = [];
const cornerRooms = new Map<string, CornerRoom>();
const cornerPlayers = new Map<number, CornerPlayer>();
let cornerRoomSequence = 0;
const CORNER_QUEUE_MS = 30_000;
const CORNER_TURN_MS = 30_000;
const cornerInitialBoard = (): CornerBoard => {
  const board: CornerBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) board[r]![c] = "black";
  for (let r = 5; r < 8; r++) for (let c = 4; c < 8; c++) board[r]![c] = "white";
  return board;
};
const cornerSend = (player: CornerPlayer, payload: unknown) => {
  if (player.socket.readyState === 1) {
    try { player.socket.send(JSON.stringify(payload)); } catch { /* disconnected */ }
  }
};
const cornerBroadcast = (room: CornerRoom, payload: unknown) => room.players.forEach((p) => cornerSend(p, payload));
const cornerInside = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
const cornerMoves = (board: CornerBoard, from: [number, number]): CornerMove[] => {
  const [r, c] = from;
  if (!cornerInside(r, c) || !board[r]![c]) return [];

  const result: CornerMove[] = [];
  const dirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (cornerInside(nr, nc) && board[nr]![nc] === null) {
      result.push({ to: [nr, nc], path: [[nr, nc]], type: "step" });
    }
  }

  const work = board.map((row) => row.slice());
  const visited = new Set([`${r},${c}`]);
  const found = new Map<string, CornerMove>();

  const explore = (cr: number, cc: number, path: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      const mr = cr + dr;
      const mc = cc + dc;
      const tr = cr + 2 * dr;
      const tc = cc + 2 * dc;
      if (
        !cornerInside(mr, mc) ||
        !cornerInside(tr, tc) ||
        work[mr]![mc] === null ||
        work[tr]![tc] !== null
      ) continue;

      const key = `${tr},${tc}`;
      if (visited.has(key)) continue;

      work[cr]![cc] = null;
      work[tr]![tc] = board[r]![c] ?? null;
      visited.add(key);
      const nextPath = [...path, [tr, tc] as [number, number]];
      const previous = found.get(key);
      if (!previous || nextPath.length > previous.path.length) {
        found.set(key, { to: [tr, tc], path: nextPath, type: "jump" });
      }

      explore(tr, tc, nextPath);
      visited.delete(key);
      work[tr]![tc] = null;
      work[cr]![cc] = board[r]![c] ?? null;
    }
  };

  explore(r, c, []);
  return [...result, ...found.values()];
};
const cornerApply = (board:CornerBoard,from:[number,number],to:[number,number]) => {
  const move=cornerMoves(board,from).find(m=>m.to[0]===to[0]&&m.to[1]===to[1]);
  if (!move) return null;
  const next=board.map(row=>row.slice()); let cur=from;
  for (const landing of move.path) { next[landing[0]]![landing[1]] = next[cur[0]]![cur[1]] ?? null; next[cur[0]]![cur[1]]=null; cur=landing; }
  return {board:next,move};
};
const cornerWinner = (board: CornerBoard): CornerSide | null => {
  const whiteWon = board.slice(0,3).every(row=>row.slice(0,4).every(piece=>piece==="white"));
  const blackWon = board.slice(5).every(row=>row.slice(4).every(piece=>piece==="black"));
  return whiteWon ? "white" : blackWon ? "black" : null;
};
const cornerClearRoom = (room:CornerRoom) => {
  if (room.turnTimer) clearTimeout(room.turnTimer);
  cornerRooms.delete(room.id);
  room.players.forEach(p=>{ p.roomId=undefined; p.side=null; });
};
const cornerArmTurn = (room:CornerRoom) => {
  if (room.turnTimer) clearTimeout(room.turnTimer);
  room.turnTimer=setTimeout(()=>{
    const loser=room.players.find(p=>p.side===room.turn);
    const winner=room.players.find(p=>p!==loser);
    if (winner) cornerSend(winner,{type:"game_over",result:"win",message:"Raqib 30 soniya ichida yurish qilmadi. Siz g‘alaba qozondingiz."});
    if (loser) cornerSend(loser,{type:"game_over",result:"loss",message:"30 soniya ichida yurish qilinmadi. Mag‘lub bo‘ldingiz."});
    cornerClearRoom(room);
  },CORNER_TURN_MS);
};
const cornerLeave = (player:CornerPlayer, reason="Raqib aloqani uzdi") => {
  const qi=cornerQueue.indexOf(player); if(qi>=0) cornerQueue.splice(qi,1);
  if(player.queueTimer){clearTimeout(player.queueTimer);player.queueTimer=undefined;}
  if(player.roomId){
    const room=cornerRooms.get(player.roomId);
    if(room){
      const other=room.players.find(p=>p!==player);
      if(other) cornerSend(other,{type:"game_over",result:"win",message:`${reason}. Siz g‘alaba qozondingiz.`});
      cornerClearRoom(room);
    }
  }
  if(cornerPlayers.get(player.telegramId)===player) cornerPlayers.delete(player.telegramId);
};
const cornerMatch = (a:CornerPlayer,b:CornerPlayer) => {
  if(a.queueTimer) clearTimeout(a.queueTimer); if(b.queueTimer) clearTimeout(b.queueTimer);
  const id=`corner-${Date.now().toString(36)}-${(++cornerRoomSequence).toString(36)}`;
  a.side="white"; b.side="black"; a.roomId=id; b.roomId=id;
  const room:CornerRoom={id,players:[a,b],board:cornerInitialBoard(),turn:"white"};
  cornerRooms.set(id,room);
  for(const p of room.players) cornerSend(p,{type:"matched",roomId:id,side:p.side,board:room.board,turn:room.turn,opponent:room.players.find(x=>x!==p)?.name??"Raqib",you:p.name});
  cornerArmTurn(room);
};
app.get("/ws/corners",{websocket:true},(socket,request)=>{
  let player:CornerPlayer|null=null;
  socket.on("message",(raw:unknown)=>{
    void (async()=>{
      let msg:any;
      try{msg=JSON.parse(String(raw));}catch{socket.send(JSON.stringify({type:"error",message:"Xabar formati noto‘g‘ri"}));return;}
      if(!player){
        if(msg?.type!=="join"||typeof msg.initData!=="string"||!msg.initData){socket.send(JSON.stringify({type:"error",message:"Telegram Mini App orqali kiring"}));socket.close();return;}
        const identity=resolveTelegramIdentity({initData:msg.initData},{botToken,allowDevScoreSubmit:false,log:request.log});
        if(!identity.ok){socket.send(JSON.stringify({type:"error",message:"Telegram tasdiqlash xatosi. Mini Appni qayta oching."}));socket.close();return;}
        const user=await upsertFromIdentity(users,identity);
        const old=cornerPlayers.get(identity.telegramId);
        if(old){cornerLeave(old,"Hisob boshqa oynada ochildi");try{old.socket.close?.();}catch{}}
        player={socket,telegramId:identity.telegramId,name:publicDisplayName(user)||identity.displayName,side:null};
        cornerPlayers.set(player.telegramId,player);
        const idx=cornerQueue.findIndex(p=>p.telegramId!==player!.telegramId&&p.socket.readyState===1);
        if(idx<0){
          cornerQueue.push(player);
          cornerSend(player,{type:"searching",message:"Raqib qidirilmoqda..."});
          player.queueTimer=setTimeout(()=>{
            const i=cornerQueue.indexOf(player!); if(i>=0) cornerQueue.splice(i,1);
            player!.queueTimer=undefined;
            if(cornerPlayers.get(player!.telegramId)===player) cornerPlayers.delete(player!.telegramId);
            cornerSend(player!,{type:"search_timeout",message:"Ishtirokchi topilmadi"});
          },CORNER_QUEUE_MS);
        }else{
          const opponent=cornerQueue.splice(idx,1)[0]!;
          cornerMatch(opponent,player);
        }
        return;
      }
      if(msg?.type==="ping"){cornerSend(player,{type:"pong",at:Date.now()});return;}
      if(msg?.type==="cancel_search"){cornerLeave(player,"Qidiruv bekor qilindi");cornerSend(player,{type:"cancelled"});return;}
      if(msg?.type==="move"){
        const room=player.roomId?cornerRooms.get(player.roomId):undefined;
        if(!room||!player.side){cornerSend(player,{type:"error",message:"O‘yin xonasi topilmadi"});return;}
        if(room.turn!==player.side){cornerSend(player,{type:"error",message:"Hozir raqibning navbati"});return;}
        const valid=(v:any):v is [number,number]=>Array.isArray(v)&&v.length===2&&v.every((n:any)=>Number.isInteger(n)&&n>=0&&n<8);
        if(!valid(msg.from)||!valid(msg.to)){cornerSend(player,{type:"error",message:"Yurish koordinatasi noto‘g‘ri"});return;}
        const from=msg.from as [number,number],to=msg.to as [number,number];
        if(room.board[from[0]]![from[1]]!==player.side){cornerSend(player,{type:"error",message:"Tanlangan dona sizniki emas"});return;}
        const applied=cornerApply(room.board,from,to);
        if(!applied){cornerSend(player,{type:"error",message:"Bu katakka yurish taqiqlangan"});return;}
        room.board=applied.board;
        room.turn=player.side==="white"?"black":"white";
        const winner=cornerWinner(room.board);
        cornerBroadcast(room,{type:"state",board:room.board,turn:room.turn,lastMove:{from,to},winner});
        if(winner){cornerBroadcast(room,{type:"game_over",result:"finished",winner,message:winner===player.side?"Siz g‘alaba qozondingiz!":"Raqib g‘alaba qozondi."});cornerClearRoom(room);}
        else cornerArmTurn(room);
      }
    })().catch(error=>{request.log.error({error},"BURCHAK websocket message failed");if(player)cornerSend(player,{type:"error",message:"Serverda xatolik yuz berdi"});});
  });
  socket.on("close",()=>{if(player)cornerLeave(player);});
  socket.on("error",()=>{if(player)cornerLeave(player);});
});



app.get("/healthz", async () => ({
  ok: true,
  service: "game-bot-api",
  miniApp: "/app/",
  cornersWebSocket: "/ws/corners",
  miniAppOnline: getPresenceCount(),
  karate: "/karate/",
  cityStrike: "/karate/",
  botMode,
  webhookPath: botMode === "webhook" ? webhookPath : null,
  adminBot: Boolean(adminBotToken && adminTelegramIds.size > 0 && botToken),
  adminIdsConfigured: adminTelegramIds.size,
  /** Active persistence driver — postgres when DATABASE_URL is set. */
  databaseDriver: dbPersistence.driver,
  /** Absolute SQLite path, or null when using Postgres (no secrets). */
  databasePath: dbPersistence.absolutePath,
  users: await users.countUsers(),
  dbPersistent: dbPersistence.persistent,
  volumeMount: dbPersistence.volumeMountPath,
}));

app.get("/api/v1/leaderboard", async (request) => {
  const query = request.query as { limit?: string };
  const limit = Math.min(Math.max(Number(query.limit ?? 10) || 10, 1), 50);
  return { items: await users.getLeaderboard(limit) };
});

function userPayload(user: Awaited<ReturnType<typeof upsertFromIdentity>>) {
  return {
    ...user,
    publicName: publicDisplayName(user),
    game: "Karate Strike",
    karateBestScore: user.totalPoints,
  };
}

/** Authenticated profile bootstrap (initData or dev). */
app.post("/api/v1/me", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  const user = await upsertFromIdentity(users, identity);
  return { user: userPayload(user) };
});

/** Legacy query lookup still used by older clients. */
app.get("/api/v1/me", async (request, reply) => {
  const query = request.query as { telegram_id?: string };
  const telegramId = Number(query.telegram_id);
  if (!Number.isFinite(telegramId) || telegramId <= 0) {
    return reply.code(400).send({ error: "telegram_id required" });
  }
  const user = await users.findByTelegramId(telegramId);
  if (!user) {
    return reply.code(404).send({ error: "user not found" });
  }
  return { user: userPayload(user) };
});

app.patch("/api/v1/me", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody & { nickname?: string };
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  const user = await upsertFromIdentity(users, identity);
  if (typeof body.nickname !== "string") {
    return reply.code(400).send({ error: "nickname required" });
  }
  const updated = await users.updateProfile({
    userId: user.id,
    nickname: body.nickname,
  });
  return { user: userPayload(updated) };
});

interface AvatarBody extends IdentityBody {
  /** data URL or raw base64 */
  imageBase64?: string;
  mime?: string;
}

app.post("/api/v1/me/avatar", async (request, reply) => {
  const body = (request.body ?? {}) as AvatarBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }
  if (!body.imageBase64?.trim()) {
    return reply.code(400).send({ error: "imageBase64 required" });
  }

  const parsed = parseAvatarPayload(body.imageBase64, body.mime);
  if (!parsed.ok) {
    return reply.code(400).send({ error: parsed.error });
  }

  const user = await upsertFromIdentity(users, identity);
  const fileName = `${user.id}.${parsed.ext}`;
  const abs = join(avatarRoot, fileName);
  writeFileSync(abs, parsed.buffer);
  const avatarUrl = `/avatars/${fileName}?v=${createHash("sha1").update(parsed.buffer).digest("hex").slice(0, 8)}`;
  const updated = await users.updateProfile({
    userId: user.id,
    avatarUrl: `/avatars/${fileName}`,
  });
  return {
    user: {
      ...userPayload(updated),
      avatarUrl,
    },
  };
});

app.get("/avatars/:file", async (request, reply) => {
  const params = request.params as { file: string };
  const file = params.file;
  if (!/^[a-zA-Z0-9._-]+$/.test(file) || file.includes("..")) {
    return reply.code(400).send({ error: "invalid file" });
  }
  const abs = join(avatarRoot, file);
  if (!existsSync(abs)) {
    return reply.code(404).send({ error: "not found" });
  }
  const ext = extname(file).toLowerCase();
  const type =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
  return reply
    .type(type)
    .header("Cache-Control", "public, max-age=86400")
    .send(createReadStream(abs));
});

interface ScoreBody extends IdentityBody {
  points?: number;
  game?: string;
  mode?: string;
  meta?: Record<string, unknown>;
}

app.post("/api/v1/scores", async (request, reply) => {
  const body = (request.body ?? {}) as ScoreBody;
  const game = body.game ?? "karate";
  if (game !== "karate" && game !== "city_strike") {
    return reply.code(400).send({
      error: "faqat Karate Strike qo‘llab-quvvatlanadi",
    });
  }
  // city_strike accepted as legacy alias; stored as karate

  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }

  const points = clampKarateScore(Number(body.points ?? 0));
  const user = await upsertFromIdentity(users, identity);
  const result = await users.submitScore({
    userId: user.id,
    game: "karate",
    mode: "solo",
    points,
    meta: body.meta ?? null,
  });

  return {
    ok: true,
    pointsAwarded: result.pointsAwarded,
    isNewBest: result.isNewBest,
    previousBest: result.previousBest,
    bestScore: result.user.totalPoints,
    score: result.score,
    user: userPayload(result.user),
  };
});

/**
 * Load/save an unfinished 2048 game. The session is tied to the verified
 * Telegram account, so it survives closing or restarting the Mini App.
 */
app.post("/api/v1/2048/session/load", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) return reply.code(identity.status).send({ error: identity.error });
  const user = await upsertFromIdentity(users, identity);
  return { ok: true, session: await users.get2048Session(user.id) };
});

app.post("/api/v1/2048/session/save", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody & { session?: unknown };
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) return reply.code(identity.status).send({ error: identity.error });

  const session = body.session as any;
  const validBoard =
    Array.isArray(session?.board) &&
    session.board.length === 4 &&
    session.board.every((row: unknown) =>
      Array.isArray(row) && row.length === 4 &&
      row.every((tile: any) =>
        tile === null ||
        (tile && Number.isSafeInteger(tile.id) && tile.id > 0 &&
         Number.isSafeInteger(tile.value) && tile.value >= 2 && tile.value <= 10_000_000),
      ),
    );
  if (
    !validBoard ||
    !Number.isSafeInteger(session.score) || session.score < 0 ||
    !Number.isSafeInteger(session.tileRecord) || session.tileRecord < 0 ||
    !Number.isSafeInteger(session.nextId) || session.nextId < 1
  ) {
    return reply.code(400).send({ error: "invalid 2048 session" });
  }

  const user = await upsertFromIdentity(users, identity);
  await users.save2048Session(user.id, {
    board: session.board,
    score: Math.min(session.score, 100_000_000),
    tileRecord: Math.min(session.tileRecord, 10_000_000),
    nextId: Math.min(session.nextId, 100_000_000),
  });
  return { ok: true };
});

app.post("/api/v1/2048/session/clear", async (request, reply) => {
  const body = (request.body ?? {}) as IdentityBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) return reply.code(identity.status).send({ error: identity.error });
  const user = await upsertFromIdentity(users, identity);
  await users.delete2048Session(user.id);
  return { ok: true };
});

/** 2048 leaderboard is independent from the Kido Chop leaderboard. */
app.get("/api/v1/2048/leaderboard", async (request) => {
  const query = request.query as { limit?: string };
  const limit = Math.min(Math.max(Number(query.limit ?? 7) || 7, 1), 50);
  return { items: await users.get2048Leaderboard(limit) };
});

/** Save only a user's personal BEST SCORE for 2048. */
app.post("/api/v1/2048/score", async (request, reply) => {
  const body = (request.body ?? {}) as ScoreBody;
  const identity = resolveTelegramIdentity(body, {
    botToken,
    allowDevScoreSubmit,
    log: request.log,
  });
  if (!identity.ok) {
    return reply.code(identity.status).send({ error: identity.error });
  }

  const rawPoints = Number(body.points ?? 0);
  if (!Number.isFinite(rawPoints) || rawPoints < 0) {
    return reply.code(400).send({ error: "invalid points" });
  }
  const points = Math.min(Math.floor(rawPoints), 10_000_000);
  const user = await upsertFromIdentity(users, identity);
  const result = await users.submit2048Score(user.id, points);

  return {
    ok: true,
    bestScore: result.bestScore,
    isNewBest: result.isNewBest,
  };
});

app.get("/", async (_request, reply) => reply.redirect("/app/", 302));
app.get("/app", async (_request, reply) => reply.redirect("/app/", 302));
app.get("/app/shop", async (_request, reply) =>
  reply.redirect("/app/shop/", 302),
);
app.get("/karate", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
/** Legacy City Strike deep links → Karate Strike. */
app.get("/city-strike", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
app.get("/city-strike/", async (_request, reply) =>
  reply.redirect("/karate/", 302),
);
/** Legacy Air Hockey deep links → games tab. */
app.get("/air-hockey", async (_request, reply) =>
  reply.redirect("/app/#oyinlar", 302),
);
app.get("/air-hockey/", async (_request, reply) =>
  reply.redirect("/app/#oyinlar", 302),
);

let bot: ReturnType<typeof createBot> | null = null;

// Bot instance is needed for webhook handling and admin /start broadcast.
if (botToken) {
  bot = createBot({ token: botToken, users, webAppUrl });
} else if (botMode === "webhook") {
  app.log.error(
    "BOT_MODE=webhook requires TELEGRAM_BOT_TOKEN — webhook not registered",
  );
}

if (botMode === "webhook" && bot) {
  const handleUpdate = webhookCallback(bot, "fastify", {
    secretToken: webhookSecret,
  });
  app.post(webhookPath, async (request, reply) => {
    await handleUpdate(request, reply);
  });
  app.log.info(`Telegram webhook route ready at POST ${webhookPath}`);
}

registerAdminRoutes(app, { users, bot, webAppUrl });

/** Separate admin bot (long polling). Delivers to players via TELEGRAM_BOT_TOKEN. */
let adminBot: ReturnType<typeof createAdminBot> | null = null;
if (adminBotToken && botToken && adminTelegramIds.size > 0) {
  adminBot = createAdminBot({
    adminToken: adminBotToken,
    deliveryToken: botToken,
    users,
    adminTelegramIds,
    webAppUrl,
  });
  app.log.info(
    `Admin bot configured for ids: ${[...adminTelegramIds].join(", ")}`,
  );
} else if (adminBotToken && adminTelegramIds.size === 0) {
  app.log.warn(
    "ADMIN_BOT_TOKEN set but ADMIN_TELEGRAM_IDS empty — admin bot not started. Add your numeric Telegram id.",
  );
} else if (adminBotToken && !botToken) {
  app.log.warn(
    "ADMIN_BOT_TOKEN set but TELEGRAM_BOT_TOKEN missing — cannot deliver broadcasts.",
  );
}

const publicRoot = resolve(__dirname, "../public");
if (existsSync(publicRoot)) {
  await app.register(fastifyStatic, {
    root: publicRoot,
    prefix: "/",
  });
}

const shutdown = async () => {
  try {
    if (adminBot) await adminBot.stop();
  } catch {
    /* ignore */
  }
  await app.close();
  await users.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

await app.listen({ host, port });
app.log.info(`Mini App shell:  http://${host}:${port}/app/`);
app.log.info(`Karate Strike Mini App: http://${host}:${port}/karate/`);
app.log.info(
  `DB driver=${dbPersistence.driver}` +
    (dbPersistence.absolutePath ? ` path=${dbPersistence.absolutePath}` : "") +
    ` · users=${await users.countUsers()} · persistent=${dbPersistence.persistent}`,
);
if (dbPersistence.warning) {
  app.log.warn(dbPersistence.warning);
}
app.log.info(`Avatars dir:     ${avatarRoot}`);

if (bot && botMode === "webhook") {
  if (!webAppUrl) {
    app.log.warn(
      "WEBAPP_URL (or RAILWAY_PUBLIC_DOMAIN) missing — cannot call setWebhook yet. Set WEBAPP_URL to your public HTTPS origin and redeploy.",
    );
  } else {
    const webhookUrl = `${webAppUrl}${webhookPath.startsWith("/") ? "" : "/"}${webhookPath}`;
    try {
      await bot.api.setWebhook(webhookUrl, {
        secret_token: webhookSecret,
        drop_pending_updates: true,
      });
      const me = await bot.api.getMe();
      app.log.info(
        `Telegram webhook set for @${me.username}: ${webhookUrl}`,
      );
      if (miniAppUrl) app.log.info(`Mini App Menu Button URL: ${miniAppUrl}`);
    } catch (err) {
      app.log.error({ err }, `failed to setWebhook(${webhookUrl})`);
    }
  }
}

if (adminBot) {
  // Drop any stale webhook so long polling can run beside the game webhook bot.
  try {
    await adminBot.api.deleteWebhook({ drop_pending_updates: false });
  } catch (err) {
    app.log.warn({ err }, "admin bot deleteWebhook failed (continuing)");
  }
  void adminBot.start({
    onStart: (info) => {
      app.log.info(`Admin bot @${info.username} long-polling`);
    },
  });
}

function parseAvatarPayload(
  raw: string,
  mimeHint?: string,
):
  | { ok: true; buffer: Buffer; ext: string }
  | { ok: false; error: string } {
  let mime = mimeHint?.trim() || "image/jpeg";
  let b64 = raw.trim();
  const dataUrl = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i.exec(b64);
  if (dataUrl) {
    mime = dataUrl[1]!.toLowerCase();
    b64 = dataUrl[2]!;
  }
  let buffer: Buffer;
  try {
    buffer = Buffer.from(b64, "base64");
  } catch {
    return { ok: false, error: "base64 decode failed" };
  }
  if (!buffer.length) return { ok: false, error: "empty image" };
  if (buffer.length > MAX_AVATAR_BYTES) {
    return {
      ok: false,
      error: `rasm juda katta (max ${Math.floor(MAX_AVATAR_BYTES / 1024)}KB)`,
    };
  }
  const ext =
    mime.includes("png")
      ? "png"
      : mime.includes("webp")
        ? "webp"
        : "jpg";
  return { ok: true, buffer, ext };
}




