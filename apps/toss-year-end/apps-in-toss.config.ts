import { defineConfig } from "@apps-in-toss/web-framework/config";

// 앱인토스 「연말정산 환급계산」 — 콘솔 등록 시 appName과 동일하게 맞춘다.
export default defineConfig({
  appName: "oiyo-yearend",
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, theme: "light" },
  webView: { bounces: false, pullToRefreshEnabled: false },
  webBundleDir: "dist",
});
