/**
 * BURCHAK (Halma / Ugolki 8x8) — sof o'yin mantiqi.
 * Koordinatalar: [row, col], row 0 yuqorida, col 0 chapda.
 * Player: pastki-o'ng (e1-h3). Bot: yuqori-chap (a6-d8).
 */
export const SIZE = 8;
export const SIDES = Object.freeze({ WHITE: "white", BLACK: "black" });

export function createInitialBoard() {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  // Bot yuqori-chap: a6-d8 (row 0..2, col 0..3).
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) board[r][c] = "bot";
  }
  // O'yinchi pastki-o'ng: e1-h3 (row 5..7, col 4..7).
  for (let r = 5; r < 8; r++) {
    for (let c = 4; c < 8; c++) board[r][c] = "player";
  }
  return board;
}

export function randomSides(random = Math.random) {
  const playerColor = random() < 0.5 ? SIDES.WHITE : SIDES.BLACK;
  return {
    playerColor,
    botColor: playerColor === SIDES.WHITE ? SIDES.BLACK : SIDES.WHITE,
    firstTurn: SIDES.WHITE
  };
}

const inBounds = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
const keyOf = ([r, c]) => `${r},${c}`;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function cloneBoard(board) {
  return board.map(row => row.slice());
}

/**
 * Bitta dona uchun oddiy yurishlar va barcha mumkin bo'lgan zanjirli
 * sakrash tugash nuqtalarini qaytaradi.
 * Natija: { to:[r,c], type:"step"|"jump", path:[[r,c], ...] }.
 */
export function get_valid_moves(board, piece) {
  const [r, c] = piece || [];
  if (!inBounds(r, c) || !board[r] || !board[r][c]) return [];

  const moves = [];
  for (const [dr, dc] of DIRECTIONS) {
    const nr = r + dr, nc = c + dc;
    if (inBounds(nr, nc) && board[nr][nc] === null) {
      moves.push({ to: [nr, nc], type: "step", path: [[nr, nc]] });
    }
  }

  // DFS: har bir sakrashda oraliq dona saqlanadi; faqat landing cell bo'sh.
  // Bir yurish ichida boshlang'ich va oldingi landing kataklariga qaytilmaydi.
  const found = new Map();
  const visited = new Set([keyOf([r, c])]);
  const working = cloneBoard(board);

  function explore(cr, cc, path) {
    for (const [dr, dc] of DIRECTIONS) {
      const mr = cr + dr, mc = cc + dc;
      const tr = cr + dr * 2, tc = cc + dc * 2;
      if (!inBounds(mr, mc) || !inBounds(tr, tc)) continue;
      if (working[mr][mc] === null || working[tr][tc] !== null) continue;
      const landing = [tr, tc], landingKey = keyOf(landing);
      if (visited.has(landingKey)) continue;

      working[cr][cc] = null;
      working[tr][tc] = board[r][c];
      visited.add(landingKey);
      const nextPath = [...path, landing];
      const old = found.get(landingKey);
      if (!old || nextPath.length < old.path.length) {
        found.set(landingKey, { to: landing, type: "jump", path: nextPath });
      }
      explore(tr, tc, nextPath);
      visited.delete(landingKey);
      working[tr][tc] = null;
      working[cr][cc] = board[r][c];
    }
  }

  explore(r, c, []);
  return [...moves, ...found.values()];
}

/**
 * Yurishni tekshiradi va yangi doskani qaytaradi.
 * from/to noto'g'ri bo'lsa {ok:false,error} qaytaradi.
 */
export function apply_move(board, from, to) {
  if (!Array.isArray(from) || !Array.isArray(to) ||
      from.length !== 2 || to.length !== 2 ||
      !from.every(Number.isInteger) || !to.every(Number.isInteger) ||
      !inBounds(from[0], from[1]) || !inBounds(to[0], to[1])) {
    return { ok: false, error: "Yurish koordinatasi noto'g'ri." };
  }
  const piece = board[from[0]][from[1]];
  if (!piece) return { ok: false, error: "Tanlangan katakda dona yo'q." };

  const move = get_valid_moves(board, from).find(item => same(item.to, to));
  if (!move) return { ok: false, error: "Bu katakka yurish taqiqlangan." };

  const next = cloneBoard(board);
  let current = [...from];
  for (const landing of move.path) {
    next[landing[0]][landing[1]] = piece;
    next[current[0]][current[1]] = null;
    current = landing;
  }
  return { ok: true, board: next, move };
}

const BOT_TARGET = [];
const PLAYER_TARGET = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) BOT_TARGET.push([r, c]);
for (let r = 5; r < 8; r++) for (let c = 4; c < 8; c++) PLAYER_TARGET.push([r, c]);

function cornerFilled(board, cells, side) {
  let hasSidePiece = false;
  for (const [r, c] of cells) {
    if (board[r][c] === null) return false;
    if (board[r][c] === side) hasSidePiece = true;
  }
  return hasSidePiece;
}

/** G'olib: "player", "bot" yoki null. */
export function check_winner(board) {
  if (cornerFilled(board, BOT_TARGET, "player")) return "player";
  if (cornerFilled(board, PLAYER_TARGET, "bot")) return "bot";
  return null;
}

function distanceToCorner([r, c], side) {
  // Har bir dona o'zining qarshi burchagi tomon yuradi.
  return side === "bot" ? r + c : (7 - r) + (7 - c);
}

function boardProgress(board, side) {
  let total = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (board[r][c] === side) total += distanceToCorner([r, c], side);
  }
  return total;
}

/**
 * Bot yurishi: maqsad burchakka umumiy Manhattan masofasini
 * eng ko'p kamaytiradigan yurishni tanlaydi.
 */
export function choose_bot_move(board) {
  const candidates = [];
  const before = boardProgress(board, "bot");
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] !== "bot") continue;
      for (const move of get_valid_moves(board, [r, c])) {
        const result = apply_move(board, [r, c], move.to);
        if (!result.ok) continue;
        const progress = before - boardProgress(result.board, "bot");
        // Teng natijalarda zanjirli sakrashga ozgina ustunlik.
        const score = progress + (move.type === "jump" ? 0.15 : 0);
        candidates.push({ from: [r, c], to: move.to, path: move.path, type: move.type, score });
      }
    }
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  const bestScore = candidates[0].score;
  const best = candidates.filter(item => item.score === bestScore);
  return best[Math.floor(Math.random() * best.length)];
}
