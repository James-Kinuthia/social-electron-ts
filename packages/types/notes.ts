/** Quick handy notes for the backend template
 * @template -> Express, TypeScript, Better-auth, Bun
 * @author -> James Kinuthia Kamau
 * @copyright -> James Kinuthia
 * @feature -> Social Sign in using Google and GitHub on the backend and Neon's Object Storage for files
  */

// -------------------- ENV Configurations ---------------------
//
//   # Get your DATABASE_URL from Neon (or your chosen PostgreSQL provider)
//   DATABASE_URL=postgresql://username:password@host:port/database?sslmode=verify-full&channel_binding=require
//   DATABASE_URL_UNPOOLED=postgresql://username:password@host:port/database?sslmode=verify-full&channel_binding=require
//
//  # Database branch on CLI
//  NEON_BRANCH=production
//  NEON_BRANCH_ID=your-neon-branch-id
//  NEON_FUNCTION_HOST_SUFFIX=your-neon-host-suffix
//
//  # Neon Object Storage Keys
//  AWS_ACCESS_KEY_ID=your_aws_access_key_id_here
//  AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here
//  AWS_ENDPOINT_URL_S3=your_aws_endpoint_url_here
//  AWS_REGION=your_aws_region_here
//
//  # Better Auth Secret Key
//  BETTER_AUTH_SECRET=123456absdooewod
//  BETTER_AUTH_API_KEY=123456absdooewod
//
//  # Social Signin Keys
//  GOOGLE_CLIENT_ID=123459876
//  GOOGLE_CLIENT_SECRET=987612345
//  TWITTER_CLIENT_ID=456123789
//  TWITTER_CLIENT_SECRET=987321654
//
//  # Server Configuration
//  NODE_ENV=development
//  PORT=3000
//
//  # CORS Configuration
//  # Set this to your frontend URL (e.g., http://localhost:3000 for web, http://192.168.x.x:8081 for mobile)
//  BETTER_AUTH_URL=http://localhost:3000 # Base URL of your app
//
// =============================================================


// -------------------- Dependencies ---------------------
//
// bun add better-auth @better-auth/infra pg express cors dotenv -D typescript @types/node @types/pg @types/express @types/cors
// bun add -g neon # Neon CLI installation
// neon login
// neon link        # run inside your project folder
//
// =======================================================

// -------------------- Better Auth Commands ---------------------
//
// bunx auth@latest generate --config ./src/auth.ts  # writes a SQL file to review
// bunx auth@latest migrate --config ./src/auth.ts   # applies changes to Neon
//
// ===============================================================

// -------------------- Neon CLI Database Commands ---------------------
//
// # Create and list all databases
// neon databases create --name social-express
// neon databases list
//
// # Run a Migration
// neon psql --database-name findal -- -v ON_ERROR_STOP=1 --single-transaction -f migrations/001_init.sql
// neon psql --database-name findal -- -c "\dt"
//
// # Neon Object Storage
// neon buckets create social-express-photos --access-level public_read
// neon credentials create --scope storage:read --scope storage:write --name social-express-api
// neon buckets list
//
// =====================================================================


// -------------------- Better Auth Initialization Script ---------------------
//
// src/lib/auth.ts
// import "dotenv/config"; // the CLI and the server both need env vars loaded
// import { betterAuth } from "better-auth";
// import { dash } from "@better-auth/infra";
// import { Pool } from "pg";

