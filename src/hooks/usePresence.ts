"use client";

import { useEffect, useState } from "react";

type Status = "online" | "idle" | "dnd" | "offline";
type Activity = { name: string; type: number; state?: string; details?: string };
export type Presence = {
  discord_status: Status;
  discord_user: { id: string; username: string; display_name?: string; global_name?: string; avatar?: string | null };
  activities: Activity[];
  spotify?: { song: string; artist: string; album_art_url: string; track_id?: string } | null;
};

export type PresenceView =
  | { phase: "disabled" | "loading" | "unavailable" }
  | { phase: "fresh" | "stale"; data: Presence };

const socketUrl = "wss://api.lanyard.rest/socket";
const pollingDelay = 25_000;
const statuses = ["online", "idle", "dnd", "offline"];

function readPresence(value: unknown, id: string): Presence | undefined {
  if (!value || typeof value !== "object") return;
  const presence = value as Presence;
  if (presence.discord_user?.id !== id || typeof presence.discord_user.username !== "string" ||
    !statuses.includes(presence.discord_status) || !Array.isArray(presence.activities)) return;
  return presence;
}

export function usePresence(id: string | undefined): PresenceView {
  const enabled = Boolean(id && /^\d{17,20}$/.test(id));
  const [state, setState] = useState<PresenceView>({ phase: "loading" });

  useEffect(() => {
    if (!id || !enabled) return;
    let socket: WebSocket | undefined;
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    let handshake: ReturnType<typeof setTimeout> | undefined;
    let reconnect: ReturnType<typeof setTimeout> | undefined;
    let poll: ReturnType<typeof setTimeout> | undefined;
    let request: AbortController | undefined;
    let stopped = false;
    let live = false;
    let retries = 0;

    function reportFailure() {
      setState((previous) => "data" in previous ? { phase: "stale", data: previous.data } : { phase: "unavailable" });
    }

    async function refresh() {
      if (live || stopped || request) return;
      const controller = new AbortController();
      request = controller;
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(`https://api.lanyard.rest/v1/users/${id}`, { signal: controller.signal });
        const payload = response.ok ? await response.json() : null;
        const presence = payload?.success && id ? readPresence(payload.data, id) : undefined;
        if (stopped || live) return;
        if (presence) setState({ phase: "fresh", data: presence });
        else reportFailure();
      } catch {
        if (!stopped && !live) reportFailure();
      } finally {
        clearTimeout(timeout);
        request = undefined;
        if (!stopped && !live) poll = setTimeout(refresh, pollingDelay);
      }
    }

    function retry() {
      const backoff = Math.min(30_000, 1_000 * 2 ** Math.min(retries, 5));
      retries += 1;
      reconnect = setTimeout(connect, backoff);
    }

    function connect() {
      if (stopped) return;
      let connection: WebSocket;
      try { connection = new WebSocket(socketUrl); } catch { retry(); return; }
      socket = connection;
      handshake = setTimeout(() => connection.close(), 10_000);
      connection.addEventListener("message", (event) => {
        if (stopped || typeof event.data !== "string" || !id) return;
        try {
          const message = JSON.parse(event.data);
          if (message.op === 1 && typeof message.d?.heartbeat_interval === "number" && message.d.heartbeat_interval >= 1000) {
            clearInterval(heartbeat);
            connection.send(JSON.stringify({ op: 2, d: { subscribe_to_id: id } }));
            heartbeat = setInterval(() => {
              if (connection.readyState === WebSocket.OPEN) connection.send('{"op":3}');
            }, message.d.heartbeat_interval);
          }
          if (message.op !== 0 || !["INIT_STATE", "PRESENCE_UPDATE"].includes(message.t)) return;
          const presence = readPresence(message.d, id) ?? readPresence(message.d?.[id], id);
          if (!presence) return;
          live = true;
          retries = 0;
          clearTimeout(handshake);
          clearTimeout(poll);
          poll = undefined;
          request?.abort();
          setState({ phase: "fresh", data: presence });
        } catch { /* Ignore malformed WebSocket messages. */ }
      });
      connection.addEventListener("close", () => {
        clearInterval(heartbeat);
        clearTimeout(handshake);
        if (stopped) return;
        const wasLive = live;
        live = false;
        if (wasLive) reportFailure();
        if (!poll && !request) void refresh();
        retry();
      });
    }

    void refresh();
    connect();
    return () => {
      stopped = true;
      clearInterval(heartbeat);
      clearTimeout(handshake);
      clearTimeout(reconnect);
      clearTimeout(poll);
      request?.abort();
      socket?.close();
    };
  }, [enabled, id]);

  return enabled ? state : { phase: "disabled" };
}
