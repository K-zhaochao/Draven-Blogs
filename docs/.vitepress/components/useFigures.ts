import { nextTick, onBeforeUnmount, onMounted, shallowRef, watch, type Ref } from 'vue'
import { useData } from 'vitepress'
import { useEventListener } from '@vueuse/core'

// 用一组事件监听管理整篇长笔记。翻页、切换演示或隐藏窗口时停止计时。
export function useFigures(article: Ref<HTMLElement | undefined>) {
  const { page } = useData()
  const labs = shallowRef<HTMLElement[]>([])
  let active: HTMLElement | undefined
  let timer: number | undefined

  function pause() {
    if (timer !== undefined) window.clearInterval(timer)
    if (active) active.querySelector('[data-step="play"]')!.textContent = '继续播放'
    timer = undefined
    active = undefined
  }

  function show(player: HTMLElement, index: number) {
    const steps = player.querySelectorAll<HTMLElement>('li')
    const last = steps.length - 1
    index = Math.max(0, Math.min(index, last))
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute('aria-current', 'step')
      else step.removeAttribute('aria-current')
    })
    player.querySelector<HTMLButtonElement>('[data-step="prev"]')!.disabled = index === 0
    player.querySelector<HTMLButtonElement>('[data-step="next"]')!.disabled = index === last
    player.querySelector('span')!.textContent = `${index + 1} / ${steps.length}`
    if (index === last) pause()
    player.querySelector('[data-step="play"]')!.textContent =
      index === last ? '重新播放' : player === active ? '暂停播放' : '继续播放'
  }

  function control(event: MouseEvent) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>('button[data-step]')
    const player = button?.closest<HTMLElement>('.figure-player')
    if (!player || !button) return
    const action = button.dataset.step
    const playing = active === player
    pause()
    if (playing && action === 'play') return
    const steps = [...player.querySelectorAll('li')]
    let index = steps.findIndex(step => step.hasAttribute('aria-current'))
    if (action === 'play') {
      active = player
      if (index === -1 || index === steps.length - 1) index = 0
      timer = window.setInterval(() => show(player, ++index), 2700)
    } else index += action === 'next' ? 1 : -1
    show(player, index)
  }

  async function setup() {
    pause()
    labs.value = []
    await nextTick()
    const root = article.value
    if (!root) return
    root.classList.add('figures-ready')
    labs.value = [...root.querySelectorAll<HTMLElement>('.note-figure [data-lab]')]
  }

  useEventListener(article, 'click', control)
  onMounted(() => {
    setup()
    document.addEventListener('visibilitychange', pause)
  })
  watch(() => page.value.relativePath, setup, { flush: 'post' })
  onBeforeUnmount(() => {
    pause()
    document.removeEventListener('visibilitychange', pause)
  })
  return labs
}
