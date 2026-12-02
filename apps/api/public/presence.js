












(() => {
  "use strict";

  // Presence ulanishi barcha Mini App sahifalarida ishlaydi.
  // Online soni hech qaysi sahifaning tepa o'ng burchagida chiqarilmaydi.
  // Son faqat Burchak qidiruv oynasidagi presence:count hodisasi orqali ko'rsatiladi.

  if (window.__miniAppPresenceStarted) return;
  window.__miniAppPresenceStarted = true;

  const TTL_RECONNECT_MIN = 1000;
  const TTL_RECONNECT_MAX = 15000;
  const HEARTBEAT_MS = 10000;

  let socket = null;
  let heartbeat = null;
  let reconnectTimer = null;
  let reconnectDelay = TTL_RECONNECT_MIN;
  let stopped = false;

  function publishCount(value) {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) return;

    document.dispatchEvent(new CustomEvent("presence:count", {
      detail: { count: Math.floor(count) }
    }));
  }

  function telegramInitData() {
    return window.Telegram && window.Telegram.WebApp
      ? String(window.Telegram.WebApp.initData || "")
      : "";
  }

  function clearTimers() {
    if (heartbeat) clearInterval(heartbeat);
    if (reconnectTimer) clearTimeout(reconnectTimer);
    heartbeat = null;
    reconnectTimer = null;
  }

  function scheduleReconnect() {
    if (stopped || reconnectTimer) return;

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, reconnectDelay);

    reconnectDelay = Math.min(reconnectDelay * 2, TTL_RECONNECT_MAX);
  }

  function connect() {
    if (
      stopped ||
      (socket && (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ))
    ) return;

    const initData = telegramInitData();
    if (!initData) {
      scheduleReconnect();
      return;
    }

    const scheme = location.protocol === "https:" ? "wss:" : "ws:";

    try {
      socket = new WebSocket(`${scheme}//${location.host}/ws/presence`);
    } catch {
      scheduleReconnect();
      return;
    }

    socket.addEventListener("open", () => {
      reconnectDelay = TTL_RECONNECT_MIN;
      socket.send(JSON.stringify({ type: "join", initData }));

      if (heartbeat) clearInterval(heartbeat);
      heartbeat = setInterval(() => {
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: "ping" }));
        }
      }, HEARTBEAT_MS);
    });

    socket.addEventListener("message", (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      // Server apps/api/src/index.ts xabar turi: presence_count
      if (message.type === "presence_count") {
        publishCount(message.count);
      }
    });

    socket.addEventListener("close", () => {
      clearTimers();
      socket = null;
      scheduleReconnect();
    });

    socket.addEventListener("error", () => {
      try {
        if (socket) socket.close();
      } catch {
        // Ulanish yopilayotgan bo'lsa, xatoni e'tiborsiz qoldiramiz.
      }
    });
  }

  function stop() {
    stopped = true;
    clearTimers();

    if (socket) {
      const current = socket;
      socket = null;
      try {
        current.close();
      } catch {
        // Socket allaqachon yopilgan bo'lishi mumkin.
      }
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "ping" }));
      } else {
        connect();
      }
    }
  });

  window.addEventListener("pagehide", stop, { once: true });

  window.addEventListener("pageshow", () => {
    if (stopped) {
      stopped = false;
      reconnectDelay = TTL_RECONNECT_MIN;
      connect();
    }
  });

  connect();
})();




