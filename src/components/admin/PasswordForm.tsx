"use client";

import { useEffect, useRef } from "react";
import { SubmitButton, useFormAction } from "./ui";
import { changePassword } from "@/server/actions/admin/account";

type Field = "current" | "next" | "confirm";

export default function PasswordForm({ minLength }: { minLength: number }) {
  const { state, pending, onSubmit } = useFormAction(changePassword, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);
  const errors: Partial<Record<Field, string>> = state.status === "error" ? (state.fields ?? {}) : {};
  const field = (name: Field, label: string, autoComplete: string, hint?: string) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="password"
        autoComplete={autoComplete}
        required
        minLength={name === "current" ? undefined : minLength}
        maxLength={512}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined}
      />
      {hint && (
        <p className="field-hint" id={`${name}-hint`}>
          {hint}
        </p>
      )}
      {errors[name] && (
        <p className="field-error" id={`${name}-error`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="panel admin-form"
      style={{ maxWidth: "34rem" }}
      noValidate
    >
      {state.status !== "idle" && state.message && (
        <div
          className="form-alert"
          role={state.status === "error" ? "alert" : "status"}
          data-tone={state.status === "success" ? "success" : undefined}
        >
          {state.message}
        </div>
      )}
      {field("current", "Current password", "current-password")}
      {field("next", "New password", "new-password", `At least ${minLength} characters. A short sentence is easy to remember and hard to guess.`)}
      {field("confirm", "Repeat the new password", "new-password")}
      <div className="form-footer" style={{ marginTop: 0 }}>
        <SubmitButton pending={pending} pendingLabel="Changing…">
          Change password
        </SubmitButton>
      </div>
    </form>
  );
}
