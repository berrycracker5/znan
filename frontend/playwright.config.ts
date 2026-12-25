import { defineConfig, devices } from "@playwright/test";

const port = 4400;
/** BASE_URL을 주면 배포된 사이트를 검사한다 */
const deployed = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: deployed ?? `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["iPhone 15"] } },
  ],
  webServer: deployed
    ? undefined
    : {
        command: `npx astro preview --host 127.0.0.1 --port ${port} --ignore-lock`,
        url: `http://127.0.0.1:${port}`,
        reuseExistingServer: false,
      },
});
