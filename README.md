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

### Troubleshooting: tool calls fail with "Model use case details have not been submitted"

This agent always sends tool definitions to the model (it has no way to answer without
`select_topic`/`read_file`), and some Anthropic models on Bedrock gate tool use/function calling
behind a separate, account-level agreement — distinct from the basic model access that a plain
chat call already works under. Symptoms:

- A plain-text Bedrock call (no tools) succeeds.
- `npm run dev` (or any call from this agent) fails with a `ResourceNotFoundException` /
  `ModelError` saying *"Model use case details have not been submitted for this account."*

**Fix via console:** open the Bedrock console → **Model catalog** → select the Anthropic model →
follow the prompt to the Anthropic providers page and submit the use-case form (your/your
company's name, a website or profile URL, intended users, industry, and a short description of
your use case).

**Fix via CLI/API** (useful for scripting or when the console flow isn't available):

1. Get an offer token for the model:
   ```bash
   aws bedrock list-foundation-model-agreement-offers --model-id <model-id> --region <region>
   ```
2. Submit the one-time Anthropic use-case form. `intendedUsers` must be sent as a **string**
   (`"0"`/`"1"`/`"2"` for Internal/External/Both) — sending it as a number fails validation:
   ```bash
   cat <<'EOF' > use-case-form.json
   {
     "companyName": "<your name or company>",
     "companyWebsite": "<your site, or a GitHub/portfolio URL if an individual>",
     "intendedUsers": "0",
     "industryOption": "<industry, or \"Other\">",
     "otherIndustryOption": "<only if industryOption is \"Other\">",
     "useCases": "<short description of what you're building>"
   }
   EOF
   aws bedrock put-use-case-for-model-access \
     --form-data "$(base64 -i use-case-form.json | tr -d '\n')" \
     --region <region>
   ```
3. Accept the agreement using the offer token from step 1:
   ```bash
   aws bedrock create-foundation-model-agreement \
     --model-id <model-id> --offer-token <offer-token-from-step-1> --region <region>
   ```
4. Poll until it's ready:
   ```bash
   aws bedrock get-foundation-model-availability --model-id <model-id> --region <region>
   ```
   `agreementAvailability.status` goes `PENDING` → `AVAILABLE`, usually within a minute. The
   tool-use gate specifically can lag slightly behind even that — if a tool-enabled call still
   fails right after `AVAILABLE` shows up, retry it directly a few times over the next minute or
   two rather than trusting the availability status alone.

## Docker

A multi-stage `Dockerfile` builds the TypeScript sources and ships a slim runtime image:

```bash
docker build -t strands-study-agent .
```

Run it interactively (same CLI as `npm run dev`/`npm start`), passing AWS credentials and region
through the environment — never bake credentials into the image:

```bash
docker run -it --rm \
  --env-file .env \
  -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_SESSION_TOKEN \
  strands-study-agent
```

- `--env-file .env` supplies `AWS_REGION`/`BEDROCK_MODEL_ID` (copy `.env.example` first). The bare
  `-e NAME` form (no `=value`) forwards that variable's current value from your shell, which is the
  easiest way to pass temporary/SSO credentials without writing them to a file.
- On real infrastructure (ECS/Fargate, etc.), skip the credential env vars entirely and attach an
  IAM task role instead — the AWS SDK's default credential chain picks it up automatically.
- To use your own knowledge base instead of the sample content baked into the image, mount over it:
  `-v "$(pwd)/my-knowledge-base:/app/knowledge_base:ro"`.
- `-it` is required for the interactive prompt (stdin/TTY). Running without it will start the
  process but it won't be able to read input.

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
