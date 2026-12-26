// 生成文章内嵌的预览图。原图和公开地址保持不变，放大时再下载原图。
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const docs = fileURLToPath(new URL('../docs/', import.meta.url))
const originals = join(docs, 'public/Draven_Note_Images')
const previews = join(docs, 'public/note-previews')
const manifest = {}
const used = new Set()
const conversions = new Map()
let originalBytes = 0
let previewBytes = 0

await mkdir(previews, { recursive: true })
const cached = new Set(await readdir(previews))
const files = (await readdir(originals, { recursive: true }))
  .filter(name => /\.(png|jpe?g|webp)$/i.test(name)).sort()

async function convert(image, key) {
  const target = join(previews, key)
  if (cached.has(key)) {
    const { size } = await stat(target)
    if (size > 0) return size
  }
  // 写完后再移入公开目录，避免中断的构建留下不完整的缓存。
  const temp = join(docs, '.vitepress', `preview-${process.pid}-${key}`)
  try {
    const { size } = await image.resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 90, effort: 3 }).toFile(temp)
    await rename(temp, target)
    return size
  } catch (error) {
    await unlink(temp).catch(() => {})
    throw error
  }
}

async function worker() {
  while (files.length) {
    const name = files.pop()
    const source = await readFile(join(originals, name))
    const image = sharp(source)
    const { width, height, pages, orientation } = await image.metadata()
    if (pages > 1 || orientation > 1) continue

    const entry = { width, height }
    manifest['/Draven_Note_Images/' + name.replaceAll('\\', '/')] = entry
    originalBytes += source.length
    // 参数变更时升级缓存版本。使用内容摘要，避免每次 CI 检出时重新转换所有截图。
    const key = createHash('sha256').update('v1').update(source).digest('hex').slice(0, 24) + '.webp'
    // 不同目录下同一张图共用一次转换，避免并发写入同一个文件。
    if (!conversions.has(key)) conversions.set(key, convert(image, key))
    const size = await conversions.get(key)
    if (size < source.length * 0.9) {
      entry.preview = '/note-previews/' + key
      used.add(key)
      previewBytes += size
    } else {
      previewBytes += source.length
    }
  }
}

await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker))
for (const file of await readdir(previews)) {
  if (/^[a-f0-9]{24}\.webp$/.test(file) && !used.has(file)) await unlink(join(previews, file))
}
await writeFile(join(docs, '.vitepress/note-images.json'), JSON.stringify(manifest))
const mb = bytes => (bytes / 1024 ** 2).toFixed(1)
console.log(`插图共 ${Object.keys(manifest).length} 张，正文用图 ${mb(originalBytes)} → ${mb(previewBytes)} MiB（保留原图供放大）`)
