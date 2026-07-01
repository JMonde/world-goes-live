'use client';

import { useEffect, useRef, useCallback } from 'react';

interface WsMessage {
  event: string;
  data: Record<string, unknown>;
}

type MessageHandler = (msg: WsMessage) => void;

export function useWebSocket(token: string | null, handlers: Record<string, MessageHandler>) {
  const ws = useRef<WebSocket | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!token) return;

    const url = `wss://api.worldactivitylayer.com/v1/ws?token=${token}`;
    ws.current = new WebSocket(url);

    ws.current.onopen = () => {
      ws.current?.send(JSON.stringify({ event: 'ping' }));
    };

    ws.current.onmessage = (event) => {
      try {
        const msg: WsMessage = JSON.parse(event.data);
        const handler = handlersRef.current[msg.event];
        if (handler) handler(msg);
      } catch {}
    };

    ws.current.onclose = () => { ws.current = null; };

    return () => {
      ws.current?.close();
      ws.current = null;
    };
  }, [token]);

  const subscribe = useCallback((hotspotId: string) => {
    ws.current?.send(JSON.stringify({ event: 'subscribe_hotspot', hotspot_id: hotspotId }));
  }, []);

  const unsubscribe = useCallback((subId: string) => {
    ws.current?.send(JSON.stringify({ event: 'unsubscribe', subscription_id: subId }));
  }, []);

  return { subscribe, unsubscribe };
}
