import { readFileSync } from 'node:fs'
import type { Friend } from '../.vitepress/shared/friend'
import { websiteLink } from '../.vitepress/shared/links'

export default {
  watch: ['./friends.json'],
  load([path]: string[]): Friend[] {
    const friends: Friend[] = JSON.parse(readFileSync(path, 'utf8'))
    return friends.map(friend => {
      const url = websiteLink(friend.url)
      if (!url) throw new Error(`友链「${friend.name}」的网址无效`)
      return { ...friend, url, rss: websiteLink(friend.rss) }
    })
  }
}
