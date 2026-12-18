"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/zustand/auth.store";
import { CHAT_AVAILABLE } from "@/lib/chat/availability";
import { API_BASE_URL } from "@/lib/config";

type SocketContextType = {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: Set<string>;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  onlineUsers: new Set(),
});

export function SocketProvider({ children }: { children: ReactNode }) {
  // Socket được tạo lại khi phiên bắt đầu/kết thúc (có/không có token), KHÔNG khi access token
  // đổi do refresh — refresh chỉ cập nhật `socket.auth` cho lần kết nối sau. Tránh disconnect/
  // connect mỗi lần làm mới token.
  const accessToken = useAuthStore((s) => s.accessToken);
  const hasSession = Boolean(accessToken);
  // `autoConnect: false`: tạo object trong render không mở kết nối; kết nối/ngắt nằm trong effect.
  const socket = useMemo<Socket | null>(() => {
    // Gateway does not proxy the `/chat` namespace yet (see lib/chat/availability.ts).
    if (!CHAT_AVAILABLE || !hasSession) return null;
    return io(`${API_BASE_URL}/chat`, {
      // Hàm auth được gọi mỗi lần kết nối/reconnect, nên luôn lấy token hiện tại (sau refresh).
      auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      autoConnect: false,
    });
  }, [hasSession]);

  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!socket) return;

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleUserStatus = (data: { userId: string; status: string }) => {
      setOnlineUsers((prev) => {
        const nextSet = new Set(prev);
        if (data.status === "online") {
          nextSet.add(data.userId);
        } else {
          nextSet.delete(data.userId);
        }
        return nextSet;
      });
    };
    const handleConnectError = (error: Error) => {
      console.error("[Socket] Connection error:", error.message);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("user:status", handleUserStatus);
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("user:status", handleUserStatus);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
      setIsConnected(false);
      setOnlineUsers(new Set());
    };
  }, [socket]);

  const value = useMemo(
    () => ({ socket, isConnected, onlineUsers }),
    [socket, isConnected, onlineUsers],
  );

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
