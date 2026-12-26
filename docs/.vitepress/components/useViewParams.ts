import { onMounted, watch, type Ref } from 'vue'
import { useEventListener } from '@vueuse/core'

type Field = {
  ref: Ref<string>
  /** 第一个有效值是默认值，地址栏可省略。未指定时按搜索文本处理。 */
  options?: string[]
}

/** 保留外部参数和锚点，返回列表、刷新、分享时恢复当前筛选。 */
export function useViewParams(fields: Record<string, Field>) {
  const entries = Object.entries(fields)
  let path = ''
  function read() {
    if (location.pathname !== path) return
    const params = new URLSearchParams(location.search)
    for (const [key, { ref, options }] of entries) {
      const value = params.get(key) || ''
      ref.value = options ? (options.includes(value) ? value : options[0]) : value.slice(0, 120)
    }
  }

  onMounted(() => {
    path = location.pathname
    read()
  })
  useEventListener('popstate', read)
  watch(entries.map(([, field]) => field.ref), () => {
    if (!path || location.pathname !== path) return
    const url = new URL(location.href)
    for (const [key, { ref, options }] of entries) {
      const value = ref.value.trim()
      if (value && value !== options?.[0]) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url)
  })
}
