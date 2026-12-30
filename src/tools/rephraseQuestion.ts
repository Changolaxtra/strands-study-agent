import { tool } from '@strands-agents/sdk'
import { z } from 'zod'

import type { QuestionStore } from './questionStore.js'

export function createRephraseQuestionTool(questionStore: QuestionStore) {
  return tool({
    name: 'rephrase_question',
    description:
      'Register a reformulation of a previously created question, using different wording while ' +
      'preserving its meaning. Pass the questionId returned by create_question.',
    inputSchema: z.object({
      questionId: z.string().describe('The id of the question to rephrase, from create_question.'),
      rephrasedQuestion: z.string().describe('The reworded question text.'),
    }),
    callback: (input) => {
      const record = questionStore.addRephrasing(input.questionId, input.rephrasedQuestion)
      return { questionId: record.id, rephrasedFromId: record.rephrasedFromId, question: record.question }
    },
  })
}
