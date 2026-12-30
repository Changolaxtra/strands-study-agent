import { readdir, readFile, stat } from 'node:fs/promises'
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path'

import type { KnowledgeFile, KnowledgeSource, KnowledgeTopic } from './types.js'

function humanize(name: string): string {
  return name
    .replace(extname(name), '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

async function collectMarkdownFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const entryPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(entryPath)))
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.md') {
      files.push(entryPath)
    }
  }

  return files
}

/**
 * Loads study content from Markdown files on disk, organized as one subfolder per topic
 * under `rootDir`. This is the only concrete `KnowledgeSource` today; additional sources
 * (e.g. a remote content API) can implement the same interface without touching callers.
 */
export class MarkdownKnowledgeSource implements KnowledgeSource {
  private readonly rootDir: string

  constructor(rootDir: string) {
    this.rootDir = resolve(rootDir)
  }

  async listTopics(): Promise<KnowledgeTopic[]> {
    const entries = await readdir(this.rootDir, { withFileTypes: true })
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => ({ id: entry.name, title: humanize(entry.name) }))
      .sort((a, b) => a.title.localeCompare(b.title))
  }

  async listFiles(topicId: string): Promise<KnowledgeFile[]> {
    const topicDir = this.resolveWithinRoot(topicId)
    const absoluteFiles = await collectMarkdownFiles(topicDir)

    return absoluteFiles
      .map((absolutePath) => {
        const id = relative(this.rootDir, absolutePath).split(sep).join('/')
        return { id, topicId, title: humanize(absolutePath.split(sep).pop() ?? id) }
      })
      .sort((a, b) => a.title.localeCompare(b.title))
  }

  async readFile(fileId: string): Promise<string> {
    const absolutePath = this.resolveWithinRoot(fileId)
    const fileStat = await stat(absolutePath)
    if (!fileStat.isFile()) {
      throw new Error(`Knowledge base entry is not a file: ${fileId}`)
    }

    return readFile(absolutePath, 'utf8')
  }

  /** Resolves an id to an absolute path, rejecting anything that would escape the knowledge base root. */
  private resolveWithinRoot(id: string): string {
    const absolutePath = resolve(this.rootDir, id)
    const relativePath = relative(this.rootDir, absolutePath)
    if (relativePath.startsWith('..') || isAbsolute(relativePath)) {
      throw new Error(`Refusing to access path outside the knowledge base: ${id}`)
    }

    return absolutePath
  }
}
