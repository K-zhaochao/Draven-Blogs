<script setup lang="ts">
import { nextTick, onMounted, ref, useId, watch } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import EfMark from './EfMark.vue'

const props = withDefaults(defineProps<{
  items: readonly { label: string, value: string, count?: number }[]
  label: string
  variant?: 'wedge' | 'block'
}>(), { variant: 'wedge' })
const model = defineModel<string>({ required: true })
const uid = useId()
const strip = ref<HTMLElement>()
const bar = ref<HTMLElement>()
const switched = ref(false)
const overflowing = ref(false)
const moreLeft = ref(false)
const moreRight = ref(false)

function syncEdges() {
  const track = strip.value
  if (!track) return
  moreLeft.value = track.scrollLeft > 1
  moreRight.value = track.scrollLeft + track.clientWidth < track.scrollWidth - 1
}
function scrollTabs(direction: number) {
  const track = strip.value
  if (track) track.scrollBy({ left: direction * track.clientWidth * .75 })
}
async function measure() {
  if (!strip.value || !bar.value) return
  overflowing.value = strip.value.scrollWidth > bar.value.clientWidth + 1
  await nextTick()
  reveal()
  syncEdges()
}
useResizeObserver(bar, measure)

// 只滚动页签条，不把读者从当前阅读位置带走。
function reveal() {
  const track = strip.value
  const selected = track?.querySelector<HTMLElement>('[aria-selected="true"]')
  if (!track || !selected) return
  const rect = selected.getBoundingClientRect()
  const box = track.getBoundingClientRect()
  if (rect.right > box.right) track.scrollLeft += Math.ceil(rect.right - box.right)
  else if (rect.left < box.left) track.scrollLeft -= Math.ceil(box.left - rect.left)
}
function navigate(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const tabs = Array.from(strip.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]') || [])
  const i = tabs.indexOf(e.target as HTMLButtonElement)
  if (i < 0) return
  let next: number
  switch (e.key) {
    case 'ArrowLeft': next = (i - 1 + tabs.length) % tabs.length; break
    case 'ArrowRight': next = (i + 1) % tabs.length; break
    case 'Home': next = 0; break
    case 'End': next = tabs.length - 1; break
    default: return
  }
  e.preventDefault()
  tabs[next].focus({ preventScroll: true })
  tabs[next].click()
}
watch(model, () => {
  switched.value = true
  nextTick(reveal)
})
onMounted(() => { measure(); document.fonts?.ready.then(measure) })
</script>

<template>
  <div class="ef-tabs" :data-variant="variant">
    <div class="ef-tabbar" ref="bar">
      <div ref="strip" role="tablist" :aria-label="label" class="filters" @keydown="navigate" @scroll.passive="syncEdges">
        <button v-for="(item, index) in items" :key="item.value" :id="uid + '-tab-' + index"
                type="button" role="tab" :aria-selected="model === item.value"
                :aria-controls="uid + '-panel-' + index" :tabindex="model === item.value ? 0 : -1"
                @click="model = item.value">
          <span class="tab-name">{{ item.label }}<small v-if="item.count != null" aria-hidden="true">{{ item.count }}</small></span>
          <span v-if="variant === 'block'" class="tab-mark"><EfMark name="play" :size="11" /></span>
        </button>
      </div>
      <div v-if="overflowing" class="scroll-tabs">
        <button type="button" :disabled="!moreLeft" :aria-label="'向左滚动' + label" @click="scrollTabs(-1)">
          <EfMark name="next" :size="13" />
        </button>
        <button type="button" :disabled="!moreRight" :aria-label="'向右滚动' + label" @click="scrollTabs(1)">
          <EfMark name="next" :size="13" />
        </button>
      </div>
    </div>
    <div v-for="(item, index) in props.items" :id="uid + '-panel-' + index" :key="item.value"
         role="tabpanel" tabindex="0" :aria-labelledby="uid + '-tab-' + index"
         :hidden="model !== item.value" :class="{ switched }">
      <slot v-if="model === item.value" :value="item.value" />
    </div>
  </div>
</template>

<style scoped>
.ef-tabs { min-width: 0; }
.ef-tabbar { display: flex; align-items: end; justify-content: space-between; gap: 6px; border-bottom: 2px solid var(--ef-ink); }
.filters { display: flex; min-width: 0; overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain; }
.filters::-webkit-scrollbar { display: none; }
.scroll-tabs { display: flex; align-items: center; flex: none; background: var(--ef-sunken); }
.scroll-tabs button { display: grid; place-items: center; width: 30px; height: 38px; }
.scroll-tabs button:focus-visible { outline-offset: -3px; }
.scroll-tabs button:enabled:hover { background: var(--ef-muted); }
.scroll-tabs button:disabled { opacity: .36; }
.scroll-tabs button:first-child svg { transform: rotate(180deg); }
.filters button {
  display: inline-flex; justify-content: center; align-items: center; flex: none;
  position: relative; isolation: isolate; min-height: 38px; padding: 0 28px 0 19px;
  color: var(--ef-ink); font-size: 15px; font-weight: 550; line-height: 1.2; white-space: nowrap;
  transition: background-color .2s, color .2s;
}
.filters button:focus-visible { outline-offset: -4px; }
.filters button::before { content: ''; position: absolute; z-index: -1; transition: background .2s; }
.filters small { margin-left: 7px; font: 500 12px var(--ef-tech); color: var(--ef-secondary); }
[data-variant="wedge"] button::before { inset: 0; clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%); }
[data-variant="wedge"] button:hover::before { background: var(--ef-hover); }
[data-variant="wedge"] button[aria-selected="true"]::before { background: var(--ef-action); }
[data-variant="wedge"] button[aria-selected="true"] { color: var(--ef-on-action); font-weight: 650; outline-color: currentColor; }
[data-variant="wedge"] button[aria-selected="true"] small { color: inherit; }
[data-variant="block"] .ef-tabbar { border-bottom: 1px solid var(--ef-line); }
[data-variant="block"] button { padding-inline: 27px; }
[data-variant="block"] button::before { left: 0; width: 2px; height: 66%; background: var(--ef-line); }
[data-variant="block"] :is(button:first-child, button[aria-selected="true"], button[aria-selected="true"] + button)::before { display: none; }
[data-variant="block"] button:hover { background: var(--ef-hover); }
[data-variant="block"] button[aria-selected="true"] { background: var(--ef-muted); }
.tab-name { transition: transform .3s; }
[data-variant="block"] button[aria-selected="true"] .tab-name { transform: translateX(-10px); }
.tab-mark { display: grid; place-items: center; position: absolute; right: 6px; width: 20px; height: 20px; background: var(--ef-raised); opacity: 0; transition: opacity .3s; }
[aria-selected="true"] .tab-mark { opacity: 1; }
[role="tabpanel"]:focus-visible { outline-offset: 3px; }
[role="tabpanel"][hidden] { display: none; }
@media (max-width: 700px) {
  .filters button { padding-inline: 13px 22px; font-size: 14px; }
  .filters small { margin-left: 4px; font-size: 11px; }
  [data-variant="block"] button { padding-inline: 23px; }
  .tab-mark { width: 17px; height: 17px; }
}
@media (forced-colors: active) {
  [aria-selected="true"] .tab-name { text-decoration: underline; text-decoration-thickness: 2px; }
}
@media (prefers-reduced-motion: no-preference) { .switched:not([hidden]) { animation: ef-fade .2s ease-out; } }
</style>
