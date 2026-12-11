import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:8876",
    channel: process.platform === "win32" ? "msedge" : "chromium",
  },
  webServer: {
    command:
      process.platform === "win32"
        ? "..\\.venv\\Scripts\\python.exe ..\\scripts\\test_server.py"
        : "../.venv/bin/python ../scripts/test_server.py",
    url: "http://127.0.0.1:8876/api/health",
    reuseExistingServer: false,
    timeout: 60000,
  },
});
