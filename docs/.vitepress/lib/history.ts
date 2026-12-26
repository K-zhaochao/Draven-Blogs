import { execFileSync } from 'node:child_process'

// 一次读出所有文章时间，避免为每一页和 sitemap 分别启动 Git。
function readHistory() {
  const dates = new Map<string, number>()
  try {
    const history = execFileSync('git', [
      'log', '--invert-grep', '--grep=^Notes-Format-Only: true$', '-z', '--format=@%ct', '--name-only', '--',
      'Draven_Note/*.md', 'docs/*.md', ':(exclude)docs/notes/**',
      ':(exclude)Draven_Note/Draven_Note_Images/**'
    ], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    let time = 0
    for (const part of history.split('\0')) {
      const path = part.trim()
      if (path.startsWith('@')) {
        time = Number(path.slice(1)) * 1000
      } else if (path && time) {
        // 与 sync.mjs 的输出路径一致，生成文件的提交时间不参与排序。
        const page = path.startsWith('Draven_Note/')
          ? path.replace(/^Draven_Note\//, 'notes/').replace(/\s+/g, '')
          : path.replace(/^docs\//, '')
        if (!dates.has(page)) dates.set(page, time)
      }
    }
  } catch {
    // 源码压缩包不包含 Git 历史，省略未知日期。
  }
  return dates
}

const dates = readHistory()

export function lastUpdate(path: string) {
  const page = path.replace(/^\//, '').replace(/(^|\/)$/, '$1index.md').replace(/\.html$/, '.md')
  return dates.get(page)
}

export function dateLabel(time?: number) {
  return time ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(time) : ''
}
