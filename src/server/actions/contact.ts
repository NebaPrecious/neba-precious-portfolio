"use server";

import { eq } from "drizzle-orm";
import { after } from "next/server";
import { getDb, schema } from "@/server/db";
import { sendEnquiryNotification } from "@/server/mail";
import { clientIp, rateLimit } from "@/server/security";
import { hasLocale } from "@/i18n/config";
import { dictionaryFor, fill } from "@/i18n/dictionaries";
import { enquirySchema, type EnquiryInput, type FieldErrors } from "@/lib/validation";
import type { z } from "zod";

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      message: string;
      fields?: FieldErrors<EnquiryInput>;
      values?: Partial<Record<keyof EnquiryInput, string>>;
    };

const MIN_FILL_MS = 3000;

type FormText = ReturnType<typeof dictionaryFor>["form"];

/** Field errors in the visitor's language (schema messages are English). */
function localizedErrors(error: z.ZodError<EnquiryInput>, t: FormText): FieldErrors<EnquiryInput> {
  const out: FieldErrors<EnquiryInput> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof EnquiryInput | undefined;
    if (!key || out[key]) continue;
    const tooLong = issue.code === "too_big";
    out[key] = {
      name: tooLong ? t.errNameLong : t.errName,
      email: t.errEmail,
      subject: tooLong ? t.errSubjectLong : t.errSubject,
      type: t.errType,
      message: tooLong ? t.errMessageLong : t.errMessage,
    }[key];
  }
  return out;
}

export async function submitEnquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const locale = String(formData.get("locale") ?? "en");
  const t = dictionaryFor(hasLocale(locale) ? locale : "en").form;
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    type: String(formData.get("type") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Spam traps: a hidden honeypot field and a minimum time-to-fill.
  const honeypot = String(formData.get("website") ?? "");
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (honeypot.length > 0 || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    // Pretend success so bots learn nothing.
    return { status: "success" };
  }

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: t.checkFields,
      fields: localizedErrors(parsed.error, t),
      values: raw,
    };
  }

  const ip = await clientIp();
  const limit = await rateLimit("contact", ip, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    const minutes = Math.ceil(limit.retryAfterMs / 60000);
    return {
      status: "error",
      message: fill(t.rateLimited, { minutes }),
      values: raw,
    };
  }

  try {
    const [enquiry] = await getDb().insert(schema.enquiries).values(parsed.data).returning();

    // Email after the response is sent; the enquiry is already safe in the inbox.
    after(async () => {
      const delivered = await sendEnquiryNotification(enquiry);
      if (delivered) {
        await getDb()
          .update(schema.enquiries)
          .set({ emailDelivered: true })
          .where(eq(schema.enquiries.id, enquiry.id));
      }
    });

    return { status: "success" };
  } catch {
    console.error("[contact] Failed to store enquiry");
    return {
      status: "error",
      message: t.serverError,
      values: raw,
    };
  }
}
