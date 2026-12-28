import assert from "node:assert/strict";
import { test } from "node:test";
import { isFrontPage, isMemberPath, publicResponse } from "../workers/public-paths.ts";

const ask = (path: string) =>
  publicResponse(new Request(`https://home.example${path}`), async () => new Response());

test("security.txt answers without a sign-in, and no other page is public", async () => {
  const txt = await ask("/.well-known/security.txt");
  assert.equal(txt?.status, 200);
  assert.match((await txt?.text()) ?? "", /^Contact: /);
  for (const path of ["/", "/records", "/.well-known/security.txt/x", "/healthz"])
    assert.equal(ask(path), null, path);
});

test("the front page is read without a sign-in, and nothing posts to it", () => {
  const front = (path: string, method = "GET") =>
    isFrontPage(new Request(`https://home.example${path}`, { method }));
  assert.ok(front("/") && front("/", "HEAD"));
  for (const path of ["/my", "/my/records/x", "/new", "//"]) assert.ok(!front(path), path);
  assert.ok(!front("/", "POST"));
  const member = (path: string) => isMemberPath(new Request(`https://home.example${path}`));
  assert.ok(member("/my") && member("/my/records/x"));
  for (const path of ["/", "/myself", "/.git/HEAD"]) assert.ok(!member(path), path);
});
