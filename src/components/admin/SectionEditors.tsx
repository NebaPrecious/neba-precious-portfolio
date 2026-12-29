"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ActionButton, ConfirmButton, SubmitButton, useFormAction } from "./ui";
import {
  deleteExperience,
  deleteService,
  moveExperience,
  moveService,
  saveExperience,
  saveService,
} from "@/server/actions/admin/sections";
import { SERVICE_ICONS, serviceIcon } from "@/lib/services";
import { enquiryTypes } from "@/lib/validation";

/* ---- Experience ---------------------------------------------------------------- */

export type ExperienceRow = {
  id: string;
  kind: "work" | "internship" | "freelance" | "education" | "volunteer";
  role: string;
  roleFr: string;
  organization: string;
  location: string;
  start: string;
  end: string;
  description: string;
  descriptionFr: string;
  url: string | null;
  visible: boolean;
};

const KINDS: { value: ExperienceRow["kind"]; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
  { value: "education", label: "Education" },
  { value: "volunteer", label: "Volunteer" },
];

const emptyExperience: Omit<ExperienceRow, "id"> = {
  kind: "work",
  role: "",
  roleFr: "",
  organization: "",
  location: "",
  start: "",
  end: "",
  description: "",
  descriptionFr: "",
  url: null,
  visible: true,
};

