"use client";

import { useSearchParams } from "next/navigation";
import { enquiryTypes } from "@/lib/validation";
import ContactForm from "./ContactForm";

/**
 * Reads `?type=` and `?subject=` (set by "Code available on request" and the
 * service cards) to pre-fill the form. Must render inside <Suspense>.
 */
export default function ContactFormFromQuery({ email }: { email: string }) {
  const params = useSearchParams();
  const type = params.get("type") ?? undefined;
  const subject = params.get("subject")?.slice(0, 160) ?? undefined;
  const validType = enquiryTypes.some((t) => t.value === type) ? type : undefined;
  return <ContactForm email={email} prefill={{ type: validType, subject }} />;
}
