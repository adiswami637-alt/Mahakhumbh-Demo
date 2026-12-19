import { getAuth } from "@clerk/express";
import { createClerkClient } from "@clerk/backend";
import type { NextFunction, Request, Response } from "express";

declare global {
  namespace Express {
    interface Request {
      adminActor?: { id: string; email: string };
    }
  }
}

const superadminEmail = (process.env.SUPERADMIN_EMAIL ?? "").trim().toLowerCase();
const clerk = process.env.CLERK_SECRET_KEY
  ? createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY })
  : null;

export async function requireSuperadmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!clerk) {
    res.status(503).json({ error: "Identity provider is not configured" });
    return;
  }
  const { userId } = getAuth(req);
  if (!userId || !clerk) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const user = await clerk.users.getUser(userId);
  const email = user.primaryEmailAddress?.emailAddress?.trim().toLowerCase();
  const role = user.publicMetadata?.role;
  if (!email || email !== superadminEmail || role !== "superadmin") {
    res.status(403).json({ error: "Superadmin access required" });
    return;
  }

  req.adminActor = { id: userId, email };
  next();
}

export function actorFor(req: Request): { id: string; email: string } {
  if (!req.adminActor) throw new Error("Admin actor missing");
  return req.adminActor;
}