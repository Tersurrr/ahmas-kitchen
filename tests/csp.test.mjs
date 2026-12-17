import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const SUPABASE_URL = "https://yhxpaadaaxohtagsbwha.supabase.co";

async function publicPolicy(supabaseUrl) {
  const configPath = require.resolve("../next.config.js");
  delete require.cache[configPath];
  const previous = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  else process.env.NEXT_PUBLIC_SUPABASE_URL = supabaseUrl;
  try {
    const config = require(configPath);
    const rules = await config.headers();
    const header = rules
      .flatMap((rule) => rule.headers)
      .find((entry) => entry.key === "Content-Security-Policy");
    assert.ok(header, "the public pages send a Content-Security-Policy header");
    return new Map(
      header.value.split(";").map((part) => {
        const [name, ...sources] = part.trim().split(/\s+/);
        return [name, sources];
      }),
    );
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previous;
    delete require.cache[configPath];
  }
}

// A keyword ('self'), a scheme (data:) or an origin (https://host). Anything
// else, such as two sources glued together, is dropped by browsers.
const VALID_SOURCE = /^(?:'(?:self|none|unsafe-inline|unsafe-eval)'|[a-z][a-z0-9+.-]*:|(?:https|wss):\/\/[a-z0-9.-]+)$/;

for (const [label, url] of [["with Supabase configured", SUPABASE_URL], ["without Supabase configured", undefined]]) {
  test(`every public CSP source is valid ${label}`, async () => {
    const policy = await publicPolicy(url);
    for (const [name, sources] of policy) {
      assert.ok(sources.length > 0, `${name} lists at least one source`);
      for (const source of sources) {
        assert.match(source, VALID_SOURCE, `${name} has an invalid source: ${source}`);
      }
    }
  });
}

test("the checkout can reach /api/orders and pages can load Supabase media", async () => {
  const policy = await publicPolicy(SUPABASE_URL);
  assert.ok(policy.get("connect-src").includes("'self'"), "connect-src allows the site's own API");
  assert.ok(policy.get("connect-src").includes(SUPABASE_URL));
  assert.ok(policy.get("connect-src").includes("wss://yhxpaadaaxohtagsbwha.supabase.co"));
  for (const name of ["img-src", "media-src"]) {
    assert.ok(policy.get(name).includes("blob:"), `${name} allows blob:`);
    assert.ok(policy.get(name).includes(SUPABASE_URL), `${name} allows Supabase storage`);
  }
});
