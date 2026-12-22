import cors from 'cors';
import { auth, CLIENT_URL } from './lib/auth.ts';
import user_routes from './modules/user/user.routes.ts';
import { toNodeHandler } from 'better-auth/node';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { ApiError } from './utils/api_error.ts';

/** 
 * @event express app setup
  */
const app = express();

app.use((req, _res, next) => {
  console.log(req.method, req.path, "origin:", req.headers.origin);
  next();
});

// initialize cors
app.use(cors({ origin: CLIENT_URL, credentials: true }));

// Better-auth instance to cover the entire backend
// #TODO: make the utils auth file
app.all("/api/auth/*splat", toNodeHandler(auth));

// handle JSON data from backend and pass to the client
app.use(express.json());

app.get("/test-auth", (_req, res) => {
  res.type("html").send(`<!doctype html>
<html>
  <body style="font-family: sans-serif; padding: 2rem">
    <h3>Auth test</h3>
    <button id="github">Sign in with GitHub</button>
    <button id="google">Sign in with Google</button>
    <script>
      async function start(provider) {
        const res = await fetch("/api/auth/sign-in/social", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            callbackURL: "/api/auth/get-session",
          }),
        });
        const data = await res.json();
        window.location.href = data.url;
      }
      document.getElementById("github").onclick = () => start("github");
      document.getElementById("google").onclick = () => start("google");
    </script>
  </body>
</html>`);
});

app.use("/api/auth", (req, _res, next) => {
  console.log("Origin header:", req.headers.origin);
  next();
});

app.use("/api/users", user_routes);

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (!(err instanceof multer.MulterError)) return next(err);
  throw new ApiError(err.message, parseInt(err.code));
});

export default app;
