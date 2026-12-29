"use server";

import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { requireAdmin } from "@/server/auth/session";
import { hashPassword, PASSWORD_MIN_LENGTH, verifyPassword } from "@/server/auth/password";
import { rateLimit } from "@/server/security";
import type { FormState } from "@/server/admin-helpers";

type PasswordField = "current" | "next" | "confirm";

const passwordSchema = z
  .object({
    current: z.string().min(1, { error: "Enter your current password." }).max(512),
    next: z
      .string()
      .min(PASSWORD_MIN_LENGTH, { error: `Use at least ${PASSWORD_MIN_LENGTH} characters.` })
      .max(512, { error: "That password is too long." }),
    confirm: z.string().max(512),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], error: "The two new passwords don't match." })
  .refine((v) => v.next !== v.current, { path: ["next"], error: "Choose a password you haven't used here." });

/**
 * Changes the signed-in admin's password. Requires the current password,
 * is rate limited, and signs out every other device (this one stays in).
 */
export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState<PasswordField>> {
  const session = await requireAdmin();

  const limit = await rateLimit("password-change", session.user.id, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterMs / 60000));
    return { status: "error", message: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }

  const parsed = passwordSchema.safeParse({
    current: String(fd.get("current") ?? ""),
    next: String(fd.get("next") ?? ""),
    confirm: String(fd.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    const fields: Partial<Record<PasswordField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as PasswordField;
      if (key && !fields[key]) fields[key] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fields };
  }

  const db = getDb();
  const [user] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, session.user.id));
  if (!user || !(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { status: "error", message: "Please fix the highlighted fields.", fields: { current: "That's not your current password." } };
  }

  const passwordHash = await hashPassword(parsed.data.next);
  await db.transaction(async (tx) => {
    await tx.update(schema.adminUsers).set({ passwordHash }).where(eq(schema.adminUsers.id, user.id));
    // Sign out every other session; keep the one making this change.
    await tx
      .delete(schema.sessions)
      .where(and(eq(schema.sessions.userId, user.id), ne(schema.sessions.id, session.sessionId)));
  });

  return { status: "success", message: "Password changed. Other devices have been signed out." };
}
