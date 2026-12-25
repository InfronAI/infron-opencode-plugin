import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import plugin from "../index.js";

test("OpenCode 1 preserves other sources and registers the local directory once", async () => {
  const hooks = await plugin.server();
  const path = fileURLToPath(new URL("../skills", import.meta.url));
  const config = { skills: { paths: ["existing"], urls: ["https://example.org"] } };
  await hooks.config(config);
  await hooks.config(config);
  assert.deepEqual(config.skills, { paths: ["existing", path], urls: ["https://example.org"] });
  const blank = {};
  await hooks.config(blank);
  assert.deepEqual(blank.skills.paths, [path]);
});

test("OpenCode 2 registers four readable skills, keeping existing overrides", async () => {
  const entries = new Map();
  const ctx = {
    skill: {
      async transform(edit) {
        edit({
          get: (id) => entries.get(id),
          add: (skill) => {
            assert.equal(entries.has(skill.id), false);
            entries.set(skill.id, skill);
          },
        });
      },
    },
  };
  await plugin.setup(ctx);
  assert.deepEqual([...entries.keys()].sort(), [
    "infron-llm", "infron-media", "infron-onboard", "infron-search",
  ]);
  for (const item of entries.values()) {
    assert.ok(existsSync(item.path));
    assert.equal(item.id, item.name);
    assert.ok(item.description);
    assert.ok(item.content.startsWith("# "));
  }
  const override = { id: "infron-media", content: "project override" };
  entries.set(override.id, override);
  await plugin.setup(ctx);
  assert.equal(entries.get(override.id), override);
});
