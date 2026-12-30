// Date helpers for the admin planner. Days are "YYYY-MM-DD" strings and all
// maths runs in UTC, so a day never shifts with the server's time zone.

export const PLANNER_TIMEZONE = "Asia/Phnom_Penh";

export const planStatuses = ["todo", "doing", "done"] as const;
export type PlanStatus = (typeof planStatuses)[number];
export const statusLabels: Record<PlanStatus, string> = {
  todo: "To do",
  doing: "In progress",
  done: "Done",
};

export const planPriorities = ["low", "normal", "high"] as const;
export type PlanPriority = (typeof planPriorities)[number];
export const priorityLabels: Record<PlanPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
};

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const monthPattern = /^\d{4}-\d{2}$/;

function toDate(day: string) {
  return new Date(`${day}T00:00:00Z`);
}

function toDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** True for a real calendar day such as 2026-02-28 (not 2026-02-30). */
export function isDay(value: string) {
  return dayPattern.test(value) && toDay(toDate(value)) === value;
}

export function isMonth(value: string) {
  return monthPattern.test(value) && isDay(`${value}-01`);
}

/** Today in the planner's time zone. */
export function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: PLANNER_TIMEZONE }).format(new Date());
}

export function addDays(day: string, n: number) {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + n);
  return toDay(date);
}

export function addMonths(month: string, n: number) {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + n);
  return toDay(date).slice(0, 7);
}

export function monthLabel(month: string) {
  return toDate(`${month}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function dayLabel(day: string, style: "long" | "short" = "long") {
  return toDate(day).toLocaleDateString("en-GB", {
    weekday: style === "long" ? "long" : "short",
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC",
  });
}

/** The days shown in a month view: whole weeks from Monday to Sunday. */
export function monthGrid(month: string) {
  const first = `${month}-01`;
  const weekday = (toDate(first).getUTCDay() + 6) % 7; // Monday = 0
  const start = addDays(first, -weekday);
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const lastWeekday = (toDate(last).getUTCDay() + 6) % 7;
  const end = addDays(last, 6 - lastWeekday);

  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return { days, start, end };
}

/** Whether a task with this range falls on the given day. */
export function coversDay(plan: { startDate: string; endDate: string | null }, day: string) {
  return plan.startDate <= day && (plan.endDate ?? plan.startDate) >= day;
}

export function rangeLabel(plan: { startDate: string; endDate: string | null }) {
  if (!plan.endDate || plan.endDate === plan.startDate) return dayLabel(plan.startDate, "short");
  return `${dayLabel(plan.startDate, "short")} – ${dayLabel(plan.endDate, "short")}`;
}
