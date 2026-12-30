import { randomUUID } from 'node:crypto'

export interface QuestionRecord {
  id: string
  topicId: string
  sourceFileId: string
  question: string
  answer?: string
  /** Set when this record is a rephrasing of another question. */
  rephrasedFromId?: string
}

/**
 * Tracks study questions generated during a session so a rephrasing can be traced back
 * to its original. In-memory only — scoped to a single agent run.
 */
export class QuestionStore {
  private readonly records = new Map<string, QuestionRecord>()

  add(input: { topicId: string; sourceFileId: string; question: string; answer?: string }): QuestionRecord {
    const record: QuestionRecord = { id: randomUUID(), ...input }
    this.records.set(record.id, record)
    return record
  }

  addRephrasing(originalId: string, rephrasedQuestion: string): QuestionRecord {
    const original = this.records.get(originalId)
    if (!original) {
      throw new Error(`No question found with id: ${originalId}`)
    }

    const record: QuestionRecord = {
      id: randomUUID(),
      topicId: original.topicId,
      sourceFileId: original.sourceFileId,
      question: rephrasedQuestion,
      answer: original.answer,
      rephrasedFromId: original.id,
    }
    this.records.set(record.id, record)
    return record
  }

  get(id: string): QuestionRecord | undefined {
    return this.records.get(id)
  }
}
