import { createServer } from "http";
import { Server } from "socket.io";

const dev = !process.argv.includes("--production") && process.env.NODE_ENV !== "production";
process.env.NODE_ENV = dev ? "development" : "production";
const hostname = dev ? "localhost" : "0.0.0.0";
const port = Number(process.env.PORT || 3000);
// After a form action redirects, Next.js fetches the next page from its own address. Behind an HTTPS proxy
// it would guess https:// for this plain HTTP port and fail, so give it the real one.
process.env.__NEXT_PRIVATE_ORIGIN ??= `http://${dev ? "localhost" : "127.0.0.1"}:${port}`;
const { default: next } = await import("next");
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      await handle(req, res);
    } catch (err) {
      console.error(JSON.stringify({ level: "error", event: "http.request_failed", error: err instanceof Error ? err.name : "UnknownError" }));
      res.statusCode = 500;
      res.end("internal server error");
    }
  });

  const io = new Server(server, {
    path: "/api/socketio",
    addTrailingSlash: false,
  });

  const activeSessions = new Map();

  io.on("connection", (socket) => {
    // We can track by socket.id (which handles single tabs)
    // To handle unique browser sessions, we could use a query param or cookie
    const sessionId = socket.handshake.query.sessionId || socket.id;
    
    // Add to active sessions
    activeSessions.set(sessionId, (activeSessions.get(sessionId) ?? 0) + 1);
    
    // Broadcast updated count
    io.emit("visitorCountUpdate", activeSessions.size);

    socket.on("disconnect", () => {
      // Remove from active sessions
      const remaining = activeSessions.get(sessionId) - 1;
      if (remaining) activeSessions.set(sessionId, remaining);
      else activeSessions.delete(sessionId);
      // Broadcast updated count
      io.emit("visitorCountUpdate", activeSessions.size);
    });
  });

  server.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
