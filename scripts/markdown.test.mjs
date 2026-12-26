import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveReadmeLinks, transformProse } from './markdown.mjs'

test('保留行内、围栏和缩进代码里的泛型与双链', () => {
  const code = [
    '代码 `List<T>` 和 ``[[双链]]``',
    '',
    '```java',
    'List<String> list = new ArrayList<>();',
    '// [[双链]]',
    '```',
    '',
    '    [[双链]]',
    '',
    '> ~~~md',
    '> [[双链]]',
    '> ~~~',
  ].join('\n')
  const result = transformProse('[[正文]]\n' + code + '\n\n[[结尾]]\n',
    text => text.replaceAll('[[', '(').replaceAll(']]', ')').replaceAll('<', '&lt;'))
  assert.equal(result, '(正文)\n' + code + '\n\n(结尾)\n')
})

test('README 的图片与文件分别指向原始资源和仓库，保留协议、锚点和代码示例', () => {
  const input = [
    '[说明](./目录/指南.md#入门)', '![截图](assets/shot.png "预览")', '[站内](/notes/)',
    '[仓库](https://example.com/)', '[段落](#summary)', '[邮件](mailto:a@example.com)',
    '`[示例](usage.md)`', '', '~~~md', '[说明](./README.md)', '~~~', ''
  ]
  const result = resolveReadmeLinks(input.join('\n'), 'author/project')
  const file = new URL('目录/指南.md#入门', 'https://github.com/author/project/blob/HEAD/')
  assert.equal(result, [
    `[说明](${file.href})`, '![截图](https://raw.githubusercontent.com/author/project/HEAD/assets/shot.png "预览")',
    ...input.slice(2)
  ].join('\n'))
})
