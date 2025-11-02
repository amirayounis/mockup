import { useState, useEffect, useCallback } from 'react';

interface WebSocketHookReturn {
  messages: any[];
  sendMessage: (message: any) => void;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
}

export const useWebSocket = (url: string): WebSocketHookReturn => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  useEffect(() => {
    const ws = new WebSocket(url);

    ws.onopen = () => {
      setConnectionStatus('connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data]);
      }
    };

    ws.onclose = () => {
      setConnectionStatus('disconnected');
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [url]);

  const sendMessage = useCallback(
    (message: any) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
      }
    },
    [socket]
  );

  return { messages, sendMessage, connectionStatus };
};