// Neon connection string, e.g. postgresql://...neon.tech/db?sslmode=verify-full
// export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
//
// const CLIENT_URL = process.env.CLIENT_URL as string;
// Development stub. Swap the body for Resend, Nodemailer, etc.
// async function sendEmail(to: string, subject: string, text: string) {
//   if (process.env.NODE_ENV !== "development") {
//     throw new Error("Configure a real email provider");
//  }
//  console.log({ to, subject, text });
// }
//
// Splits "Jane Mary Doe" into "Jane" and "Mary Doe"
// function splitName(fullName = "") {
//   const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
//   return { firstName, lastName: rest.join(" ") };
// }
//
// export const auth = betterAuth({
//   database: pool,
//   basePath: "/api/auth", // the server's own URL comes from BETTER_AUTH_URL
//   trustedOrigins: [CLIENT_URL],
//   emailAndPassword: {
//     enabled: true,
//     requireEmailVerification: true,
//     revokeSessionsOnPasswordReset: true,
//     sendResetPassword: async ({ user, url }) => {
//       void sendEmail(user.email, "Reset your password", url).catch(console.error);
//    },
//  },
//
//  emailVerification: {
//     sendOnSignUp: true,
//     sendOnSignIn: true,
//     autoSignInAfterVerification: true,
//     sendVerificationEmail: async ({ user, url }) => {
//       void sendEmail(user.email, "Welcome to Findal: verify your email", url).catch(console.error);
//    },
//  },
//
//  socialProviders: {
//     google: {
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//       mapProfileToUser: (profile) => ({
//         firstName: profile.given_name ?? splitName(profile.name).firstName,
//         lastName: profile.family_name ?? "",
//       }),
//    },
//    twitter: {
//       clientId: process.env.TWITTER_CLIENT_ID as string,
//       clientSecret: process.env.TWITTER_CLIENT_SECRET as string,
//       mapProfileToUser: (profile) => splitName(profile.data.name),
//    },
//  },
//
//  user: {
//     modelName: "users",
//     fields: {
//       emailVerified: "email_verified",
//       createdAt: "created_at",
//       updatedAt: "updated_at",
//    },
//    additionalFields: {
//       firstName: { type: "string", fieldName: "first_name", required: true },
// Optional: some social accounts only have a single name
//       lastName: { type: "string", fieldName: "last_name", required: false },
//       phone: { type: "string", required: false },
// input: false blocks clients from setting this through Better Auth
//       theme: { type: "string", defaultValue: "system", input: false },
//    },
//    deleteUser: {
//       enabled: true,
//       beforeDelete: async (user) => {
// Clean up the user's own data here (files, listings, etc.)
//      },
//    },
//  },
//
//  advanced: { database: { generateId: "uuid" } },
//   plugins: [dash()],
// });

// Types inferred from the config, so they never drift from it
// export type Session = typeof auth.$Infer.Session;
// export type User = Session["user"];
//
// export const THEMES = ["light", "dark", "system"] as const;
// export type Theme = (typeof THEMES)[number];
//
// ====================================================

// -------------------- Global Types ---------------------
//
// apps/server/src/types/express.d.ts
// import type { Session } from "../lib/auth";
//
// declare global {
//   namespace Express {
//     interface Request {
//       user?: Session["user"];
//       session?: Session["session"];
//    }
//  }
// }
// export {};
//
// =======================================================


// -------------------- Middleware ---------------------
//
// src/middleware/auth.ts
// import type { Request, Response, NextFunction } from "express";
// import { fromNodeHeaders } from "better-auth/node";
// import { auth, type Session } from "../lib/auth";
// import { ApiError } from "../utils/apiError";
//
// declare global {
//   namespace Express {
//     interface Request {
//       user?: Session["user"];
//       session?: Session["session"];
//     }
//   }
// }
//
// export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
//   try {
//     const result = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
//     if (!result) throw new ApiError("You're not signed in, please login again", 401);
//     req.user = result.user;
//     req.session = result.session;
//     next();
//   } catch (error) {
//     next(error);
//   }
// }
//
// =====================================================

// -------------------- App Setup ---------------------
//
// src/app.ts index.ts
// import express, { type NextFunction, type Request, type Response } from "express";
// import cors from "cors";
// import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
// import { auth, pool, THEMES, type Session, type Theme } from "./auth.js";
//
// const app = express();
//
// app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
//
// Must come BEFORE express.json(). Express 5 syntax (v4: "/api/auth/*")
// app.all("/api/auth/*splat", toNodeHandler(auth));
//
// app.use(express.json());
//
// Guard: only signed-in users get past this
// async function requireSession(req: Request, res: Response, next: NextFunction) {
//   const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
//   if (!session) return res.status(401).json({ error: "Unauthorized" });
//   res.locals.session = session satisfies Session;
//  next();
// }
//
// Read the current user
// app.get("/api/users/me", requireSession, (_req, res) => {
//   const { user } = res.locals.session as Session;
//   res.json(user);
// });

