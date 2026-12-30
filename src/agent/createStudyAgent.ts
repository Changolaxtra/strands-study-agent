import { Agent, BedrockModel } from '@strands-agents/sdk'

import type { AppConfig } from '../config.js'
import type { KnowledgeSource } from '../knowledge/index.js'
import { createStudyTools, type QuestionStore } from '../tools/index.js'

const SYSTEM_PROMPT = `You are a study assistant that helps the user learn from a local knowledge base.

Rules:
- Your only source of truth is the knowledge base, reached through select_topic and read_file.
- Never answer from general knowledge, and never search the web — if the knowledge base does not
  cover something, say so instead of guessing.
- Before answering a question or creating a study question, use select_topic to find relevant
  content and read_file to read it.
- Use create_question to register any study question you compose, and rephrase_question if the
  user asks for the same question worded differently.`

export interface StudyAgent {
  agent: Agent
  questionStore: QuestionStore
}

/** Wires the Bedrock-hosted Claude model, the knowledge-base-backed tools, and the agent together. */
export function createStudyAgent(config: AppConfig, knowledgeSource: KnowledgeSource): StudyAgent {
  const model = new BedrockModel({
    modelId: config.bedrockModelId,
    maxTokens: 4096,
    ...(config.awsRegion ? { region: config.awsRegion } : {}),
  })

  const { tools, questionStore } = createStudyTools(knowledgeSource)

  const agent = new Agent({
    model,
    systemPrompt: SYSTEM_PROMPT,
    tools,
  })

  return { agent, questionStore }
}
