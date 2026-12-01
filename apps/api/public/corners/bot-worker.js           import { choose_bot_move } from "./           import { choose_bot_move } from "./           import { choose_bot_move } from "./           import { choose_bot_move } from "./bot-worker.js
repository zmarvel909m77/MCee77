










import { choose_bot_move } from "./game-logic.js";
self.onmessage = (event) => {
  const { board, difficulty } = event.data || {};
  try { self.postMessage({ move: choose_bot_move(board, difficulty || "hard") }); }
  catch (error) { self.postMessage({ error: error?.message || "Bot yurishini hisoblashda xato" }); }
};




