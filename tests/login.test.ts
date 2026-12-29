import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

test("CLI accepts a CRLF paste without echoing or changing the password", () => {
  const mock = `
    globalThis.fetch = async (_, init) => {
      const fields = new URLSearchParams(init.body);
      const ok = fields.get("email") === "test@example.org" && fields.get("password") === "dummy!#&+%Z";
      return Response.json({error: ok ? "fixture matched" : "fixture mismatch"}, {status: 400});
    };
  `;
  const result = spawnSync(process.execPath, [
    "--import", "tsx", "--import", "data:text/javascript," + encodeURIComponent(mock),
    "packages/cli/src/main.ts", "login",
  ], { input: "test@example.org\r\ndummy!#&+%Z\r\n", encoding: "utf8", timeout: 10000 });
  assert.match(result.stderr, /fixture matched/);
  assert.doesNotMatch(result.stdout + result.stderr, /dummy/);
});
