import { defineConfig } from "@apps-in-toss/web-framework/config";

// 앱인토스 2호(연차·수당 계산기) — 콘솔 등록 시 appName과 동일하게 맞춘다.
export default defineConfig({
  appName: "oiyo-leave",
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, theme: "light" },
  webView: { bounces: false, pullToRefreshEnabled: false },
  webBundleDir: "dist",
});
