import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 계산 로직은 tools-oiyo/src/lib를 그대로 가져와 tools.oiyo.net과 같은 숫자를 내요.
const repoSrc = fileURLToPath(new URL("../../src", import.meta.url));
// 연말정산·연차·실업급여 화면은 옆 앱 폴더에서 불러와요. 라이브러리는 이 앱 것 한 벌만 쓰도록 묶어요.
const siblingApps = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  plugins: [react()],
  base: "./",
  resolve: { dedupe: ["react", "react-dom", "@toss/tds-mobile", "@toss/tds-mobile-ait", "@emotion/react"] },
  server: { fs: { allow: [".", repoSrc, siblingApps] } },
  // 저장소 루트 tsconfig(astro 확장)를 찾지 않도록 esbuild 설정을 직접 줘요.
  esbuild: { tsconfigRaw: JSON.stringify({ compilerOptions: { jsx: "react-jsx", target: "es2020" } }) },
  build: { outDir: "dist", target: "es2020" },
});
