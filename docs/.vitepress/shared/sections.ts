export const notes = [
  { name: 'Java', description: '从基础语法到集合、IO、多线程与网络编程' },
  { name: 'JavaWeb', description: 'Spring Boot、MyBatis、MySQL 与前端基础' },
  { name: 'Redis', description: '数据结构、缓存策略与分布式锁' },
  { name: '苍穹外卖', description: '用 Spring Boot 实现完整的点餐业务' },
  { name: 'Python', description: '基础语法、数据容器与可视化开发' },
]

export const thoughts = [
  { name: '技术总结', description: '整理技术细节，记录踩过的坑和解决办法。' },
  { name: '认知感悟', description: '停下来想一想技术、学习和成长。' },
  { name: '生活分享', description: '代码之外的日常、兴趣和偶尔的灵感。' },
]

export function displayTitle(title: string) {
  return title.trim().replace(/^\d+(?:\.\d+)*[.、\s]+/, '').replace(/[：:]$/, '').trim()
}
