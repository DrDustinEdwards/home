import assert from "node:assert/strict";
import { test } from "node:test";
import { nextDue, parseRecord, today } from "../app/lib/records.ts";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

test("a monthly date keeps its day after a short month", () => {
  assert.equal(nextDue("2027-01-31", "monthly", 31), "2027-02-28");
  assert.equal(nextDue("2027-02-28", "monthly", 31), "2027-03-31");
  assert.equal(nextDue("2027-12-15", "monthly", 15), "2028-01-15");
});

test("a yearly leap day falls back and returns", () => {
  assert.equal(nextDue("2028-02-29", "yearly", 29), "2029-02-28");
  assert.equal(nextDue("2031-02-28", "yearly", 29), "2032-02-29");
});

test("today is the household's day, not UTC's", () => {
  assert.equal(today(new Date("2027-01-01T03:00:00Z")), "2026-12-31");
});

test("a record is refused for a script link, a false date or a repeat with no date", () => {
  const base = { section: "house", title: "Filter" };
  assert.ok("record" in parseRecord(form(base)));
  const bads: Record<string, string>[] = [
    { link: "javascript:alert(1)" },
    { due: "2027-02-30" },
    { repeats: "monthly" },
    { section: "nope" },
  ];
  for (const bad of bads)
    assert.ok("error" in parseRecord(form({ ...base, ...bad })), JSON.stringify(bad));
});
