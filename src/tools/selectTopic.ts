import { tool } from '@strands-agents/sdk'
import { z } from 'zod'

import type { KnowledgeSource } from '../knowledge/index.js'

export function createSelectTopicTool(knowledgeSource: KnowledgeSource) {
  return tool({
    name: 'select_topic',
    description:
      'List the topics (subfolders) available in the knowledge base, or select one to study. ' +
      'Call with no topicId to see what is available; call with a topicId to select it and ' +
      'get the list of files you can read with read_file.',
    inputSchema: z.object({
      topicId: z
        .string()
        .optional()
        .describe('The id of the topic to select, as returned by a previous call to this tool.'),
    }),
    callback: async (input) => {
      const topics = await knowledgeSource.listTopics()

      if (!input.topicId) {
        return { topics }
      }

      const topic = topics.find((candidate) => candidate.id === input.topicId)
      if (!topic) {
        throw new Error(
          `Unknown topic "${input.topicId}". Available topics: ${topics.map((t) => t.id).join(', ')}`,
        )
      }

      const files = await knowledgeSource.listFiles(topic.id)
      return { topic, files }
    },
  })
}
