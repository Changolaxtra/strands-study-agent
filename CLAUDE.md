# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

The project is scaffolded: `npm install` to set up, then `npm run dev` for an interactive CLI run via `tsx`, `npm run build` to compile to `dist/`, `npm start` to run the compiled build, `npm run lint` (eslint, flat config in `eslint.config.js`), and `npm test` (vitest; `npm run test:watch` for watch mode, or `npx vitest run path/to/file.test.ts` for a single file). AWS credentials come from the standard SDK credential chain — `cp .env.example .env` to override region/model/knowledge base path locally.

## Intended purpose and architecture

This is a **Strands Agents** project, written in **TypeScript**, implementing a study/learning assistant agent. The design below reflects the agreed scope for the initial build — use it as the spec when scaffolding the project.

### Knowledge source

- The agent's only source of truth is a set of Markdown files under a `knowledge_base/` directory.
- Files may be organized in subfolders by topic, and may cross-reference each other (e.g. links between related topics).
- The agent must **not** perform any external lookup (web search, APIs, etc.) — everything it answers from must come from these local MD files.
- The knowledge source should be implemented behind an abstraction (not hard-coded to the filesystem), since additional source types may be added later. Keep the MD-file-loading logic as one concrete implementation of that interface rather than baking filesystem assumptions into the agent/tool logic directly.

### Agent tools

The agent exposes the following tools:
- `select_topic` — lets the agent pick a topic/subfolder from the knowledge base to study or question from.
- `read_file` — reads a specific knowledge base file's content.
- `create_question` — generates a study question from knowledge base content.
- `rephrase_question` — reformulates an existing question using different wording while preserving its meaning.

### Infrastructure

- Model hosting: **AWS Bedrock**, using a **Claude Sonnet** model.
- AWS credentials are obtained from the environment (standard AWS SDK credential chain) — never hard-code or prompt for credentials in code.

<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan
<!-- SPECKIT END -->
