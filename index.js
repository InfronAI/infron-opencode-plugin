import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = new URL("./skills/", import.meta.url);

// These packaged skills use only two single-line frontmatter fields.
async function loadSkill({ name }) {
  if (!/^infron-[a-z-]+$/.test(name)) throw new Error("Invalid skill name");
  const path = fileURLToPath(new URL(`${name}/SKILL.md`, directory));
  const source = (await readFile(path, "utf8")).replaceAll("\r\n", "\n");
  const match = /^---\nname: ([^\n]+)\ndescription: ([^\n]+)\n---\n/.exec(source);
  if (!match || match[1] !== name) throw new Error(`Invalid frontmatter in ${path}`);
  return { id: name, name, path, description: match[2], content: source.slice(match[0].length).trim() };
}

export default {
  id: "infron",

  // OpenCode 2 registers skills through the server's skill editor.
  async setup(ctx) {
    const catalog = JSON.parse(await readFile(new URL("index.json", directory), "utf8"));
    const skills = await Promise.all(catalog.skills.map(loadSkill));
    await ctx.skill.transform((editor) => {
      for (const skill of skills) {
        if (!editor.get(skill.id)) editor.add(skill);
      }
    });
  },

  // OpenCode 1 discovers skills in the configured directories.
  async server() {
    return {
      async config(config) {
        const path = fileURLToPath(new URL("./skills", import.meta.url));
        config.skills ??= {};
        config.skills.paths ??= [];
        if (!config.skills.paths.includes(path)) config.skills.paths.push(path);
      },
    };
  },
};
