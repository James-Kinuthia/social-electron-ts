# Electron auth notes(Better Auth + create - electron - vite)

Template: https://github.com/electron-vite/create-electron-vite (React + TS)
Official docs: https://better-auth.com/docs/integrations/electron

Items marked ** verify ** are details I could only see in doc excerpts, so check them against the full docs page before relying on them.

---

## 0. What I found in the template(corrections to my earlier advice)

I downloaded the template and read its files.

- ** Preload is fine with sandboxing.** `vite-plugin-electron` builds`preload.ts` as CommonJS code and gives it a `.mjs` file name because `package.json` has`"type": "module"`.It works with the default `sandbox: true`. ** No`sandbox: false` needed.**
- ** Bundling needs no config.** The plugin only keeps Node built - ins and `electron` external.Everything else, including`@better-auth/electron`, is bundled into main and preload automatically. ** Skip the `externalizeDeps.exclude` step from the docs **, because that is for a different tool(`electron-vite`).
- ** Electron is probably too old.** The template pins `electron ^30` and`vite-plugin-electron ^0.28`.Better Auth supports only recent Electron versions.Upgrade Electron first(step 1).
- ** Template file locations:** `electron/main.ts`, `electron/preload.ts`, `electron/electron-env.d.ts`, `electron-builder.json5`, `vite.config.ts`, renderer in `src/`.
- ** Main process is ESM ** (it uses `import.meta.url`), so use`import`, not`require`, in `electron/`.

---

## 1. Checklist(do in this order)

-[] 1. Upgrade Electron and install packages
    - [] 2. Backend: add the `electron()` plugin and trust the app scheme
        - [] 3. Web app: add the proxy plugin and the redirect call on the login page
            - [] 4. Electron: create the auth client
                - [] 5. Electron main: `setupMain()` and request sign -in
                    -[] 6. Electron preload: `setupRenderer()`
                        - [] 7. Register the protocol in `electron-builder.json5`
                            - [] 8. Tighten the window and the Vite config
                                - [] 9. Renderer: auth provider with the same shape as the web one
                                    - [] 10. Decide how the renderer calls your data API(open question)
                                        - [] 11. Test in a packaged build

---

## 2. Packages

In the ** backend **, ** web app ** and ** Electron project **, keep`better-auth` on the same version everywhere:

```bash
npm i better-auth @better-auth/electron
```

In the Electron project only:

```bash
npm i -D electron@latest
```

Run the app after upgrading to check that the template still starts.If `vite-plugin-electron` errors on the newer Electron, upgrade it too and re - check`vite.config.ts` against its README.

---

## 3. Backend(`auth.ts`)

Choose a scheme in reverse - domain style.Use the same one everywhere(backend, web, Electron, builder config).Example: `com.velanorth.template`.

```ts
import { betterAuth } from "better-auth";
import { electron } from "@better-auth/electron";

const SERVER_URL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const APP_SCHEME = "com.velanorth.template";

export const auth = betterAuth({
  baseURL: SERVER_URL,                       // the backend, not the web app
  basePath: "/api/auth",
  trustedOrigins: [CLIENT_URL, `${ APP_SCHEME }:/`],
plugins: [electron()],
  // ...database, socialProviders, user, advanced as before
});
```

Note the trailing `:/` on the scheme in `trustedOrigins`.

---

## 4. Web app

### 4a.Add the proxy plugin to the web auth client

    ```ts
// src/auth/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { electronProxyClient } from "@better-auth/electron/proxy";

export const auth_client = createAuthClient({
  baseURL: new URL(BASE_URL).origin,
  plugins: [
    inferAdditionalFields({
      user: { first_name: { type: "string" }, last_name: { type: "string" } },
    }),
    electronProxyClient({ protocol: { scheme: "com.velanorth.template" } }),
  ],
});
```

### 4b.Call the redirect helper on the login page(** verify ** exact call)

The docs say to call `ensureElectronRedirect()` on the web sign -in page so that, when Electron opened the page, the browser sends the user back into the app.

```tsx
// pages/login.page.tsx, inside LoginPage
useEffect(() => {
  // Docs: call ensureElectronRedirect() on the web sign-in page.
  // Check the docs example for whether it is auth_client.ensureElectronRedirect()
  // and whether it needs the client_id / state query params.
  void auth_client.ensureElectronRedirect();
}, []);
```

The same login page then serves both the browser and the desktop app.

---

## 5. Electron: the auth client

Create`electron/lib/auth-client.ts`.It runs in the main process, so it uses`better-auth/client`, not`better-auth/react`.

```ts
import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { electronClient } from "@better-auth/electron/client";
import { storage } from "@better-auth/electron/storage";

const SERVER_URL = process.env.VITE_API_ORIGIN ?? "http://localhost:3000";
const WEB_URL = process.env.VITE_WEB_ORIGIN ?? "http://localhost:5173";

export const authClient = createAuthClient({
  baseURL: SERVER_URL,
  plugins: [
    inferAdditionalFields({
      user: { first_name: { type: "string" }, last_name: { type: "string" } },
    }),
    electronClient({
      signInURL: `${ WEB_URL } /login`,                 / / the web login page
protocol: { scheme: "com.velanorth.template" }, // same scheme as everywhere else
storage: storage(),
    }),
  ],
});
```

For a packaged app, `WEB_URL` must be your deployed web app's URL, not `localhost`.

---

## 6. Electron main (`electron / main.ts`)

Call `setupMain()` at the top level of the file, **not** inside `whenReady`, because the docs say it must run before the app is ready. It registers the protocol handler for the deep link, sets up content security policies and creates the IPC bridges.

