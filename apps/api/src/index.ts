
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

// BURCHAK real-time matchmaking. Rooms live in memory on this API process.
type CornerSide = "white" | "black";
type CornerBoard = (CornerSide | null)[][];
type CornerPlayer = {
  socket: { send: (data: string) => void; readyState: number };
  telegramId: number;
  name: string;
  side?: CornerSide;
  roomId?: string;
};
type CornerRoom = { id: string; players: [CornerPlayer, CornerPlayer]; board: CornerBoard; turn: CornerSide; };
const cornerQueue: CornerPlayer[] = [];
const cornerRooms = new Map<string, CornerRoom>();
let cornerRoomSequence = 0;
const cornerInitialBoard = (): CornerBoard => {
  const board: CornerBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) for (let c = 4; c < 8; c++) board[r]![c] = "black";
  for (let r = 5; r < 8; r++) for (let c = 0; c < 4; c++) board[r]![c] = "white";
  return board;
};
const cornerSend = (player: CornerPlayer, payload: unknown) => {
  if (player.socket.readyState === 1) player.socket.send(JSON.stringify(payload));
};
const cornerBroadcast = (room: CornerRoom, payload: unknown) => room.players.forEach((player) => cornerSend(player, payload));
const cornerMoves = (board: CornerBoard, r: number, c: number, jumpsOnly = false): [number, number][] => {
  const out: [number, number][] = [];
  if (r < 0 || r > 7 || c < 0 || c > 7 || !board[r]![c]) return out;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const oneR = r + dr, oneC = c + dc;
    const twoR = r + dr * 2, twoC = c + dc * 2;
    if (!jumpsOnly && oneR >= 0 && oneR < 8 && oneC >= 0 && oneC < 8 && board[oneR]![oneC] === null) out.push([oneR, oneC]);
    if (twoR >= 0 && twoR < 8 && twoC >= 0 && twoC < 8 && board[oneR]![oneC] !== null && board[twoR]![twoC] === null) out.push([twoR, twoC]);
  }
  return out;
};
const cornerWinner = (board: CornerBoard): CornerSide | null => {
  const whiteWon = board.slice(0, 3).every((row, r) => row.slice(4).every((piece) => piece === "white"));
  const blackWon = board.slice(5).every((row) => row.slice(0, 4).every((piece) => piece === "black"));
  return whiteWon ? "white" : blackWon ? "black" : null;
};
const cornerRemovePlayer = (player: CornerPlayer) => {
  const queued = cornerQueue.indexOf(player);
  if (queued >= 0) cornerQueue.splice(queued, 1);
  if (player.roomId) {
    const room = cornerRooms.get(player.roomId);
    if (room) {
      const other = room.players.find((item) => item !== player);
      if (other) cornerSend(other, { type: "opponent_left", message: "Raqib aloqani uzdi" });
      cornerRooms.delete(room.id);
    }
  }
};

app.get("/ws/corners", { websocket: true }, (socket, request) => {
  let player: CornerPlayer | null = null;
  socket.on("message", (raw: unknown) => {
    void (async () => {
      let message: any;
      try { message = JSON.parse(String(raw)); } catch { if (player) cornerSend(player, { type: "error", message: "Noto‘g‘ri xabar formati" }); else socket.send(JSON.stringify({ type: "error", message: "Noto‘g‘ri xabar formati" })); return; }
      if (!player) {
        if (message?.type !== "join" || typeof message.initData !== "string") {
          socket.send(JSON.stringify({ type: "error", message: "Telegram Mini App orqali kiring" })); return;
        }
        const identity = resolveTelegramIdentity({ initData: message.initData }, { botToken, allowDevScoreSubmit: false, log: request.log });
        if (!identity.ok) { socket.send(JSON.stringify({ type: "error", message: identity.error })); socket.close(); return; }
        const user = await upsertFromIdentity(users, identity);
        player = { socket, telegramId: identity.telegramId, name: publicDisplayName(user) || identity.displayName };
        // Prevent the same Telegram account from entering the queue twice.
        for (let i = cornerQueue.length - 1; i >= 0; i--) if (cornerQueue[i]!.telegramId === player.telegramId) cornerQueue.splice(i, 1);
        const opponentIndex = cornerQueue.findIndex((candidate) => candidate.telegramId !== player!.telegramId && candidate.socket.readyState === 1);
        if (opponentIndex < 0) {
          cornerQueue.push(player);
          cornerSend(player, { type: "searching", message: "Raqib qidirilmoqda" });
          return;
        }
        const opponent = cornerQueue.splice(opponentIndex, 1)[0]!;
        const roomId = `corner-${Date.now().toString(36)}-${(++cornerRoomSequence).toString(36)}`;
        const players: [CornerPlayer, CornerPlayer] = [opponent, player];
        opponent.side = "white"; player.side = "black";
        opponent.roomId = roomId; player.roomId = roomId;
        const room: CornerRoom = { id: roomId, players, board: cornerInitialBoard(), turn: "white" };
        cornerRooms.set(roomId, room);
        for (const member of players) cornerSend(member, {
          type: "matched", roomId, side: member.side, board: room.board, turn: room.turn,
          opponent: players.find((candidate) => candidate !== member)?.name ?? "Raqib",
          you: member.name,
        });
        return;
      }
      if (message?.type === "ping") { cornerSend(player, { type: "pong", at: Date.now() }); return; }
      if (message?.type === "cancel_search") { cornerRemovePlayer(player); cornerSend(player, { type: "cancelled" }); return; }
      if (message?.type === "move") {
        const room = player.roomId ? cornerRooms.get(player.roomId) : undefined;
        if (!room || !player.side) { cornerSend(player, { type: "error", message: "O‘yin xonasi topilmadi" }); return; }
        const { from, to } = message;
        if (!Array.isArray(from) || !Array.isArray(to) || from.length !== 2 || to.length !== 2 || ![...from, ...to].every((n) => Number.isInteger(n) && n >= 0 && n < 8)) {
          cornerSend(player, { type: "error", message: "Yurish koordinatasi noto‘g‘ri" }); return;
        }
        const [r, c] = from as [number, number]; const [nr, nc] = to as [number, number];
        if (room.turn !== player.side || room.board[r]![c] !== player.side || !cornerMoves(room.board, r, c).some(([x, y]) => x === nr && y === nc)) {
          cornerSend(player, { type: "error", message: "Bu yurishga ruxsat yo‘q" }); return;
        }
        const wasJump = Math.max(Math.abs(nr - r), Math.abs(nc - c)) === 2;
        room.board[nr]![nc] = player.side; room.board[r]![c] = null;
        const canContinueJump = wasJump && cornerMoves(room.board, nr, nc, true).length > 0;
        room.turn = canContinueJump ? player.side : player.side === "white" ? "black" : "white";
        const winner = cornerWinner(room.board);
        cornerBroadcast(room, { type: "state", board: room.board, turn: room.turn, lastMove: { from, to }, winner });
        if (winner) { cornerRooms.delete(room.id); for (const member of room.players) member.roomId = undefined; }
      }
    })().catch((error) => { request.log.error({ error }, "BURCHAK websocket message failed"); if (player) cornerSend(player, { type: "error", message: "Server xatosi" }); });
  });
  socket.on("close", () => { if (player) cornerRemovePlayer(player); });
});

app.get("/healthz", async () => ({
  ok: true,
  service: "game-bot-api",
  miniApp: "/app/",
  cornersWebSocket: "/ws/corners",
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
