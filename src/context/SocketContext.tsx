import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { bus } from "../lib/eventBus";
import { SocketEvents } from "../lib/eventBus";

interface SocketCtx {
  connected: boolean;
}

const Ctx = createContext<SocketCtx | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [connected] = useState(true);

  useEffect(() => {
    // Simulated connection heartbeat. In production this is the real socket.
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        bus.emit("presence:me", { status: "online" });
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return <Ctx.Provider value={{ connected }}>{children}</Ctx.Provider>;
}

export function useSocket() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSocket must be used within SocketProvider");
  return ctx;
}

export function useSocketEvent(event: string, handler: (p: any) => void) {
  useEffect(() => {
    const off = bus.on(event, handler);
    return off;
  }, [event, handler]);
}

export { SocketEvents };
