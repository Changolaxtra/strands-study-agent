import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { MarkdownKnowledgeSource } from './MarkdownKnowledgeSource.js'

describe('MarkdownKnowledgeSource', () => {
  let root: string

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'kb-'))
    await mkdir(join(root, 'topic-one'), { recursive: true })
    await writeFile(join(root, 'topic-one', 'first.md'), '# First\n\ncontent')
    await mkdir(join(root, 'topic-two', 'nested'), { recursive: true })
    await writeFile(join(root, 'topic-two', 'nested', 'second.md'), '# Second\n\nmore content')
  })

  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('lists topics as top-level directories', async () => {
    const source = new MarkdownKnowledgeSource(root)
    const topics = await source.listTopics()
    expect(topics.map((t) => t.id).sort()).toEqual(['topic-one', 'topic-two'])
  })

  it('lists markdown files within a topic, including nested ones', async () => {
    const source = new MarkdownKnowledgeSource(root)
    const files = await source.listFiles('topic-two')
    expect(files).toHaveLength(1)
    expect(files[0]?.id).toBe('topic-two/nested/second.md')
  })

  it('reads a file by id', async () => {
    const source = new MarkdownKnowledgeSource(root)
    const content = await source.readFile('topic-one/first.md')
    expect(content).toContain('# First')
  })

  it('refuses to read paths outside the knowledge base root', async () => {
    const source = new MarkdownKnowledgeSource(root)
    await expect(source.readFile('../outside.md')).rejects.toThrow(/outside the knowledge base/)
  })
})
