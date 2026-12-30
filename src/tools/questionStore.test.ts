import { describe, expect, it } from 'vitest'

import { QuestionStore } from './questionStore.js'

describe('QuestionStore', () => {
  it('links a rephrasing back to its original question', () => {
    const store = new QuestionStore()
    const original = store.add({
      topicId: 'topic-one',
      sourceFileId: 'topic-one/first.md',
      question: 'What is a closure?',
    })

    const rephrased = store.addRephrasing(original.id, 'How would you describe a closure?')

    expect(rephrased.rephrasedFromId).toBe(original.id)
    expect(rephrased.topicId).toBe(original.topicId)
  })

  it('throws when rephrasing an unknown question id', () => {
    const store = new QuestionStore()
    expect(() => store.addRephrasing('missing', 'anything')).toThrow(/No question found/)
  })
})