// Update profile details
// interface UpdateProfileBody {
//   firstName?: string;
//   lastName?: string;
//   phone?: string;
// }
//
// app.patch("/api/users/me", requireSession, async (req, res) => {
//   const { user } = res.locals.session as Session;
//   const body = (req.body ?? {}) as UpdateProfileBody;
//   const changes: UpdateProfileBody = {};
//
// Allow-list: copy only the fields users may edit
//   for (const key of ["firstName", "lastName", "phone"] as const) {
//     const value = body[key];
//     if (value === undefined) continue;
//     if (typeof value !== "string" || value.length > 100) {
//       return res.status(400).json({ error: `Invalid ${key}` });
//    }
//    changes[key] = value.trim();
//  }
//
//  if (Object.keys(changes).length === 0) {
//     return res.status(400).json({ error: "Nothing to update" });
//  }
//  if (changes.firstName === "") {
//     return res.status(400).json({ error: "First name is required" });
//  }
//
//  const firstName = changes.firstName ?? user.firstName;
//  const lastName = changes.lastName ?? user.lastName ?? "";
//
//  await auth.api.updateUser({
//     headers: fromNodeHeaders(req.headers),
//     body: { ...changes, name: `${firstName} ${lastName}`.trim() },
//  });
//   res.json({ success: true });
// });
//
// Update theme. It is input: false, so we write it ourselves
// app.patch("/api/users/me/theme", requireSession, async (req, res) => {
//   const { user } = res.locals.session as Session;
//   const theme = req.body?.theme as Theme;
//
// if (!THEMES.includes(theme)) {
//     return res.status(400).json({ error: "Theme must be light, dark or system" });
//  }
//
//  await pool.query("UPDATE users SET theme = $1, updated_at = now() WHERE id = $2", [
//     theme,
//     user.id,
//   ]);
//   res.json({ theme });
// });
//
// const port = Number(process.env.PORT ?? 3000);
// app.listen(port, () => console.log(`API on port ${port}`));
//
// ====================================================

