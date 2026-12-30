import { resolve } from 'node:path'

export interface AppConfig {
  knowledgeBaseDir: string
  bedrockModelId: string
  awsRegion: string | undefined
}

const DEFAULT_MODEL_ID = 'global.anthropic.claude-sonnet-4-6'

/** Reads runtime configuration from the environment. AWS credentials are left to the default SDK chain. */
export function loadConfig(): AppConfig {
  return {
    knowledgeBaseDir: resolve(process.env['KNOWLEDGE_BASE_DIR'] ?? 'knowledge_base'),
    bedrockModelId: process.env['BEDROCK_MODEL_ID'] ?? DEFAULT_MODEL_ID,
    awsRegion: process.env['AWS_REGION'] ?? process.env['AWS_DEFAULT_REGION'],
  }
}
