// What a record is, and the dates it moves through. Pure: the routes and the tests share it.
export const SECTIONS = [
  { id: "reminders", label: "Reminders" },
  { id: "house", label: "House" },
  { id: "vehicles", label: "Vehicles" },
  { id: "devices", label: "Devices and services" },
  { id: "emergency", label: "Emergency" },
  { id: "recipes", label: "Recipes" },
  { id: "keepsakes", label: "Keepsakes" },
] as const;

export const REPEATS = [
  { id: "never", label: "Does not repeat" },
  { id: "monthly", label: "Every month" },
  { id: "yearly", label: "Every year" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
export type Repeats = (typeof REPEATS)[number]["id"];

export interface RecordInput {
  section: SectionId;
  title: string;
  details: string;
  link: string;
  dueOn: string | null;
  repeats: Repeats;
}

export const findSection = (id: string | undefined) => SECTIONS.find((s) => s.id === id);

/** Today in the household's time zone, as YYYY-MM-DD. */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(now);

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** The next date of a repeating record: `anchorDay` of the next month or year, clamped to the month's length. */
export function nextDue(dueOn: string, repeats: "monthly" | "yearly", anchorDay: number): string {
  const [year, month] = dueOn.split("-").map(Number) as [number, number];
  const months = year * 12 + (month - 1) + (repeats === "monthly" ? 1 : 12);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(anchorDay, last))).toISOString().slice(0, 10);
}

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

const realDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  addDays(value, 0) === value;

const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

/** A submitted form as a record, or the one sentence that says what to fix. */
export function parseRecord(form: FormData): { record: RecordInput } | { error: string } {
  const section = findSection(field(form, "section"))?.id;
  const title = field(form, "title");
  const details = field(form, "details");
  const link = field(form, "link");
  const due = field(form, "due");
  const repeats = REPEATS.find((r) => r.id === field(form, "repeats"))?.id ?? "never";
  if (!section) return { error: "Pick a section." };
  if (!title || title.length > 200) return { error: "Give it a title of up to 200 characters." };
  if (details.length > 10_000) return { error: "Keep the details under 10,000 characters." };
  if (link && !(URL.canParse(link) && /^https?:$/.test(new URL(link).protocol)))
    return { error: "The link must start with https:// or http://." };
  if (due && !realDate(due)) return { error: "Enter the date as year, month, and day." };
  if (!due && repeats !== "never") return { error: "A repeating record needs a date." };
  return { record: { section, title, details, link, dueOn: due || null, repeats } };
}
