import assert from "node:assert/strict";
import { test } from "node:test";
import { publicResponse } from "../workers/public-paths.ts";

const ask = (path: string) =>
  publicResponse(new Request(`https://home.example${path}`), async () => new Response());

test("security.txt answers without a sign-in, and no other page is public", async () => {
  const txt = await ask("/.well-known/security.txt");
  assert.equal(txt?.status, 200);
  assert.match((await txt?.text()) ?? "", /^Contact: /);
  for (const path of ["/", "/records", "/.well-known/security.txt/x", "/healthz"])
    assert.equal(ask(path), null, path);
});
