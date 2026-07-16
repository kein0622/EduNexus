import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // LAN 기기 / cloudflared 터널에서 dev 서버에 접속할 때 /_next 리소스 차단 방지
  allowedDevOrigins: ["192.168.0.32", "*.trycloudflare.com"],
};

export default nextConfig;
