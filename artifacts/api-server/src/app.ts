import express, { type Express } from "express";
import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import router from "./routes";
import { logger } from "./lib/logger";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";

const app: Express = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.API_RATE_LIMIT ?? "300"),
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());
const configuredOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);
const publicAppOrigin = process.env.PUBLIC_APP_URL?.trim();
const allowedOrigins = new Set(
  [...configuredOrigins, publicAppOrigin]
    .filter((origin): origin is string => Boolean(origin))
    .map(origin => {
      try {
        return new URL(origin).origin;
      } catch {
        throw new Error(`Invalid configured web origin: ${origin}`);
      }
    }),
);
app.use((req, res, next) => {
  const sameOrigin = `${req.protocol}://${req.get("host")}`;
  cors({
    credentials: true,
    origin(origin, callback) {
      callback(null, !origin || origin === sameOrigin || allowedOrigins.has(origin));
    },
  })(req, res, next);
});
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.CLERK_SECRET_KEY) {
  app.use(
    clerkMiddleware((req) => ({
      publishableKey: publishableKeyFromHost(
        getClerkProxyHost(req) ?? "",
        process.env.CLERK_PUBLISHABLE_KEY,
      ),
    })),
  );
}

app.use("/api", router);
const staticCandidates = [
  process.env.STATIC_DIR,
  path.resolve(process.cwd(), "artifacts/project-faridabad/dist/public"),
  path.resolve(process.cwd(), "../project-faridabad/dist/public"),
].filter((candidate): candidate is string => Boolean(candidate));
const staticDir = staticCandidates.find(candidate => fs.existsSync(path.join(candidate, "index.html")));
if (staticDir) {
  app.use(express.static(staticDir, { index: false, maxAge: "1h" }));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path === "/api" || req.path.startsWith("/api/")) {
      next();
      return;
    }
    res.sendFile("index.html", { root: staticDir }, next);
  });
}
app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  req.log.error({ err }, "Unhandled API error");
  res.status(500).json({ error: "Unexpected server error" });
});

export default app;
