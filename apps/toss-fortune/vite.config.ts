import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 운세 엔진은 src/engine(oiyo-astro 원본 복사)에 있어요.
const repoSrc = fileURLToPath(new URL("../../src", import.meta.url));

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { fs: { allow: [".", repoSrc] } },
  // 저장소 루트 tsconfig(astro 확장)를 찾지 않도록 esbuild 설정을 직접 줘요.
  esbuild: { tsconfigRaw: JSON.stringify({ compilerOptions: { jsx: "react-jsx", target: "es2020" } }) },
  build: { outDir: "dist", target: "es2020" },
});
