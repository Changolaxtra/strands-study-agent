import { tool } from '@strands-agents/sdk'
import { z } from 'zod'

import type { KnowledgeSource } from '../knowledge/index.js'

export function createReadFileTool(knowledgeSource: KnowledgeSource) {
  return tool({
    name: 'read_file',
    description:
      'Read the full Markdown content of a single knowledge base file, given the fileId returned by ' +
      'select_topic. This is the only way to see study content — never answer from anything else.',
    inputSchema: z.object({
      fileId: z.string().describe('The id of the file to read, as returned by select_topic.'),
    }),
    callback: async (input) => {
      const content = await knowledgeSource.readFile(input.fileId)
      return { fileId: input.fileId, content }
    },
  })
}
