"use server";

import { asc, eq, max } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { requireAdmin } from "@/server/auth/session";
import { TAGS } from "@/server/dal/public";
import { bool, str, zodFieldErrors, type FormState } from "@/server/admin-helpers";
import { SERVICE_ICON_KEYS } from "@/lib/services";
import { enquiryTypes, optionalUrl, type EnquiryTypeValue } from "@/lib/validation";

/* Experience timeline and services: small lists edited inline in the admin. */

const short = (max: number, label: string, min = 0) =>
  z
    .string()
    .trim()
    .min(min, { error: `${label} is required.` })
    .max(max, { error: `${label} must be under ${max} characters.` });

/* ---- Experience ------------------------------------------------------------ */

const experienceSchema = z.object({
  kind: z.enum(["work", "internship", "freelance", "education", "volunteer"]),
  role: short(120, "Role", 1),
  roleFr: short(120, "French role"),
  organization: short(120, "Organisation", 1),
  location: short(120, "Location"),
  start: short(40, "Start", 1),
  end: short(40, "End"),
  description: short(800, "Description"),
  descriptionFr: short(800, "French description"),
  url: optionalUrl,
});

export async function saveExperience(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");
  if (id && !z.uuid().safeParse(id).success) return { status: "error", message: "Invalid entry." };
  const parsed = experienceSchema.safeParse(
    Object.fromEntries(Object.keys(experienceSchema.shape).map((k) => [k, str(fd, k)])),
  );
  if (!parsed.success) {
    return { status: "error", message: "Please fix the highlighted fields.", fields: zodFieldErrors(parsed.error) };
  }
  const visible = bool(fd, "visible");
  const db = getDb();
  if (id) {
    await db.update(schema.experiences).set({ ...parsed.data, visible }).where(eq(schema.experiences.id, id));
  } else {
    const [{ value }] = await db.select({ value: max(schema.experiences.sortOrder) }).from(schema.experiences);
    await db.insert(schema.experiences).values({ ...parsed.data, visible, sortOrder: (value ?? -1) + 1 });
  }
  refresh();
  updateTag(TAGS.experience);
  return { status: "success", message: id ? "Saved." : "Added. It appears on the home and About pages." };
}

export async function deleteExperience(id: string) {
  await requireAdmin();
  await getDb().delete(schema.experiences).where(eq(schema.experiences.id, z.uuid().parse(id)));
  refresh();
  updateTag(TAGS.experience);
}

export async function moveExperience(id: string, direction: "up" | "down") {
  await requireAdmin();
  await reorder("experiences", z.uuid().parse(id), direction);
  refresh();
  updateTag(TAGS.experience);
}

/* ---- Services ----------------------------------------------------------------- */

const enquiryValues = enquiryTypes.map((t) => t.value) as [EnquiryTypeValue, ...EnquiryTypeValue[]];

const serviceSchema = z.object({
  icon: z.enum(SERVICE_ICON_KEYS),
  title: short(80, "Title", 1),
  titleFr: short(80, "French title"),
  description: short(400, "Description", 10),
  descriptionFr: short(400, "French description"),
  enquiryType: z.enum(enquiryValues),
});

export async function saveService(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = str(fd, "id");
  if (id && !z.uuid().safeParse(id).success) return { status: "error", message: "Invalid entry." };
  const parsed = serviceSchema.safeParse(Object.fromEntries(Object.keys(serviceSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) {
    return { status: "error", message: "Please fix the highlighted fields.", fields: zodFieldErrors(parsed.error) };
  }
  const visible = bool(fd, "visible");
  const db = getDb();
  if (id) {
    await db.update(schema.services).set({ ...parsed.data, visible }).where(eq(schema.services.id, id));
  } else {
    const [{ value }] = await db.select({ value: max(schema.services.sortOrder) }).from(schema.services);
    await db.insert(schema.services).values({ ...parsed.data, visible, sortOrder: (value ?? -1) + 1 });
  }
  refresh();
  updateTag(TAGS.services);
  return { status: "success", message: id ? "Saved." : "Added." };
}

export async function deleteService(id: string) {
  await requireAdmin();
  await getDb().delete(schema.services).where(eq(schema.services.id, z.uuid().parse(id)));
  refresh();
  updateTag(TAGS.services);
}

export async function moveService(id: string, direction: "up" | "down") {
  await requireAdmin();
  await reorder("services", z.uuid().parse(id), direction);
  refresh();
  updateTag(TAGS.services);
}

/* ---- Shared ------------------------------------------------------------------- */

async function reorder(table: "experiences" | "services", id: string, direction: "up" | "down") {
  const t = table === "experiences" ? schema.experiences : schema.services;
  await getDb().transaction(async (tx) => {
    const rows = await tx.select({ id: t.id }).from(t).orderBy(asc(t.sortOrder), asc(t.createdAt));
    const order = rows.map((r) => r.id);
    const i = order.indexOf(id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    for (const [index, rowId] of order.entries()) {
      await tx.update(t).set({ sortOrder: index }).where(eq(t.id, rowId));
    }
  });
}
