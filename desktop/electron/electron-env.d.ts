/// <reference types="vite-plugin-electron/electron-env" />

import type { authClient } from './lib/auth-client'

type AuthClientBridges = typeof authClient.$Infer.Bridges

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      APP_ROOT: string
      VITE_PUBLIC: string
    }
  }

  interface Window extends AuthClientBridges {
    ipcRenderer: import('electron').IpcRenderer
  }
}
declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}