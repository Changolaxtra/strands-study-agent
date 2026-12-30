import type { KnowledgeSource } from '../knowledge/index.js'
import { createCreateQuestionTool } from './createQuestion.js'
import { QuestionStore } from './questionStore.js'
import { createReadFileTool } from './readFile.js'
import { createRephraseQuestionTool } from './rephraseQuestion.js'
import { createSelectTopicTool } from './selectTopic.js'

export { QuestionStore } from './questionStore.js'
export type { QuestionRecord } from './questionStore.js'

/** Builds the four study tools, wired to a shared knowledge source and question store. */
export function createStudyTools(knowledgeSource: KnowledgeSource) {
  const questionStore = new QuestionStore()

  return {
    tools: [
      createSelectTopicTool(knowledgeSource),
      createReadFileTool(knowledgeSource),
      createCreateQuestionTool(questionStore),
      createRephraseQuestionTool(questionStore),
    ],
    questionStore,
  }
}
