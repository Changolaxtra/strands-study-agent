import { createInterface } from 'node:readline/promises'

import { createStudyAgent } from './agent/index.js'
import { loadConfig } from './config.js'
import { MarkdownKnowledgeSource } from './knowledge/index.js'

async function main(): Promise<void> {
  const config = loadConfig()
  const knowledgeSource = new MarkdownKnowledgeSource(config.knowledgeBaseDir)
  const { agent } = createStudyAgent(config, knowledgeSource)

  const rl = createInterface({ input: process.stdin, output: process.stdout })
  console.log('Strands study agent ready. Ask a question, or type "exit" to quit.\n')

  try {
    for (;;) {
      const input = await rl.question('> ')
      if (input.trim().toLowerCase() === 'exit') {
        break
      }

      const result = await agent.invoke(input)
      console.log(`${result.toString()}\n`)
    }
  } finally {
    rl.close()
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