function ExperienceForm({ row }: { row?: ExperienceRow }) {
  const { state, pending, onSubmit } = useFormAction(saveExperience, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  // Clear the "add" form after a successful save.
  useEffect(() => {
    if (!row && state.status === "success") formRef.current?.reset();
  }, [state, row]);
  const v = row ?? { id: "", ...emptyExperience };
  const errors = state.status === "error" ? (state.fields ?? {}) : {};
  const err = (f: string) => (errors[f] ? <p className="field-error">{errors[f]}</p> : null);
  const p = row ? `exp-${row.id}` : "exp-new";

  return (
    <form ref={formRef} onSubmit={onSubmit} className="admin-form" noValidate>
      {row && <input type="hidden" name="id" value={row.id} />}
      {state.status !== "idle" && state.message && (
        <div className="form-alert" role={state.status === "error" ? "alert" : "status"} data-tone={state.status === "success" ? "success" : undefined}>
          {state.message}
        </div>
      )}
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${p}-role`}>Role</label>
          <input id={`${p}-role`} name="role" defaultValue={v.role} maxLength={120} required placeholder="Full-stack developer (intern)" />
          {err("role")}
        </div>
        <div className="field">
          <label htmlFor={`${p}-organization`}>Organisation</label>
          <input id={`${p}-organization`} name="organization" defaultValue={v.organization} maxLength={120} required />
          {err("organization")}
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${p}-kind`}>Type</label>
          <select id={`${p}-kind`} name="kind" defaultValue={v.kind}>
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${p}-location`}>Location (optional)</label>
          <input id={`${p}-location`} name="location" defaultValue={v.location} maxLength={120} placeholder="Douala, Remote…" />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${p}-start`}>From</label>
          <input id={`${p}-start`} name="start" defaultValue={v.start} maxLength={40} required placeholder="Jan 2024" />
          {err("start")}
        </div>
        <div className="field">
          <label htmlFor={`${p}-end`}>To</label>
          <input id={`${p}-end`} name="end" defaultValue={v.end} maxLength={40} placeholder="Leave empty if current" />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${p}-description`}>What you did (optional)</label>
        <textarea id={`${p}-description`} name="description" defaultValue={v.description} rows={3} maxLength={800} />
        {err("description")}
      </div>
      <div className="field">
        <label htmlFor={`${p}-url`}>Link (optional)</label>
        <input id={`${p}-url`} name="url" type="url" defaultValue={v.url ?? ""} placeholder="https://" />
        {err("url")}
      </div>
      <details className="fr-inline">
        <summary>
          <span className="fr-flag">FR</span> French version (optional)
        </summary>
        <div className="admin-form" style={{ marginTop: "var(--space-3)" }}>
          <div className="field">
            <label htmlFor={`${p}-roleFr`}>Role (French)</label>
            <input id={`${p}-roleFr`} name="roleFr" defaultValue={v.roleFr} maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor={`${p}-descriptionFr`}>What you did (French)</label>
            <textarea id={`${p}-descriptionFr`} name="descriptionFr" defaultValue={v.descriptionFr} rows={3} maxLength={800} />
          </div>
        </div>
      </details>
      <div className="section-form-foot">
        <label className="checkbox">
          <input type="checkbox" name="visible" defaultChecked={v.visible} /> Show on the site
        </label>
        <SubmitButton pending={pending} className="btn btn-accent btn-sm">
          {row ? "Save" : "Add to timeline"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function ExperienceEditor({ rows }: { rows: ExperienceRow[] }) {
  return (
    <div className="section-editor">
      <details className="panel section-add" open={rows.length === 0}>
        <summary>
          <Plus size={15} aria-hidden="true" /> Add an entry
        </summary>
        <div style={{ marginTop: "var(--space-4)" }}>
          <ExperienceForm />
        </div>
      </details>

      {rows.length === 0 ? (
        <div className="empty-state">
          <h3>No entries yet</h3>
          <p>The Experience section stays hidden on the site until you add one.</p>
        </div>
      ) : (
        rows.map((row, i) => (
          <details className="panel section-item" key={row.id}>
            <summary>
              <span className="section-item-title">
                {row.role} <span className="muted">· {row.organization}</span>
              </span>
              <span className="section-item-meta">
                {row.start} – {row.end || "Present"}
                {!row.visible && <span className="badge badge-muted">Hidden</span>}
              </span>
            </summary>
            <div className="section-item-tools">
              <ActionButton action={() => moveExperience(row.id, "up")} disabled={i === 0} label="Move up">
                <ArrowUp size={14} aria-hidden="true" />
              </ActionButton>
              <ActionButton action={() => moveExperience(row.id, "down")} disabled={i === rows.length - 1} label="Move down">
                <ArrowDown size={14} aria-hidden="true" />
              </ActionButton>
              <ConfirmButton
                action={() => deleteExperience(row.id)}
                title={`Delete “${row.role}”?`}
                description="It will be removed from the timeline. You can untick “Show on the site” instead to hide it."
                ariaLabel={`Delete ${row.role}`}
              >
                <Trash2 size={14} aria-hidden="true" />
              </ConfirmButton>
            </div>
            <ExperienceForm row={row} />
          </details>
        ))
      )}
    </div>
  );
}

/* ---- Services ------------------------------------------------------------------- */

export type ServiceRow = {
  id: string;
  icon: string;
  title: string;
  titleFr: string;
  description: string;
  descriptionFr: string;
  enquiryType: string;
  visible: boolean;
};

const emptyService: Omit<ServiceRow, "id"> = {
  icon: "code",
  title: "",
  titleFr: "",
  description: "",
  descriptionFr: "",
  enquiryType: "general",
  visible: true,
};

function ServiceForm({ row }: { row?: ServiceRow }) {
  const { state, pending, onSubmit } = useFormAction(saveService, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  // Clear the "add" form after a successful save.
  useEffect(() => {
    if (!row && state.status === "success") formRef.current?.reset();
  }, [state, row]);
  const v = row ?? { id: "", ...emptyService };
  const errors = state.status === "error" ? (state.fields ?? {}) : {};
  const err = (f: string) => (errors[f] ? <p className="field-error">{errors[f]}</p> : null);
  const p = row ? `svc-${row.id}` : "svc-new";

  return (
    <form ref={formRef} onSubmit={onSubmit} className="admin-form" noValidate>
      {row && <input type="hidden" name="id" value={row.id} />}
      {state.status !== "idle" && state.message && (
        <div className="form-alert" role={state.status === "error" ? "alert" : "status"} data-tone={state.status === "success" ? "success" : undefined}>
          {state.message}
        </div>
      )}
      <div className="form-row">
        <div className="field">
          <label htmlFor={`${p}-title`}>Title</label>
          <input id={`${p}-title`} name="title" defaultValue={v.title} maxLength={80} required placeholder="Web applications" />
          {err("title")}
        </div>
        <div className="field">
          <label htmlFor={`${p}-icon`}>Icon</label>
          <select id={`${p}-icon`} name="icon" defaultValue={v.icon}>
            {Object.entries(SERVICE_ICONS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${p}-description`}>Description</label>
        <textarea id={`${p}-description`} name="description" defaultValue={v.description} rows={3} maxLength={400} required />
        {err("description")}
      </div>
      <div className="field">
        <label htmlFor={`${p}-enquiryType`}>Contact form topic</label>
        <select id={`${p}-enquiryType`} name="enquiryType" defaultValue={v.enquiryType}>
          {enquiryTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <p className="field-hint">Clicking the card opens the contact form with this topic selected.</p>
      </div>
      <details className="fr-inline">
        <summary>
          <span className="fr-flag">FR</span> French version (optional)
        </summary>
        <div className="admin-form" style={{ marginTop: "var(--space-3)" }}>
          <div className="field">
            <label htmlFor={`${p}-titleFr`}>Title (French)</label>
            <input id={`${p}-titleFr`} name="titleFr" defaultValue={v.titleFr} maxLength={80} />
          </div>
          <div className="field">
            <label htmlFor={`${p}-descriptionFr`}>Description (French)</label>
            <textarea id={`${p}-descriptionFr`} name="descriptionFr" defaultValue={v.descriptionFr} rows={3} maxLength={400} />
          </div>
        </div>
      </details>
      <div className="section-form-foot">
        <label className="checkbox">
          <input type="checkbox" name="visible" defaultChecked={v.visible} /> Show on the site
        </label>
        <SubmitButton pending={pending} className="btn btn-accent btn-sm">
          {row ? "Save" : "Add service"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function ServicesEditor({ rows }: { rows: ServiceRow[] }) {
  return (
    <div className="section-editor">
      <details className="panel section-add" open={rows.length === 0}>
        <summary>
          <Plus size={15} aria-hidden="true" /> Add a service
        </summary>
        <div style={{ marginTop: "var(--space-4)" }}>
          <ServiceForm />
        </div>
      </details>

      {rows.map((row, i) => {
        const Icon = serviceIcon(row.icon);
        return (
          <details className="panel section-item" key={row.id}>
            <summary>
              <span className="section-item-title">
                <Icon size={16} aria-hidden="true" /> {row.title}
              </span>
              <span className="section-item-meta">
                {row.visible ? <span className="badge">Visible</span> : <span className="badge badge-muted">Hidden</span>}
                {!row.titleFr && <span className="badge badge-muted">No French</span>}
              </span>
            </summary>
            <div className="section-item-tools">
              <ActionButton action={() => moveService(row.id, "up")} disabled={i === 0} label="Move up">
                <ArrowUp size={14} aria-hidden="true" />
              </ActionButton>
              <ActionButton action={() => moveService(row.id, "down")} disabled={i === rows.length - 1} label="Move down">
                <ArrowDown size={14} aria-hidden="true" />
              </ActionButton>
              <ConfirmButton
                action={() => deleteService(row.id)}
                title={`Delete “${row.title}”?`}
                description="It will be removed from the site. You can untick “Show on the site” instead to hide it."
                ariaLabel={`Delete ${row.title}`}
              >
                <Trash2 size={14} aria-hidden="true" />
              </ConfirmButton>
            </div>
            <ServiceForm row={row} />
          </details>
        );
      })}
    </div>
  );
}
