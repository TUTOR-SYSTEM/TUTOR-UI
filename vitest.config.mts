import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "."),
    },
  },
  test: {
    globals: true,
    // Mỗi file test đã chạy in một dòng PASS/FAIL kiểu Jest; test lỗi vẫn in đầy đủ.
    reporters: ["./test/jest-style-reporter.mts"],
    // jsdom đã có localStorage; tắt bản của Node để khỏi cảnh báo ở mỗi worker.
    execArgv: ["--no-experimental-webstorage"],
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}", "test/**/*.spec.{ts,tsx}"],
    coverage: {
      provider: "istanbul",
      reportsDirectory: "coverage",
      include: [
        "app/**/*.{ts,tsx}",
        "components/**/*.{ts,tsx}",
        "lib/**/*.{ts,tsx}",
      ],
      exclude: [
        "**/*.d.ts",
        "**/node_modules/**",
        "test/**",
        "**/*.test.{ts,tsx}",
        "**/*.spec.{ts,tsx}",
      ],
      // Chỉ in ra terminal, không ghi file báo cáo.
      reporter: ["text", "text-summary"],
    },
  },
});
