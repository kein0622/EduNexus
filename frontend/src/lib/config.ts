/** Runtime config for talking to the FastAPI backend. */
export const config = {
  /**
   * REST base — `/api/v1` 접두사 포함 (GTS §6 servers).
   * 예: http://localhost:8000/api/v1
   */
  apiBase: process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000/api/v1",
  /** WebSocket base, e.g. ws://localhost:8000 */
  wsBase: process.env.NEXT_PUBLIC_WS_BASE ?? "ws://localhost:8000",
  /**
   * When true (default while no backend exists), the Havruta room runs a
   * local simulation instead of connecting to real signaling/WebRTC peers.
   */
  simulate: (process.env.NEXT_PUBLIC_SIMULATE ?? "true") === "true",
};
