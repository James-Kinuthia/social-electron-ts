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
            signInURL: `${WEB_URL}/login`,                 // the web login page
            protocol: { scheme: "com.velanorth.template" }, // same scheme as everywhere else
            storage: storage(),
        }),
    ],
});