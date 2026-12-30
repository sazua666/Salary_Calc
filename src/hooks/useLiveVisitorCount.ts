"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

// Each page has its own footer, so the last count is kept here to show at once on the next page.
let lastCount = 0;

export function useLiveVisitorCount() {
  const [count, setCount] = useState<number>(lastCount);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    // Generate a random session ID to track uniqueness if needed
    const sessionId =
      sessionStorage.getItem("sessionId") ||
      Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem("sessionId", sessionId);

    const socket: Socket = io({
      path: "/api/socketio",
      query: { sessionId },
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      setIsConnected(true);
      setError(false);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("connect_error", () => {
      setIsConnected(false);
      setError(true);
    });

    socket.on("visitorCountUpdate", (newCount: number) => {
      lastCount = newCount;
      setCount(newCount);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { count, isConnected, error };
}
