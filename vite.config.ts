import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { portalEndpoint } from "./server/http.ts";

const api: Plugin = {
  name: "le-van-hien-api",
  configureServer(server) {
    server.middlewares.use("/api/portal", portalEndpoint());
  },
  configurePreviewServer(server) {
    server.middlewares.use("/api/portal", portalEndpoint());
  },
};
const address = {
  host: "0.0.0.0",
  port: Number(process.env.PORT) || 3000,
  allowedHosts: [".run.app", ".aistudio.google.com", ".usercontent.goog"],
};
export default defineConfig({
  plugins: [react(), api],
  server: {
    ...address,
    hmr: process.env.DISABLE_HMR === "true" ? false : undefined,
  },
  preview: address,
});
