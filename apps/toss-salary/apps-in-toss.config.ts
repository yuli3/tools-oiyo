import { defineConfig } from "@apps-in-toss/web-framework/config";

// appName은 앱인토스 콘솔에 등록한 고유 ID와 같아야 해요(2026-12-15 등록, 바꿀 수 없음).
export default defineConfig({
  appName: "oiyo-salary",
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, theme: "light" },
  webView: { bounces: false, pullToRefreshEnabled: false },
  webBundleDir: "dist",
});
