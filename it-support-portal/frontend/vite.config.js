import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(function (_a) {
    var mode = _a.mode;
    return ({
        plugins: [react()],
        server: {
            port: 5173,
            host: "0.0.0.0",
            proxy: {
                "/api": {
                    target: loadEnv(mode, ".", "").API_PROXY_TARGET || "http://localhost:4000",
                    changeOrigin: true
                }
            }
        }
    });
});
