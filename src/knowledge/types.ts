export interface KnowledgeTopic {
  /** Stable identifier for the topic, used when selecting it (e.g. "javascript-fundamentals"). */
  id: string
  /** Human-readable name derived from the folder name. */
  title: string
}

export interface KnowledgeFile {
  /** Path identifying the file within the knowledge source, used to read it (e.g. "javascript-fundamentals/closures.md"). */
  id: string
  /** Topic id the file belongs to. */
  topicId: string
  /** Human-readable name derived from the file name. */
  title: string
}

/**
 * Abstraction over where study content comes from. The agent must never reach outside
 * an implementation of this interface (e.g. no web search) to answer or quiz on content.
 */
export interface KnowledgeSource {
  listTopics(): Promise<KnowledgeTopic[]>
  listFiles(topicId: string): Promise<KnowledgeFile[]>
  readFile(fileId: string): Promise<string>
}
