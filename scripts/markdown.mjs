import MarkdownIt from 'markdown-it'

const parser = new MarkdownIt({ html: true })

// Markdown 示例、源码里的泛型和链接必须按原文展示。只转换代码之外的正文。
export function transformProse(markdown, transform, formatBlock = lines => lines) {
  const lines = markdown.split('\n')
  const output = []
  let start = 0

  function prose(end) {
    if (start >= end) return
    const code = []
    const text = lines.slice(start, end).join('\n')
      .replace(/(`+)(?!`)([^\n]*?[^\n`])\1(?!`)/g, match => '\0' + (code.push(match) - 1) + '\0')
    output.push(transform(text).replace(/\0(\d+)\0/g, (_, index) => code[index]))
  }

  for (const token of parser.parse(markdown, {})) {
    if (token.type !== 'fence' && token.type !== 'code_block') continue
    const [from, to] = token.map
    prose(from)
    output.push(...formatBlock(lines.slice(from, to), token.info.trim()))
    start = to
  }
  prose(lines.length)
  return output.join('\n')
}

// README 中的相对地址属于原仓库，站内跳转和页内锚点保持原样。
export function resolveReadmeLinks(markdown, repo) {
  return transformProse(markdown, text => text.replace(
    /(!?\[[^\]\n]*\]\()([^\s)]+)(?=\s|\))/g,
    (match, prefix, target) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|[\/#?])/i.test(target)) return match
      const base = prefix.startsWith('!')
        ? `https://raw.githubusercontent.com/${repo}/HEAD/`
        : `https://github.com/${repo}/blob/HEAD/`
      return prefix + new URL(target, base).href
    }
  ))
}
