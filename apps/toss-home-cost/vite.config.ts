import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 계산 로직은 tools-oiyo/src/lib를 그대로 가져와 tools.oiyo.net과 같은 숫자를 내요.
const repoSrc = fileURLToPath(new URL("../../src", import.meta.url));

export default defineConfig({
  plugins: [react()],
  base: "./",
  resolve: { dedupe: ["react", "react-dom"] },
  server: { fs: { allow: [".", repoSrc] } },
  // 저장소 루트 tsconfig(astro 확장)를 찾지 않도록 esbuild 설정을 직접 줘요.
  esbuild: { tsconfigRaw: JSON.stringify({ compilerOptions: { jsx: "react-jsx", target: "es2020" } }) },
  build: { outDir: "dist", target: "es2020" },
});
