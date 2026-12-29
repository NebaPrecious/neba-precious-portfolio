"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { submitEnquiry, type ContactState } from "@/server/actions/contact";
import { enquiryTypes } from "@/lib/validation";

const initial: ContactState = { status: "idle" };

type Prefill = { type?: string; subject?: string };

/** Remounting with a new key resets the action state for "send another". */
export default function ContactForm({ email, prefill }: { email: string; prefill?: Prefill }) {
  const [round, setRound] = useState(0);
  return (
    <ContactFormInner
      key={round}
      email={email}
      prefill={round === 0 ? prefill : undefined}
      onReset={() => setRound((r) => r + 1)}
    />
  );
}

function ContactFormInner({ email, prefill, onReset }: { email: string; prefill?: Prefill; onReset: () => void }) {
  const { locale, dict } = useI18n();
  const t = dict.form;
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const startedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Time-to-fill spam check: stamped once on the client after mount.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div className="form-success" ref={successRef} tabIndex={-1} role="status">
        <span className="form-success-icon" aria-hidden="true">
          <Check size={22} />
        </span>
        <h2>{t.successTitle}</h2>
        <p>{t.successText}</p>
        <button
          type="button"
          className="btn btn-outline"
          onClick={onReset}
        >
          {t.sendAnother}
        </button>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fields ?? {} : {};
  const values: Partial<Record<"name" | "email" | "type" | "subject" | "message", string>> =
    state.status === "error" ? state.values ?? {} : prefill ?? {};

  const describe = (field: keyof typeof errors) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form
      className="form"
      noValidate
      action={(formData) => {
        formData.set("startedAt", String(startedAt.current));
        formData.set("locale", locale);
        action(formData);
      }}
    >
      {state.status === "error" && (
        <div className="form-alert" role="alert" ref={summaryRef} tabIndex={-1}>
          {state.message}
          {!state.fields && (
            <>
              {" "}
              <a href={`mailto:${email}`} className="link-arrow">
                {email}
              </a>
            </>
          )}
        </div>
      )}

      <div className="form-row">
        <div className="field">
          <label htmlFor="name">{t.name}</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            defaultValue={values.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describe("name")}
          />
          {errors.name && (
            <p className="field-error" id="name-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="email">{t.email}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            defaultValue={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describe("email")}
          />
          {errors.email && (
            <p className="field-error" id="email-error">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <fieldset className="field">
        <legend>{t.about}</legend>
        <div className="radio-chips" aria-describedby={describe("type")}>
          {enquiryTypes.map((type) => (
            <label key={type.value} className="radio-chip">
              <input
                type="radio"
                name="type"
                value={type.value}
                required
                defaultChecked={values.type === type.value}
              />
              <span>{t.types[type.value]}</span>
            </label>
          ))}
        </div>
        {errors.type && (
          <p className="field-error" id="type-error">
            {errors.type}
          </p>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="subject">{t.subject}</label>
        <input
          id="subject"
          name="subject"
          required
          maxLength={160}
          defaultValue={values.subject}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={describe("subject")}
        />
        {errors.subject && (
          <p className="field-error" id="subject-error">
            {errors.subject}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="message">{t.message}</label>
        <textarea
          id="message"
          name="message"
          rows={7}
          required
          minLength={20}
          maxLength={5000}
          defaultValue={values.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={["message-hint", describe("message")].filter(Boolean).join(" ")}
        />
        <p className="field-hint" id="message-hint">
          {t.messageHint}
        </p>
        {errors.message && (
          <p className="field-error" id="message-error">
            {errors.message}
          </p>
        )}
      </div>

      {/* Spam traps: hidden from people and assistive tech. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">{t.honeypot}</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-accent" disabled={pending} aria-disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle className="spin" size={16} aria-hidden="true" /> {t.sending}
            </>
          ) : (
            <>
              {t.send} <ArrowRight className="arrow-right" size={16} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="field-hint">{t.privacy}</p>
      </div>
    </form>
  );
}
