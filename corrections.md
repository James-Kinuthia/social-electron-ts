# Corrections

## 1. Mistakes and their effect on the build

- **Opening the Electron window immediately:** The window could appear before its renderer finished loading, exposing an empty or partially rendered screen.
- **Starting authentication when creating the window:** Calling `authClient.requestAuth()` in `createWindow()` launched the system browser during app startup and whenever a window was recreated, rather than waiting for the user to request sign-in.
- **Omitting an Electron OAuth callback URL:** The Electron proxy starts Better Auth social sign-in without a `callbackURL`. Better Auth then falls back to its server base URL (`http://localhost:3000`), sending the browser to the backend root instead of the frontend page that completes the Electron deep-link handoff.
- **Using mismatched Better Auth versions:** The backend lockfile resolved `better-auth` and the root `@better-auth/core` to `1.7.30`, while `@better-auth/electron` was `1.7.31` and requires both at `^1.7.31`. This violated the plugin's peer dependency requirements and caused incompatible package types; it was a separate issue from the missing callback URL.

## 2. Corrections made to the build

- The Electron `BrowserWindow` is created with `show: false` and shown on its `ready-to-show` event, avoiding a visible blank/partially loaded window.
- Removed the startup call to `authClient.requestAuth()`. Authentication is initiated by the login UI through the existing `window.requestAuth({ provider })` bridge.
- Raised the backend Better Auth and `@better-auth/core` requirements to `^1.7.31` so the Electron server plugin and its peer dependencies resolve to compatible versions.
- Added a Better Auth pre-request hook that directs Electron social sign-ins back to the frontend login page, where the Electron proxy can exchange the redirect cookie for the registered app-protocol deep link. Added the app protocol to Better Auth's trusted origins.
- Backend request logging now records the path without query parameters so OAuth codes and state values are not written to logs.
- No backend root route was added: Electron OAuth should complete through the frontend login page and custom-protocol handoff, not by landing on the backend root.

## 3. Appropriate Better Auth setup for Electron

This project uses Better Auth's Electron plugin and its OAuth proxy flow. Keep the main-process client, preload bridge, renderer proxy client, and backend plugin configured as one flow.

1. **Configure the backend Better Auth instance.** Install `@better-auth/electron` at a version compatible with `better-auth`, include `electron()` in `plugins`, set a stable `baseURL` and `basePath`, configure the social providers and their credentials, and allow only the app's required trusted origins. Keep secrets in environment variables; never expose provider secrets in renderer code.

   ```ts
   import { betterAuth } from "better-auth";
   import { electron } from "@better-auth/electron";

   export const auth = betterAuth({
     baseURL: process.env.BETTER_AUTH_URL,
     basePath: "/api/auth",
     plugins: [electron()],
     socialProviders: {
       github: {
         clientId: process.env.GITHUB_CLIENT_ID!,
         clientSecret: process.env.GITHUB_CLIENT_SECRET!,
       },
     },
   });
   ```

   Mount Better Auth's Node handler at the configured base path (for example, `/api/auth/*`). Ensure the provider's registered OAuth callback URL matches Better Auth's callback URL for the deployed auth base URL.

2. **Configure the Electron main-process auth client.** Use the backend origin as `baseURL`, the same client ID/protocol as the backend plugin, and durable storage for auth state. Call `setupMain()` once during main-process initialization. Register `requestAuth` behind a deliberate IPC action or the plugin's bridge; do not invoke it automatically while creating a window.

   ```ts
   import { createAuthClient } from "better-auth/client";
   import { electronClient } from "@better-auth/electron/client";
   import { storage } from "@better-auth/electron/storage";

   export const authClient = createAuthClient({
     baseURL: "http://localhost:3000",
     plugins: [
       electronClient({
         signInURL: "http://localhost:5173/login",
         protocol: { scheme: "com.example.app" },
         storage: storage(),
       }),
     ],
   });
   ```

3. **Set up the preload and renderer.** Load the Electron package's `setupRenderer()` in the preload script and expose only the required, narrow IPC bridge with `contextIsolation: true` and `nodeIntegration: false`. In the renderer, use `electronProxyClient` with the same protocol and client ID. The login screen should initiate sign-in from an explicit user action; the main process opens the system browser.

4. **Complete the OAuth handoff.** The renderer proxy starts the Electron OAuth flow with `client_id`, `state`, and PKCE `code_challenge`. The backend's Electron plugin validates the flow and transfers the browser-authenticated session to the app through its registered custom protocol. Register the protocol for packaged builds and handle deep links on app startup as well as when the app is already running. Do not treat OAuth authorization codes, state values, or access/session tokens as loggable diagnostics.

5. **Gate protected UI on auth state.** Subscribe to the Electron auth bridge's authenticated, updated-user, and error events before rendering protected routes. Show a loading state while restoring an existing session, then show the authenticated application or login screen. Avoid a short arbitrary timeout as a substitute for a defined session-restoration result.

6. **Validate the full flow.** Test first-time sign-in, existing-session restoration after restart, sign-out, provider cancellation/failure, deep-link delivery when the app is closed and already open, and the browser-side OAuth callback/landing route. Confirm the login action is not launched just by opening or recreating a window.

Keep the Electron plugin's built-in OAuth proxy and PKCE handoff; do not implement a separate token exchange or put provider secrets in the desktop renderer.
