import type { NextConfig } from "next";

// Version shown in the login footer: the build date as ddmmyyyy (Argentina time),
// so every deploy shows which version is published
const appVersion = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})
  .format(new Date())
  .replace(/\D/g, "");

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
};

export default nextConfig;
