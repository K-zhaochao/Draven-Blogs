import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type MarkdownIt from 'markdown-it'

interface Figure {
  id: string
  image: string
  title: string
  text?: string
  code?: string
  table?: string[][]
  points?: string[]
  steps?: string[]
  lab?: string
}

const directory = fileURLToPath(new URL('../illustrations/', import.meta.url))
const originals = fileURLToPath(new URL('../../../Draven_Note/Draven_Note_Images/', import.meta.url))
const figures = new Map<string, Figure>()
const cache = new Map<string, { size: number, time: number, id: string }>()

for (const name of readdirSync(directory, { recursive: true, encoding: 'utf8' })) {
  if (!name.endsWith('.json')) continue
  const entries: Figure[] = JSON.parse(readFileSync(join(directory, name), 'utf8'))
  for (const entry of entries) {
    const fragments = [entry.text, ...(entry.points ?? []), ...(entry.steps ?? []), ...(entry.table?.flat() ?? [])]
    if (!entry.title || !entry.image || !/^[a-f0-9]{20}$/.test(entry.id) || figures.has(entry.id)
      || (entry.lab && !/^[a-z][a-z0-9-]*$/.test(entry.lab))
      || !(entry.text || entry.code || entry.points?.length || entry.steps?.length || entry.table?.length)
      || fragments.some(text => text && (text.match(/\x60/g)?.length ?? 0) % 2 !== 0)
      || (entry.table && entry.table.length < 2)
      || entry.table?.some(row => row.length !== entry.table![0].length)
      || (entry.steps && (entry.steps.length < 2 || entry.steps.some(s => !s.trim())))) {
      throw new Error(`插图资料不完整或编号重复：${name} / ${entry.image}`)
    }
    figures.set(entry.id, entry)
  }
}

// 同一张截图在多个目录里有副本。按实际内容匹配，替换图片后也不会串用旧讲解。
function lookup(filename: string) {
  if (!filename || filename.split(/[/\\]/).includes('..') || filename.includes('\0')) return
  const path = join(originals, filename)
  const stat = statSync(path, { throwIfNoEntry: false })
  if (!stat?.isFile()) return
  const cached = cache.get(filename)
  if (cached?.size === stat.size && cached.time === stat.mtimeMs) return cached
  const id = createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 20)
  const image = { id, size: stat.size, time: stat.mtimeMs }
  cache.set(filename, image)
  return image
}

function sizeLabel(size?: number) {
  if (!size) return ''
  return size < 1048576 ? `${Math.ceil(size / 1024)} KB` : `${(size / 1048576).toFixed(1)} MB`
}

function resolveFigure(md: MarkdownIt, src: string) {
  const filename = md.utils.lib.mdurl.decode(src.split(/[?#]/)[0]).replace(/^\/Draven_Note_Images\//, '')
  const image = lookup(filename)
  return { figure: image && figures.get(image.id), size: sizeLabel(image?.size) }
}

// 从实际笔记中收集入口，避免复制图片后目录指向已经不存在的旧路径。
export function listLabs(md: MarkdownIt, source: string) {
  if (!source.includes('/Draven_Note_Images/')) return []
  const results = []
  for (const token of md.parse(source, {})) {
    for (const child of token.children || []) {
      if (child.type !== 'image') continue
      const src = child.attrGet('src') || ''
      if (!src.startsWith('/Draven_Note_Images/')) continue
      const { figure } = resolveFigure(md, src)
      if (figure?.lab) results.push({ lab: figure.lab, title: figure.title, id: figure.id })
    }
  }
  return results
}

// 包名和版本号之间允许折行。这样 Cloudflare 也不会把安装命令当作邮箱改写，
// 复制命令时 <wbr> 不会产生空格或换行。
function wrapVersion(text: string) {
  return text.replace(/([\w.-])@(?=\d+\.\d+\.\d+\b)/g, '$1<wbr>@')
}

export function renderFigure(md: MarkdownIt, src: string, fallback: string, compact = false, anchors = new Set<string>()) {
  const { escapeHtml: escape } = md.utils
  // 讲解只接受纯文本和行内代码，禁止将截图中的 HTML 或 Vue 模板作为指令执行。
  const inline = (text: string) => escape(text).replace(/\x60([^\x60]+)\x60/g,
    (_, code: string) => '<code>' + wrapVersion(code) + '</code>')
  const { figure, size } = resolveFigure(md, src)
  const title = escape(figure?.title || fallback || '笔记插图')
  // 普通链接可以在禁用脚本时使用。初始 HTML 里没有原图、缩略图或预加载标签。
  const button = `<a class="note-illustration" href="${escape(src)}" target="_blank" rel="noopener noreferrer" data-caption="${title}" aria-label="原图${size ? ' ' + size : ''}，${title}">原图${size ? ` <small>${size}</small>` : ''}</a>`
  if (compact) return `<span v-pre>${button}</span>`
  const body: string[] = []
  if (figure?.text) body.push(`<p>${inline(figure.text)}</p>`)
  if (figure?.points) body.push(`<ul>${figure.points.map(p => `<li>${inline(p)}</li>`).join('')}</ul>`)
  if (figure?.code) body.push(`<pre class="figure-code" tabindex="0"><code>${wrapVersion(escape(figure.code))}</code></pre>`)
  if (figure?.table) {
    const [head, ...rows] = figure.table
    const header = head.map(s => `<th scope="col">${inline(s)}</th>`).join('')
    const cells = rows.map(row => `<tr>${row.map(s => `<td>${inline(s)}</td>`).join('')}</tr>`).join('')
    body.push(`<div class="figure-table" role="group" aria-label="${title}" tabindex="0"><table><thead><tr>${header}</tr></thead><tbody>${cells}</tbody></table></div>`)
  }
  const messages = figure?.lab === 'handshake' ? ['SYN', 'SYN + ACK', 'ACK']
    : figure?.lab === 'teardown' ? ['FIN', 'ACK', 'FIN', 'ACK'] : undefined
  if (figure?.steps) {
    const items = figure.steps.map((step, index) => {
      const split = step.indexOf('：')
      const text = split > 0 && split <= 16
        ? `<strong>${inline(step.slice(0, split))}</strong> ${inline(step.slice(split + 1))}` : inline(step)
      const reply = index === 1 || (index === 2 && figure.lab === 'teardown')
      const signal = messages ? `<div class="packet${reply ? ' reply' : ''}" aria-hidden="true"><span>客户端</span><i>${messages[index]}</i><span>服务器</span></div>` : ''
      return `<li>${signal}${text}</li>`
    }).join('')
    body.push(`<div class="figure-player" role="group" aria-label="${title}，分步演示">
      <div class="step-controls">
        <button type="button" data-step="play">播放步骤</button>
        <button type="button" data-step="prev" aria-label="上一步" disabled>‹</button>
        <span aria-live="polite">0 / ${figure.steps.length}</span>
        <button type="button" data-step="next" aria-label="下一步">›</button>
      </div><ol>${items}</ol></div>`)
  }
  if (figure?.lab && !messages) body.push(`<div data-lab="${escape(figure.lab)}"></div>`)
  const anchor = figure?.lab && !anchors.has(figure.lab) ? ` id="lab-${figure.lab}"` : ''
  if (figure?.lab) anchors.add(figure.lab)
  return `<figure v-pre class="note-figure"${anchor} data-figure="${figure?.id || ''}"><figcaption class="ef-band"><strong>${title}</strong>${button}</figcaption>${body.join('')}</figure>`
}
