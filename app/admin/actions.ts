"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { deleteSession, requireAdmin } from "../lib/auth/session";
import { getDb, schema } from "../lib/db";
import { projectIconKeys } from "../lib/icons";
import { isDay, planPriorities, planStatuses, projectColorKeys, projectStatuses } from "../lib/planner";

// Every export below is a Server Action, so each one re-checks the session
// with requireAdmin(): actions can be called by direct POST, not only from the UI.

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function back(path: string, kind: "saved" | "error", message = "1"): never {
  redirect(`${path}?${kind}=${encodeURIComponent(message)}`);
}

function refreshSite() {
  revalidatePath("/", "layout");
}

const isSafeUrl = (value: string) =>
  value === "" || value.startsWith("/") || /^https?:\/\//i.test(value);

const url = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeUrl, "Links must start with https://, http:// or /");

const sortOrder = z.coerce.number().int().min(0).max(9999).catch(0);

function firstError(error: z.ZodError): string {
  const issue = error.issues[0];
  const field = issue?.path.join(".") || "form";
  return `${field}: ${issue?.message ?? "invalid value"}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// ---------------------------------------------------------------- auth

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- profile

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  headline: z.string().trim().max(200),
  about: z.string().trim().max(3000),
  email: z.union([z.literal(""), z.email().max(200)]),
  github: url,
  linkedin: url,
  telegram: url,
  facebook: url,
  instagram: url,
  cvUrl: url,
  photoUrl: url,
  themeMode: z.enum(["dark", "light"]),
  allowThemeSwitch: z.boolean(),
});

export async function saveProfile(formData: FormData) {
  await requireAdmin();

  const parsed = profileSchema.safeParse({
    name: text(formData, "name"),
    headline: text(formData, "headline"),
    about: text(formData, "about"),
    email: text(formData, "email").trim(),
    github: text(formData, "github"),
    linkedin: text(formData, "linkedin"),
    telegram: text(formData, "telegram"),
    facebook: text(formData, "facebook"),
    instagram: text(formData, "instagram"),
    cvUrl: text(formData, "cvUrl"),
    photoUrl: text(formData, "photoUrl"),
    themeMode: text(formData, "themeMode"),
    allowThemeSwitch: formData.get("allowThemeSwitch") === "on",
  });
  if (!parsed.success) back("/admin/profile", "error", firstError(parsed.error));

  const values = { ...parsed.data, updatedAt: new Date() };
  await getDb()
    .insert(schema.profile)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: schema.profile.id, set: values });

  refreshSite();
  back("/admin/profile", "saved");
}

// ---------------------------------------------------------------- projects

const imageLines = z
  .string()
  .max(3000)
  .refine(
    (value) =>
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .every(isSafeUrl),
    "Every image must be an https:// URL or a /path",
  );

const projectSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes")
    .max(80),
  summary: z.string().trim().max(300),
  description: z.string().trim().max(8000),
  tech: z.string().trim().max(300),
  role: z.string().trim().max(200),
  results: z.string().trim().max(3000),
  images: imageLines,
  repoUrl: url,
  liveUrl: url,
  icon: z.enum(projectIconKeys as [string, ...string[]]),
  sortOrder,
  published: z.boolean(),
});

function readProject(formData: FormData) {
  const title = text(formData, "title");
  return projectSchema.safeParse({
    title,
    slug: slugify(text(formData, "slug") || title),
    summary: text(formData, "summary"),
    description: text(formData, "description"),
    tech: text(formData, "tech"),
    role: text(formData, "role"),
    results: text(formData, "results"),
    images: text(formData, "images"),
    repoUrl: text(formData, "repoUrl"),
    liveUrl: text(formData, "liveUrl"),
    icon: text(formData, "icon"),
    sortOrder: text(formData, "sortOrder"),
    published: formData.get("published") === "on",
  });
}

export async function createProject(formData: FormData) {
  await requireAdmin();

  const parsed = readProject(formData);
  if (!parsed.success) back("/admin/projects/new", "error", firstError(parsed.error));

  const db = getDb();
  const [clash] = await db
    .select({ id: schema.projects.id })
    .from(schema.projects)
    .where(eq(schema.projects.slug, parsed.data.slug))
    .limit(1);
  if (clash) back("/admin/projects/new", "error", "That slug is already used");

  await db.insert(schema.projects).values(parsed.data);

  refreshSite();
  back("/admin/projects", "saved");
}

export async function updateProject(formData: FormData) {
  await requireAdmin();

  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/projects", "error", "Invalid project");

  const parsed = readProject(formData);
  if (!parsed.success) back(`/admin/projects/${id}`, "error", firstError(parsed.error));

  const db = getDb();
  const [clash] = await db
    .select({ id: schema.projects.id })
    .from(schema.projects)
    .where(
      and(
        eq(schema.projects.slug, parsed.data.slug),
        ne(schema.projects.id, id),
      ),
    )
    .limit(1);
  if (clash) back(`/admin/projects/${id}`, "error", "That slug is already used");

  await db
    .update(schema.projects)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(schema.projects.id, id));

  refreshSite();
  back("/admin/projects", "saved");
}

export async function deleteProject(formData: FormData) {
  await requireAdmin();

  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/projects", "error", "Invalid project");

  await getDb().delete(schema.projects).where(eq(schema.projects.id, id));

  refreshSite();
  back("/admin/projects", "saved");
}

// ---------------------------------------------------------------- experience

const experienceSchema = z.object({
  company: z.string().trim().min(1, "Company is required").max(150),
  role: z.string().trim().min(1, "Role is required").max(150),
  location: z.string().trim().max(150),
  startDate: z.string().trim().max(40),
  endDate: z.string().trim().max(40),
  bullets: z.string().trim().max(3000),
  sortOrder,
});

function readExperience(formData: FormData) {
  return experienceSchema.safeParse({
    company: text(formData, "company"),
    role: text(formData, "role"),
    location: text(formData, "location"),
    startDate: text(formData, "startDate"),
    endDate: text(formData, "endDate"),
    bullets: text(formData, "bullets"),
    sortOrder: text(formData, "sortOrder"),
  });
}

export async function createExperience(formData: FormData) {
  await requireAdmin();
  const parsed = readExperience(formData);
  if (!parsed.success) back("/admin/experience/new", "error", firstError(parsed.error));

  await getDb().insert(schema.experience).values(parsed.data);

  refreshSite();
  back("/admin/experience", "saved");
}

export async function updateExperience(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/experience", "error", "Invalid entry");

  const parsed = readExperience(formData);
  if (!parsed.success) back(`/admin/experience/${id}`, "error", firstError(parsed.error));

  await getDb()
    .update(schema.experience)
    .set(parsed.data)
    .where(eq(schema.experience.id, id));

  refreshSite();
  back("/admin/experience", "saved");
}

export async function deleteExperience(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/experience", "error", "Invalid entry");

  await getDb().delete(schema.experience).where(eq(schema.experience.id, id));

  refreshSite();
  back("/admin/experience", "saved");
}

// ---------------------------------------------------------------- education

const educationSchema = z.object({
  school: z.string().trim().min(1, "School is required").max(150),
  degree: z.string().trim().max(150),
  startYear: z.string().trim().max(20),
  endYear: z.string().trim().max(20),
  notes: z.string().trim().max(1000),
  sortOrder,
});

function readEducation(formData: FormData) {
  return educationSchema.safeParse({
    school: text(formData, "school"),
    degree: text(formData, "degree"),
    startYear: text(formData, "startYear"),
    endYear: text(formData, "endYear"),
    notes: text(formData, "notes"),
    sortOrder: text(formData, "sortOrder"),
  });
}

export async function createEducation(formData: FormData) {
  await requireAdmin();
  const parsed = readEducation(formData);
  if (!parsed.success) back("/admin/education/new", "error", firstError(parsed.error));

  await getDb().insert(schema.education).values(parsed.data);

  refreshSite();
  back("/admin/education", "saved");
}

export async function updateEducation(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/education", "error", "Invalid entry");

  const parsed = readEducation(formData);
  if (!parsed.success) back(`/admin/education/${id}`, "error", firstError(parsed.error));

  await getDb()
    .update(schema.education)
    .set(parsed.data)
    .where(eq(schema.education.id, id));

  refreshSite();
  back("/admin/education", "saved");
}

export async function deleteEducation(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/education", "error", "Invalid entry");

  await getDb().delete(schema.education).where(eq(schema.education.id, id));

  refreshSite();
  back("/admin/education", "saved");
}

// ---------------------------------------------------------------- skills

const skillSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(80),
  items: z.string().trim().max(400),
  sortOrder,
});

function readSkill(formData: FormData) {
  return skillSchema.safeParse({
    label: text(formData, "label"),
    items: text(formData, "items"),
    sortOrder: text(formData, "sortOrder"),
  });
}

export async function createSkill(formData: FormData) {
  await requireAdmin();
  const parsed = readSkill(formData);
  if (!parsed.success) back("/admin/skills/new", "error", firstError(parsed.error));

  await getDb().insert(schema.skills).values(parsed.data);

  refreshSite();
  back("/admin/skills", "saved");
}

export async function updateSkill(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/skills", "error", "Invalid skill");

  const parsed = readSkill(formData);
  if (!parsed.success) back(`/admin/skills/${id}`, "error", firstError(parsed.error));

  await getDb()
    .update(schema.skills)
    .set(parsed.data)
    .where(eq(schema.skills.id, id));

  refreshSite();
  back("/admin/skills", "saved");
}

export async function deleteSkill(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/skills", "error", "Invalid skill");

  await getDb().delete(schema.skills).where(eq(schema.skills.id, id));

  refreshSite();
  back("/admin/skills", "saved");
}

// ---------------------------------------------------------------- messages

export async function toggleMessageRead(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/messages", "error", "Invalid message");

  const read = text(formData, "read") === "true";
  await getDb()
    .update(schema.messages)
    .set({ read })
    .where(eq(schema.messages.id, id));

  revalidatePath("/admin", "layout");
  back("/admin/messages", "saved");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/messages", "error", "Invalid message");

  await getDb().delete(schema.messages).where(eq(schema.messages.id, id));

  revalidatePath("/admin", "layout");
  back("/admin/messages", "saved");
}

// ---------------------------------------------------------------- planner
// Admin-only, so nothing on the public site needs refreshing.

const planSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(200),
    notes: z.string().trim().max(5000),
    startDate: z.string().trim().refine(isDay, "Pick a valid date"),
    endDate: z
      .string()
      .trim()
      .refine((value) => value === "" || isDay(value), "Pick a valid end date"),
    status: z.enum(planStatuses),
    priority: z.enum(planPriorities),
    project: z.string().trim().max(100),
  })
  .refine((plan) => plan.endDate === "" || plan.endDate >= plan.startDate, {
    message: "must be on or after the start date",
    path: ["endDate"],
  });

function readPlan(formData: FormData) {
  const parsed = planSchema.safeParse({
    title: text(formData, "title"),
    notes: text(formData, "notes"),
    startDate: text(formData, "startDate"),
    endDate: text(formData, "endDate"),
    status: text(formData, "status"),
    priority: text(formData, "priority"),
    project: text(formData, "project"),
  });
  if (!parsed.success) return parsed;
  const { endDate, ...rest } = parsed.data;
  return {
    success: true as const,
    data: { ...rest, endDate: endDate && endDate !== rest.startDate ? endDate : null },
  };
}

function backToPlanner(day: string): never {
  redirect(`/admin/planner?month=${day.slice(0, 7)}&day=${day}&saved=1`);
}

export async function createPlan(formData: FormData) {
  await requireAdmin();
  const parsed = readPlan(formData);
  if (!parsed.success) {
    const day = text(formData, "startDate");
    redirect(
      `/admin/planner/new?error=${encodeURIComponent(firstError(parsed.error))}${isDay(day) ? `&date=${day}` : ""}`,
    );
  }

  await getDb().insert(schema.plans).values(parsed.data);
  backToPlanner(parsed.data.startDate);
}

export async function updatePlan(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/planner", "error", "Invalid task");

  const parsed = readPlan(formData);
  if (!parsed.success) back(`/admin/planner/${id}`, "error", firstError(parsed.error));

  await getDb().update(schema.plans).set(parsed.data).where(eq(schema.plans.id, id));
  backToPlanner(parsed.data.startDate);
}

export async function deletePlan(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) back("/admin/planner", "error", "Invalid task");

  const [plan] = await getDb()
    .delete(schema.plans)
    .where(eq(schema.plans.id, id))
    .returning({ startDate: schema.plans.startDate });
  if (!plan) back("/admin/planner", "error", "Task not found");
  backToPlanner(plan.startDate);
}

/** One-click status change from the calendar's side panel. */
export async function setPlanStatus(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  const status = z.enum(planStatuses).safeParse(text(formData, "status"));
  if (!Number.isInteger(id) || !status.success) back("/admin/planner", "error", "Invalid task");

  const [plan] = await getDb()
    .update(schema.plans)
    .set({ status: status.data })
    .where(eq(schema.plans.id, id))
    .returning({ startDate: schema.plans.startDate });
  if (!plan) back("/admin/planner", "error", "Task not found");

  const returnTo = text(formData, "return");
  if (/^\/admin\/planner\/projects\/\d+$/.test(returnTo)) redirect(`${returnTo}?saved=1`);
  const day = text(formData, "day");
  backToPlanner(isDay(day) ? day : plan.startDate);
}

// ------------------------------------------------------- planner projects

const workProjectSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    client: z.string().trim().max(100),
    description: z.string().trim().max(5000),
    status: z.enum(projectStatuses),
    color: z.enum(projectColorKeys as [string, ...string[]]),
    startDate: z.string().trim().refine((v) => v === "" || isDay(v), "Pick a valid date"),
    dueDate: z.string().trim().refine((v) => v === "" || isDay(v), "Pick a valid date"),
  })
  .refine((p) => !p.startDate || !p.dueDate || p.dueDate >= p.startDate, {
    message: "must be on or after the start date",
    path: ["dueDate"],
  });

function readWorkProject(formData: FormData) {
  const parsed = workProjectSchema.safeParse({
    name: text(formData, "name"),
    client: text(formData, "client"),
    description: text(formData, "description"),
    status: text(formData, "status"),
    color: text(formData, "color"),
    startDate: text(formData, "startDate"),
    dueDate: text(formData, "dueDate"),
  });
  if (!parsed.success) return parsed;
  return {
    success: true as const,
    data: { ...parsed.data, startDate: parsed.data.startDate || null, dueDate: parsed.data.dueDate || null },
  };
}

async function nameTaken(name: string, exceptId?: number) {
  const where = exceptId
    ? and(eq(schema.workProjects.name, name), ne(schema.workProjects.id, exceptId))
    : eq(schema.workProjects.name, name);
  const [row] = await getDb().select({ id: schema.workProjects.id }).from(schema.workProjects).where(where).limit(1);
  return Boolean(row);
}

export async function createWorkProject(formData: FormData) {
  await requireAdmin();
  const parsed = readWorkProject(formData);
  if (!parsed.success) {
    redirect(`/admin/planner/projects/new?error=${encodeURIComponent(firstError(parsed.error))}`);
  }
  if (await nameTaken(parsed.data.name)) {
    redirect(`/admin/planner/projects/new?error=${encodeURIComponent("name: a project with this name already exists")}`);
  }
  const [row] = await getDb().insert(schema.workProjects).values(parsed.data).returning({ id: schema.workProjects.id });
  redirect(`/admin/planner/projects/${row.id}?saved=1`);
}

export async function updateWorkProject(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) redirect(`/admin/planner?view=projects&error=${encodeURIComponent("Invalid project")}`);

  const parsed = readWorkProject(formData);
  if (!parsed.success) back(`/admin/planner/projects/${id}`, "error", firstError(parsed.error));
  if (await nameTaken(parsed.data.name, id)) {
    back(`/admin/planner/projects/${id}`, "error", "name: a project with this name already exists");
  }

  const db = getDb();
  const [old] = await db
    .select({ name: schema.workProjects.name })
    .from(schema.workProjects)
    .where(eq(schema.workProjects.id, id))
    .limit(1);
  if (!old) redirect(`/admin/planner?view=projects&error=${encodeURIComponent("Project not found")}`);

  await db.update(schema.workProjects).set(parsed.data).where(eq(schema.workProjects.id, id));
  // Keep the project's tasks linked after a rename.
  if (old.name !== parsed.data.name) {
    await db.update(schema.plans).set({ project: parsed.data.name }).where(eq(schema.plans.project, old.name));
  }
  back(`/admin/planner/projects/${id}`, "saved");
}

export async function deleteWorkProject(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (!Number.isInteger(id)) redirect(`/admin/planner?view=projects&error=${encodeURIComponent("Invalid project")}`);
  // Its tasks stay in the planner under the same project name.
  await getDb().delete(schema.workProjects).where(eq(schema.workProjects.id, id));
  redirect("/admin/planner?view=projects&saved=1");
}
