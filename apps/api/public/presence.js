

(() => {
  "use strict";
  const LABEL_ID = "miniAppOnlineBadge";
  const COUNT_ID = "miniAppOnlineCount";
  const TTL_RECONNECT_MIN = 1000;
  const TTL_RECONNECT_MAX = 15000;
  const HEARTBEAT_MS = 10000;
  let socket = null;
  let heartbeat = null;
  let reconnectTimer = null;
  let reconnectDelay = TTL_RECONNECT_MIN;
  let stopped = false;

  function getBadge() {
    let badge = document.getElementById(LABEL_ID);
    if (!badge) {
      badge = document.createElement("div");
      badge.id = LABEL_ID;
      badge.setAttribute("role", "status");
      badge.setAttribute("aria-live", "polite");
      badge.style.cssText = [
        "position:fixed", "top:calc(env(safe-area-inset-top, 0px) + 8px)",
        "right:10px", "z-index:2147483000", "padding:7px 10px",
        "border:1px solid rgba(151,174,220,.38)", "border-radius:999px",
        "background:rgba(12,19,39,.92)", "color:#eaf1ff",
        "font:700 11px/1.2 Arial,system-ui,sans-serif",
        "box-shadow:0 3px 12px rgba(0,0,0,.25)", "pointer-events:none",
        "backdrop-filter:blur(8px)", "-webkit-backdrop-filter:blur(8px)"
      ].join(";");
      badge.textContent = "HOZIR ONLINE: …";
      document.body.appendChild(badge);
    }
    return badge;
  }

  function setCount(value) {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) return;
    const badge = getBadge();
    badge.textContent = `HOZIR ONLINE: ${Math.floor(count)}`;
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
    if (stopped || socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return;
    const initData = telegramInitData();
    if (!initData) {
      scheduleReconnect();
      return;
    }
    const scheme = location.protocol === "https:" ? "wss:" : "ws:";
    try { socket = new WebSocket(`${scheme}//${location.host}/ws/presence`); }
    catch { scheduleReconnect(); return; }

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
      try { message = JSON.parse(event.data); } catch { return; }
      if (message.type === "online_count") setCount(message.count);
    });
    socket.addEventListener("close", () => {
      clearTimers();
      socket = null;
      scheduleReconnect();
    });
    socket.addEventListener("error", () => {
      try { socket && socket.close(); } catch { /* ignore */ }
    });
  }

  function stop() {
    stopped = true;
    clearTimers();
    if (socket) {
      const current = socket;
      socket = null;
      try { current.close(); } catch { /* ignore */ }
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "ping" }));
      else connect();
    }
  });
  window.addEventListener("pagehide", stop, { once: true });
  window.addEventListener("pageshow", () => {
    if (stopped) { stopped = false; reconnectDelay = TTL_RECONNECT_MIN; connect(); }
  });

  getBadge();
  connect();
})();
