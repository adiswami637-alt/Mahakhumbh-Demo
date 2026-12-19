import { createClerkClient } from "@clerk/backend";
import { logger } from "./lib/logger";

const email = (process.env.SUPERADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.SUPERADMIN_INITIAL_PASSWORD;
const secretKey = process.env.CLERK_SECRET_KEY;

if (!email) throw new Error("SUPERADMIN_EMAIL must be set");
if (!password) throw new Error("SUPERADMIN_INITIAL_PASSWORD must be set");
if (!secretKey) throw new Error("CLERK_SECRET_KEY must be set");

const clerk = createClerkClient({ secretKey });
const existing = await clerk.users.getUserList({ emailAddress: [email] });
const user = existing.data[0];

if (user) {
  await clerk.users.updateUser(user.id, {
    password,
    signOutOfOtherSessions: true,
  });
  await clerk.users.updateUserMetadata(user.id, {
    publicMetadata: { role: "superadmin" },
  });
  logger.info({ email }, "Updated the existing superadmin account");
} else {
  await clerk.users.createUser({
    emailAddress: [email],
    password,
    firstName: "Aditya",
    lastName: "Swami",
    publicMetadata: { role: "superadmin" },
  });
  logger.info({ email }, "Created the superadmin account");
}