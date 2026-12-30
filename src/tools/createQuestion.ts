import { tool } from '@strands-agents/sdk'
import { z } from 'zod'

import type { QuestionStore } from './questionStore.js'

export function createCreateQuestionTool(questionStore: QuestionStore) {
  return tool({
    name: 'create_question',
    description:
      'Register a study question you composed from knowledge base content you read with read_file. ' +
      'Pass the question (and its answer, if you have one) grounded only in that content. Returns a ' +
      'questionId you can later pass to rephrase_question.',
    inputSchema: z.object({
      topicId: z.string().describe('The topic the question belongs to.'),
      sourceFileId: z.string().describe('The fileId the question was derived from.'),
      question: z.string().describe('The question text.'),
      answer: z.string().optional().describe('The answer to the question, if known.'),
    }),
    callback: (input) => {
      const record = questionStore.add(input)
      return { questionId: record.id, question: record.question, answer: record.answer }
    },
  })
}
