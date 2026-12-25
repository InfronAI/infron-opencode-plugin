# Infron for OpenCode

Four skills for building applications with [Infron](https://infron.ai/). They help your coding agent choose an API, write integration code and diagnose failed requests. Installation needs no API key and leaves your agent's model provider unchanged.

## Install

Check `opencode --version` and choose one installation method. The plugin registers four local skills. It has no runtime dependencies and makes no requests at startup.

### OpenCode 2

With the [OpenCode 2 plugin manager](https://opencode.ai/docs/plugins/), install the GitHub package from a terminal.

```sh
opencode plugin add github:InfronAI/infron-opencode-plugin
opencode plugin list
```

Use `opencode plugin update github:InfronAI/infron-opencode-plugin` to update or `opencode plugin remove github:InfronAI/infron-opencode-plugin` to remove it.

### OpenCode 1

Clone the plugin into your project from its root.

```sh
git clone https://github.com/InfronAI/infron-opencode-plugin.git .opencode/vendor/infron
```

Add the entry to the `plugin` array of your project's `opencode.json` or `opencode.jsonc`. Preserve existing entries.

```json
{
  "plugin": ["./.opencode/vendor/infron/index.js"]
}
```

Run `opencode debug skill` from the project and look for the four `infron-` names. Update with `git -C .opencode/vendor/infron pull --ff-only`. To uninstall, remove this one config entry and restart OpenCode. You can then remove the unused checkout.

### Skills without a JavaScript plugin

OpenCode 2 can also load the [skill catalog](skills/index.json) directly. Add `https://raw.githubusercontent.com/InfronAI/infron-opencode-plugin/main/skills/` to the `skills` array in the config. To pin a revision, replace `main` with its commit SHA. See [OpenCode skill sources](https://opencode.ai/docs/skills/).

### Verify

Open a new session and ask the agent to load `infron-onboard` and identify which skill handles embeddings, without making a request. Expect `infron-llm`. Avoid duplicate manual copies in your project.

## Choose a skill

| Skill | Try asking |
| --- | --- |
| `infron-onboard` | Which Infron endpoint fits my model, and how should this service handle a 429? |
| `infron-llm` | Add Responses streaming and a test for a stream that ends early. |
| `infron-media` | Resume an Infron video job by task ID. Never submit the job twice. |
| `infron-search` | Extract these URLs with Tavily and report which pages failed. |

## Make a live request

Only live authenticated calls need an Infron key. Create one for the intended team in [API Keys](https://infron.ai/dashboard/apiKeys). Configure `INFRON_API_KEY` in your server environment or secret manager. Keep the value out of chat, client-side code, logs and Git.

Check the exact model and task suffix in [Models](https://infron.ai/models), then review pricing and [billing](https://infron.ai/dashboard/credits). Live requests can cost credits. A public model listing does not guarantee access for your key.

## Development

Run the offline checks with Python 3.10 or later from the repository root.

```sh
python3 -m unittest discover -s tests -v
```

Use the [Infron API guides](https://infron.ai/docs/overview/connect-an-agent-to-infron) and [documentation index](https://infronai.gitbook.io/docs/llms.txt) when updating examples. The tests check packaged files and request shapes offline. They do not verify live availability.

Run `npm test` with Node.js 20 or newer to exercise both plugin entry points using test doubles. No package installation is required. When updating skills, increment both the plugin version and the catalog versions to refresh cached documents.

The four skills come from [Infron for Codex 0.2.0](https://github.com/InfronAI/infron-codex-plugin/tree/afaac8106820d5cca10297ae17649d5b9ceb8dab/plugins/infron/skills). This package includes its own copies so installation works independently.

[MIT License](LICENSE)