```ts
import { authClient } from "./lib/auth-client";

authClient.setupMain();   // before app.whenReady()

// ...existing createWindow() etc.

// Start sign-in: opens the system browser at signInURL
authClient.requestAuth();
```

Where to call `requestAuth()`: from a button in the renderer. If the docs' preload bridges include a bridge for it, use that. If not (**verify**), use your own IPC:

```ts
import { ipcMain } from "electron";

ipcMain.handle("auth:request", () => authClient.requestAuth());
```

---

## 7. Electron preload (`electron / preload.ts`)

```ts
import { setupRenderer } from "@better-auth/electron/preload";

setupRenderer();
```

Keep the template's `contextBridge` code below it. Import **only** `@better-auth / electron / preload` here, not the whole package.

**Security tidy-up.** The template exposes a generic `ipcRenderer` (`send`, `invoke`, `on`) to the renderer, which lets page code call any IPC channel. Once auth is working, replace it with narrow functions, for example:

```ts
contextBridge.exposeInMainWorld("app", {
    request_auth: () => ipcRenderer.invoke("auth:request"),
});
```

---

## 8. Types for the bridges (`electron / electron - env.d.ts`) (**verify**)

The docs say to extend `Window` using `authClient.$Infer.Bridges`. Copy the exact form from the docs. The shape is roughly:

```ts
import type { authClient } from "./lib/auth-client";

declare global {
    // Per docs: extend Window with the inferred bridges
    interface Window extends typeof authClient.$Infer.Bridges { }
}
```

---

## 9. Register the protocol (`electron - builder.json5`)

The template's file still has placeholders. Change them and add `protocols`:

```json5
{
    "appId": "com.velanorth.template",
        "productName": "Quiet Ledger",
            "protocols": [
                {
                    "name": "Quiet Ledger Protocol",
                    "schemes": ["com.velanorth.template"]
                }
            ],
  // ...the rest of the existing config unchanged
}
```

---

## 10. Window and Vite config

### 10a. Explicit secure window settings (`main.ts`)

These are already the defaults, but writing them down stops anyone turning them off by accident:

```ts
win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
        preload: path.join(__dirname, "preload.mjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
    },
});
```

### 10b. Remove Node polyfills from the renderer (`vite.config.ts`)

The template adds `renderer: { } `, which loads `vite - plugin - electron - renderer`. The renderer shouldn't use Node, especially now that it handles sign-in state. Delete that option:

```ts
electron({
    main: { entry: "electron/main.ts" },
    preload: { input: path.join(__dirname, "electron/preload.ts") },
    // renderer: {},   <- removed
}),
    ```

Then `npm rm vite - plugin - electron - renderer`.

---

## 11. Renderer auth provider

Reuse your web `AuthContextValue` shape (`user`, `is_loading`, `sign_out`) so the pages (Settings, Dashboard, route guards) work unchanged. Only the provider differs: it is fed by the bridges, not by `useSession`.

```tsx
// src/providers/auth.provider.electron.tsx  (skeleton, fill in per the docs)
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, set_user] = useState<AuthUser | null>(null);
    const [is_loading, set_loading] = useState(true);

    useEffect(() => {
        // Docs example: the preload exposes window.onAuthenticated
        const unsubscribe = window.onAuthenticated((authenticated_user) => {
            set_user(authenticated_user);
            set_loading(false);
        });

        // TODO (verify): on startup, restore an existing session from the stored
        // token (look for a bridge such as getUser / getSession in the docs),
        // then set_loading(false) whether or not one exists.

        return unsubscribe; // only if onAuthenticated returns an unsubscribe function
    }, []);

    const value = {
        user,
        is_loading,
        sign_out: async () => { /* TODO (verify): the docs' sign-out bridge, then set_user(null) */ },
    };
    return createElement(auth_context.Provider, { value }, children);
}
```

Login screen in Electron: one "Continue in browser" button that calls the `request_auth` function from step 7 (or the docs' bridge). The provider buttons live on the web login page that opens in the browser.

---

## 12. Open question: renderer calls to your data API

In dev the renderer is served from `http://localhost:5173`, which your CORS config already allows. In a **packaged** build it loads from `file://`, so requests carry a different origin and your Express CORS will reject them.

Also, the session token is stored by the main process.The renderer has no cookie to send.

Options to decide between:
1. Route data requests through the main process(renderer calls an IPC function, main does the authenticated fetch).Safest, more code.
2. Send the stored token as a bearer token from the renderer and loosen CORS for the app.Simpler, weaker.

Check the docs section on authenticated requests before choosing.Don't ship the packaged app until this is settled.

---

## 13. Testing

    - Sign -in uses deep links, which often don't register properly under `npm run dev` on Windows. Test with a packaged build:

        ```bash
npm run build      # runs tsc, vite build, then electron-builder
```

The installer ends up in `release/<version>/`.Install it, launch it, click sign in, finish in the browser, and confirm the app comes to the front signed in.
- While testing, watch the backend log for `GET /api/auth/callback/github` and a request to the Electron token exchange.
- Check that a second launch of the app while it's already running doesn't open a second window and lose the sign -in.If it does, add a single - instance lock(`app.requestSingleInstanceLock()`) in `main.ts`.

---

## 14. Quick reference: names used above

    | Where | Import | Used for |
| ---| ---| ---|
| Backend | `electron` from`@better-auth/electron` | server plugin |
| Web | `electronProxyClient` from`@better-auth/electron/proxy` | redirect back into the app |
| Electron main | `electronClient` from`@better-auth/electron/client` | auth client plugin |
| Electron main | `storage` from`@better-auth/electron/storage` | token storage |
| Electron preload | `setupRenderer` from`@better-auth/electron/preload` | IPC bridges |
| Electron main | `authClient.setupMain()`, `authClient.requestAuth()` | protocol, CSP, start sign -in |