/**
 * @external files of code that I found useful
 * 
 * src/modules/user/user.controller.ts
  import { asyncWrapper, sendSuccess } from "../../utils/asyncWrapper";
  import type { Request, Response } from "express";
  import { getUser, updateUser } from "./user.service";

  export const getUserController = asyncWrapper(async (req: Request, res: Response) => {
    const currentUser = await getUser(req.user!.id);
    sendSuccess(res, currentUser, "User credentials successfully retrieved", 200);
  });

  export const updateUserController = asyncWrapper(async (req: Request, res: Response) => {
    const { first_name, last_name, avatar } = req.body;
    const updatedUser = await updateUser(req.user!.id, first_name, last_name, avatar);
    sendSuccess(res, updatedUser, "User credentials successfully updated", 200);
  });
 
  * src/modules/user/user.service.ts

  
  import db, { queryWithRetry } from "../../config/db";
  import type { UserResponse } from "../../types";
  import { ApiError } from "../../utils/apiError";

  export async function getUser(user_id: string): Promise<UserResponse> {
    const user = await queryWithRetry(() =>
      db<UserResponse[]>`SELECT id, email, first_name, last_name, avatar FROM users WHERE id = ${user_id}`
    );
    if (user.length === 0) throw new ApiError("We could not find a user with these credentials, please login again", 404);
    return user[0]!;
  }

  export async function updateUser(user_id: string, first_name?: string, last_name?: string, avatar?: string): Promise<UserResponse> {
    const fn = first_name ?? null, ln = last_name ?? null, av = avatar ?? null;
    const rows = await queryWithRetry(() => db<UserResponse[]>`
      UPDATE users SET
        first_name = COALESCE(${fn}, first_name),
        last_name  = COALESCE(${ln}, last_name),
        name       = COALESCE(${fn}, first_name) || ' ' || COALESCE(${ln}, last_name),
        avatar     = COALESCE(${av}, avatar),
        updated_at = now()
      WHERE id = ${user_id}
      RETURNING id, email, first_name, last_name, avatar`);
    if (rows.length === 0) throw new ApiError("User update failed. Please ensure updated fields are complete", 400);
    return rows[0]!;
  }

  * src/types/api.ts
  export type ApiSuccess<T> = {
    success: true;
    message: string;
    data: T;
  };

  export type ApiError = {
    success: false;
    message: string;
    error: string;
  };

  export type ApiResponse<T> = ApiSuccess<T> | ApiError;

  * src/types/auth.ts
  export type AuthUser = {
    id: string;
    email: string;
    first_name: string | null; // null on login is valid - backend may not return a valid name
    last_name: string | null;
  };

  export type AuthUser = {
    id: string;
    email: string;
    first_name: string | null; // null on login is valid - backend may not return a valid name
    last_name: string | null;
  };

  export enum OAuthProviders {
    GOOGLE = 'google',
    TWITTER = 'twitter'
  };

  export enum TokenPurpose {
    VERIFY_EMAIL = 'verify_email',
    RESET_PASSWORD = 'reset_password'
  };

  export interface OAuthAccountRow {
    id: string;
    user_id: string;
    provider: OAuthProviders;
    provider_user_id: string;
    created_at: Date;
  };

  export interface EmailTokenRow {
    id: string;
    user_id: string;
    purpose: TokenPurpose;
    token_hash: string;
    expires_at: Date;
    used_at: Date | null;
    created_at: Date;
  };

  export interface RefreshTokenRow {
    id: string;
    user_id: string;
    token_hash: string;
    expires_at: Date;
    revoked_at: Date | null;
    created_at: Date;
  };

  export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    user: PublicUser;
  };

  * src/types/users.ts
  export interface UserRow {
    id: string;
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    email_verified: boolean;
    avatar: string | null;
    theme: "showroom" | "night_drive" | "system";
    created_at: Date;
    updated_at: Date;
  };

  export interface UserResponse {
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    email_verified: boolean;
    avatar: string | null;
    theme: "showroom" | "night_drive" | "system";
    created_at: Date
  };

  * src/config/db.ts
  import postgres from 'postgres';
  
  const TRANSIENT_CODES = new Set(['08006', '08001', '57P03', 'ECONNRESET']);
  
  export interface PgError extends Error {
      code: string;
      detail?: string;
  };
  
  export function isPgError(error: unknown): error is PgError{
      return error instanceof Error && 'code' in error;
  };
  
  const connectionString = process.env.DATABASE_URL;
  
  if(!connectionString) throw new Error('DATABASE_URL is not set. Database functionality will be unavailable until the env is set');
  
  const sql = postgres(connectionString, {
      ssl: 'require',    // Neon requires SSL 
      max: 10,           // connection pool size
      idle_timeout: 20, // seconds before idle connection closes
      connect_timeout: 30
  });
  
  const PING_INTERVAL = (4 * 60 + 30) * 1000; // 270_000ms — 4min 30sec // 4min 30sec in ms
  // Neon database connection goes idle after the 5th minute
  
  setInterval(async() => {
      try {
          await sql`SELECT 1`;
      } catch (error) {
          console.error('Database pinging failed');
      }
  }, PING_INTERVAL);
  
  export async function queryWithRetry<T>(fn: () => Promise<T>, retries = 3, delayMs = 300): Promise<T> {
      for(let attempt = 1; attempt <= retries; attempt++){
          try {
              return await fn();
          } catch (error) {
              const isTransient = isPgError(error) && TRANSIENT_CODES.has(error.code);
              const isLastAttempt = attempt === retries;
  
              if(isLastAttempt || !isTransient) throw error;
  
              console.warn(`Query failed (attempt ${attempt}/${retries}), retrying in ${delayMs}ms stand by....`);
              await new Promise(resolve => setTimeout(resolve, delayMs));
          }
      }
  
      // For type safety purposes
      throw new Error('queryWithRetry: unreachable');
  }
  
  export default sql;

  * src/utils/apiError.ts
  export class ApiError extends Error{
    statusCode: number;
    isOperational: boolean;

    constructor(message: string, statusCode: number){
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
  }

  * src/utils/asyncWrapper.ts
  import type {Request, Response, NextFunction} from 'express';
  import type {ApiSuccess} from '../types';

  type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

  export function asyncWrapper(fn: AsyncHandler){
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  };

  export async function sendSuccess<T>(res: Response, data: T, message: string = 'success', statisCode: number = 200): Promise<void> {
    const response: ApiSuccess<T> = {
      success: true,
      message,
      data
    };

    res.status(statisCode).json(response);
  }

  * src/config/storage.ts
  import { S3Client } from "@aws-sdk/client-s3";

  export const s3 = new S3Client({
    region: process.env.AWS_REGION as string,
    endpoint: process.env.AWS_ENDPOINT_URL_S3 as string,
    forcePathStyle: true
  });
  
// photo.service.ts
import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../../config/storage";
import sql from "../../config/db";

export const addPhoto = async (listingId: string, file: Express.Multer.File) => {
  const key = `listings/${listingId}/${randomUUID()}`;

  await s3.send(new PutObjectCommand({
    Bucket: "car-images",
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  }));

  const url = `${process.env.AWS_ENDPOINT_URL_S3}/car-images/${key}`;
  const [photo] = await sql`
    INSERT INTO listing_photos (listing_id, url, storage_key, position)
    SELECT ${listingId}, ${url}, ${key}, COALESCE(MAX(position) + 1, 0)
    FROM listing_photos WHERE listing_id = ${listingId}
    RETURNING id, url, position
  `;
  return photo;
};

// photo.routes.ts
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});

router.post(
  "/listings/:id/photos",
  requireAuth,
  requireListingOwner, // yours to write: seller_id === req.user.id, else 403
  upload.array("photos"),
  async (req, res) => {
    const saved = [];
    // one at a time so positions don't collide
    for (const file of (req.files ?? []) as Express.Multer.File[]) {
      saved.push(await addPhoto(String(req.params.id), file));
    }
    res.status(201).json(saved);
  },
);

const form = new FormData();
files.forEach((file) => form.append("photos", file));

await fetch(`${API_URL}/api/listings/${listingId}/photos`, {
  method: "POST",
  body: form,             // don't set Content-Type yourself
  credentials: "include", // sends the session cookie
});

*/
