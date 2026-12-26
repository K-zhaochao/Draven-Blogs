import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

function fixture(t) {
  const base = fileURLToPath(new URL('..', import.meta.url))
  const root = mkdtempSync(join(base, '.sync-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'scripts'))
  for (const script of ['sync.mjs', 'markdown.mjs', 'optimize-images.mjs', 'sync-projects.mjs']) {
    copyFileSync(join(base, 'scripts', script), join(root, 'scripts', script))
  }
  const write = (path, data) => {
    const file = join(root, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, data)
  }
  return {
    root,
    write,
    read: path => readFileSync(join(root, path), 'utf8'),
    run: (script = 'sync', options = []) => execFileSync(process.execPath, [...options, 'scripts/' + script + '.mjs'], {
      encoding: 'utf8', cwd: root, stdio: 'pipe'
    })
  }
}

test('转换双链、同名笔记、带方括号的图片和手写目录，重复运行不改动文件', t => {
  const { root, write, read, run } = fixture(t)
  const handwritten = '# 我的手写目录\n\n保留这里的说明。'
  write('Draven_Note/index.md', handwritten)
  write('Draven_Note/Java 示例/目标.md', '# 本地目标')
  write('Draven_Note/其他/目标.md', '# 同名目标')
  write('Draven_Note/Java 示例/练 习.md', [
    '---', 'title: 实验课', '---', '', '# 练习', '', '[[目标|别名]]', '',
    '[[其他/目标]]', '', '`[[不转换]]`', '',
    '![[Draven_Note_Images/章节[一]/图 1.png|240]]', '', '![[图 1.png]]', '',
    '![手动描述](./img/图%201.png)', '段尾换行  ', '', '```java', 'List<String> list;  ', '```', ''
  ].join('\n'))
  write('Draven_Note/Draven_Note_Images/章节[一]/图 1.png', 'test image')
  write('Draven_Note/.obsidian/private.md', 'private')
  write('docs/notes/自定义.txt', '不要删除')
  run()

  const output = read('docs/notes/Java示例/练习.md')
  assert.match(output, /title: "实验课"/)
  assert.ok(output.includes('[别名](./目标.md)'))
  assert.ok(output.includes('[其他/目标](../其他/目标.md)'))
  assert.ok(output.includes('`[[不转换]]`'))
  assert.ok(output.includes('List<String> list;\n'))
  assert.ok(output.includes('段尾换行  \n'))
  assert.ok(read('Draven_Note/Java 示例/练 习.md').includes('List<String> list;  \n'))
  assert.equal(output.split('/Draven_Note_Images/章节[一]/图%201.png').length, 4)
  assert.ok(output.includes('![手动描述]('))
  assert.ok(read('Draven_Note/index.md').startsWith(handwritten))
  assert.ok(read('Draven_Note/index.md').includes('Java 示例/练 习.md'))
  assert.ok(read('docs/notes/index.md').includes('<NoteDirectory />'))
  assert.ok(read('docs/notes/Java示例/index.md').includes('[实验课](练习.md)'))
  assert.ok(!existsSync(join(root, 'docs/notes/.obsidian/private.md')))

  const image = join(root, 'docs/public/Draven_Note_Images/章节[一]/图 1.png')
  const times = () => [image, join(root, 'docs/notes/index.md')].map(file => statSync(file).mtimeMs)
  const first = times()
  run()
  assert.deepEqual(times(), first)
  rmSync(join(root, 'Draven_Note/Java 示例/练 习.md'))
  rmSync(join(root, 'Draven_Note/Draven_Note_Images/章节[一]/图 1.png'))
  run()
  assert.ok(!existsSync(image))
  assert.ok(!existsSync(join(root, 'docs/notes/Java示例/练习.md')))
  assert.equal(read('docs/notes/自定义.txt'), '不要删除')
})

test('同名输出或目录标记不完整时保留原文并提示修复', t => {
  const { write, read, run } = fixture(t)
  const incomplete = '作者文字\n<!-- @auto-index:start -->\n保留原文'
  write('Draven_Note/index.md', incomplete)
  write('Draven_Note/A B.md', '第一个')
  assert.throws(run, /目录标记不完整/)
  assert.equal(read('Draven_Note/index.md'), incomplete)
  write('Draven_Note/index.md', '# 手写目录\n')
  write('Draven_Note/AB.md', '第二个')
  assert.throws(run, /笔记重名/)
})

test('只为明显更小的图片输出预览，保留原图，并可复用及清理缓存', t => {
  const { root, write, read, run } = fixture(t)
  const src = '/Draven_Note_Images/测试.webp'
  const duplicate = '/Draven_Note_Images/副本/测试.webp'
  const image = readFileSync(new URL('../docs/public/sunset.webp', import.meta.url))
  write('Draven_Note' + src, image)
  write('Draven_Note' + duplicate, image)
  mkdirSync(join(root, 'docs/.vitepress'), { recursive: true })
  run()
  run('optimize-images')
  const manifest = JSON.parse(read('docs/.vitepress/note-images.json'))
  const entry = manifest[src]
  assert.deepEqual(manifest[duplicate], entry)
  assert.ok(entry.width > 1200 && entry.height > 0)
  assert.match(entry.preview, /^\/note-previews\/[\da-f]{24}\.webp$/)
  const preview = join(root, 'docs/public', entry.preview)
  const { mtimeMs, size } = statSync(preview)
  assert.ok(size < image.length * 0.9)
  assert.deepEqual(readFileSync(join(root, 'docs/public', src)), image)
  run('optimize-images')
  assert.equal(statSync(preview).mtimeMs, mtimeMs)
  writeFileSync(preview, '')
  rmSync(join(root, 'Draven_Note', src))
  run()
  run('optimize-images')
  assert.equal(statSync(preview).size, size)
  rmSync(join(root, 'Draven_Note', duplicate))
  run()
  run('optimize-images')
  assert.ok(!existsSync(preview))
})

test('项目同步只替换 README 区块，重复运行不增加空行，离线时保留上次资料', t => {
  const { write, read, run } = fixture(t)
  const page = 'docs/projects/example/index.md'
  const source = [
    '---', 'title: 示例', 'github: author/example', 'description: 手写说明', '---', '',
    '# 示例', '', '保留开头', '', '<!-- @sync-readme:start -->', '旧文档',
    '<!-- @sync-readme:end -->', '', '保留结尾', ''
  ].join('\n')
  write(page, source)
  write('github.mjs', `
    globalThis.fetch = async url => url.endsWith('/readme')
      ? new Response('# 仓库名\\n\\n[指南](guide.md)\\n')
      : Response.json({ stargazers_count: 7, language: 'Java', description: '仓库默认说明' })
  `)
  const sync = () => run('sync-projects', ['--import', './github.mjs'])
  sync()
  const content = read(page)
  assert.match(content, /stars: 7/)
  assert.ok(content.includes('description: 手写说明'))
  assert.ok(content.includes('保留开头') && content.includes('保留结尾'))
  assert.ok(content.includes('https://github.com/author/example/blob/HEAD/guide.md'))
  assert.ok(!content.includes('# 仓库名') && !content.includes('旧文档'))
  sync()
  assert.equal(read(page), content)
  write('github.mjs', 'globalThis.fetch = async () => { throw new Error("offline") }')
  sync()
  assert.equal(read(page), content)
})

test('多段 Obsidian 提示框保留标题、正文和内部代码，后续段落不被吞入', async t => {
  const { root, write, read, run } = fixture(t)
  write('Draven_Note/提示框.md', [
    '# 提示框', '', '> [!hint]+ 先看这里', '> 第一段', '>', '> 第二段', '>',
    '> ```java', '> List<T> items;', '> ```', '', '提示框之后的段落。', ''
  ].join('\n'))
  run()
  const source = read('docs/notes/提示框.md')
  const { createMarkdownRenderer, disposeMdItInstance } = await import('vitepress')
  t.after(() => disposeMdItInstance())
  const md = await createMarkdownRenderer(join(root, 'docs'))
  const html = md.render(source, { path: join(root, 'docs/notes/提示框.md'), relativePath: 'notes/提示框.md' })
  assert.match(html, /class="tip custom-block github-alert"/)
  assert.match(html, /先看这里<\/p>\s*<p>第一段<\/p>\s*<p>第二段<\/p>/)
  assert.ok(source.includes('> List<T> items;'))
  assert.match(html, /<\/div>\s*<p>提示框之后的段落。<\/p>/)
})
