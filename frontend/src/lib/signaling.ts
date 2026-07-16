import { config } from "./config";

/**
 * Signaling messages exchanged over the Havruta WebSocket.
 * The FastAPI backend (이형원 파트) relays these between peers and pushes
 * the periodic Gini metric packet computed server-side.
 */
export type SignalMessage =
  | { type: "join"; roomId: string; name: string }
  | { type: "peers"; peers: { id: string; name: string }[] }
  | { type: "peer-joined"; id: string; name: string }
  | { type: "peer-left"; id: string }
  | { type: "offer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: "answer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | {
      type: "ice";
      from: string;
      to: string;
      candidate: RTCIceCandidateInit;
    }
  | { type: "room-full"; capacity: number }
  | {
      type: "gini";
      gini: number;
      threshold: number;
      nudgeParticipantId?: string;
      intervene: boolean;
    };

type Handler = (msg: SignalMessage) => void;

/**
 * Thin typed wrapper over a WebSocket connection to the signaling server.
 * Auto-reconnects with backoff. Used only when `config.simulate` is false.
 */
export class SignalingClient {
  private ws?: WebSocket;
  private handlers = new Set<Handler>();
  private queue: SignalMessage[] = [];
  private closed = false;
  private retry = 0;

  constructor(
    private roomId: string,
    private token?: string,
  ) {}

  connect() {
    const url = `${config.wsBase}/ws/havruta/${this.roomId}${
      this.token ? `?token=${encodeURIComponent(this.token)}` : ""
    }`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.retry = 0;
      this.queue.forEach((m) => this.send(m));
      this.queue = [];
    };
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as SignalMessage;
        this.handlers.forEach((h) => h(msg));
      } catch {
        /* ignore malformed frames */
      }
    };
    ws.onclose = () => {
      if (this.closed) return;
      const delay = Math.min(1000 * 2 ** this.retry++, 8000);
      setTimeout(() => this.connect(), delay);
    };
    ws.onerror = () => ws.close();
  }

  send(msg: SignalMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    } else {
      this.queue.push(msg);
    }
  }

  on(handler: Handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  close() {
    this.closed = true;
    this.ws?.close();
  }
}
