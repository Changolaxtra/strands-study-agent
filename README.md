# strands-study-agent

A [Strands Agents](https://strandsagents.com) study/learning assistant, written in TypeScript. It
answers questions and generates study questions from a local Markdown knowledge base only — it
never performs web search or calls any external API for content.

## Prerequisites

- Node.js 22+
- AWS credentials in the environment (standard AWS SDK credential chain) with access to a Claude
  Sonnet model on Amazon Bedrock

## Setup

```bash
npm install
cp .env.example .env   # optional: override region/model/knowledge base path
```

## Usage

```bash
npm run dev     # run directly with tsx
npm run build   # compile to dist/
npm start       # run the compiled build
```

This starts an interactive prompt. Type a question, or `exit` to quit.

## Testing live against Bedrock

Running the agent for real (rather than just `npm run build`/`npm run lint`/`npm test`) means an
actual Bedrock call, so a few things need to be true first:

1. **Use AWS credentials that can call Bedrock.** Don't assume whatever identity is already active
   in your shell has this — check it's the right one and that it can invoke models, not just that
   `aws sts get-caller-identity` resolves:
   ```bash
   export AWS_PROFILE=your-profile   # or AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_SESSION_TOKEN
   aws sts get-caller-identity       # confirms it resolves to the account/identity you expect
   ```
   The identity needs `bedrock:InvokeModel` / `bedrock:Converse` permission. This is independent of
   step 2 below — a permitted identity with no model access enabled will still fail, and vice versa.

2. **Enable model access for a Claude Sonnet model.** In the target region's Bedrock console under
   **Model access**, request/enable it. This is a per-account, per-region opt-in, separate from IAM
   permissions.

3. **Confirm the exact model ID available to your account/region:**
   ```bash
   aws bedrock list-foundation-models --region us-east-1 \
     --query "modelSummaries[?contains(modelId,'claude-sonnet')].modelId" --output table
   ```
   The scaffold defaults to `global.anthropic.claude-sonnet-4-6` (a cross-region inference profile
   ID) via `BEDROCK_MODEL_ID` in `.env.example` — override it if your account exposes a different ID.

4. **Configure and run:**
   ```bash
   cp .env.example .env
   # edit .env: AWS_REGION, BEDROCK_MODEL_ID if different from the defaults
   npm run dev
   ```
   `.env` is loaded automatically via Node's `--env-file-if-exists` flag (wired into the `dev`/`start`
   scripts) — no extra setup needed beyond creating the file.

5. **Try it:**
   ```
   > What topics do you have?
   > Explain closures and quiz me on it.
   ```
   Watch for tool calls (`select_topic` → `read_file` → `create_question`) — the agent should only
   ever answer from content it just read out of `knowledge_base/`.

## Knowledge base

See [`knowledge_base/README.md`](./knowledge_base/README.md) — add Markdown files under
`knowledge_base/<topic>/` and the agent picks them up automatically.

## Project structure

```
src/
  agent/        # builds the Agent (Bedrock model + system prompt + tools)
  knowledge/     # KnowledgeSource abstraction + its Markdown-file implementation
  tools/         # the four agent tools: select_topic, read_file, create_question, rephrase_question
  config.ts      # environment-driven runtime config
  index.ts       # CLI entry point
```

## Development

```bash
npm run lint   # eslint
npm test       # vitest
```
