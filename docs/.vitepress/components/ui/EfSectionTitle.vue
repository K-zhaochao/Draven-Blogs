<script setup lang="ts">
import EfMark from './EfMark.vue'
withDefaults(defineProps<{
  latin?: string
  variant?: 'standard' | 'plain' | 'side'
  level?: 2 | 3
  anchor?: string
}>(), { variant: 'standard', level: 2 })
</script>

<template>
  <header class="ef-section" :data-variant="variant">
    <div class="name">
      <div v-if="variant === 'standard'" class="guide" aria-hidden="true">
        <span class="slider"><span><EfMark name="corner" :size="18" /></span></span>
        <span class="latin">{{ latin }}</span>
      </div>
      <component :is="'h' + level" :id="anchor"><slot /></component>
      <span v-if="variant === 'side'" class="latin" aria-hidden="true">{{ latin }}</span>
    </div>
    <div v-if="$slots.action" class="extra"><slot name="action" /></div>
  </header>
</template>

<style scoped>
.ef-section, .guide, .extra { display: flex; align-items: center; gap: 10px; }
.ef-section { justify-content: space-between; align-items: end; flex-wrap: wrap; }
.guide { gap: 7px; margin-bottom: 4px; }
.latin { font: 550 18px/1 var(--ef-latin); text-transform: uppercase; }
.slider { width: 74px; height: 23px; overflow: hidden; }
.slider > span { display: flex; justify-content: end; align-items: center; height: 100%; padding-right: 5px; background: #d9d9d9; color: #191919; }
.name h2, .name h3 { margin: 0; padding: 0; font-size: 25px; line-height: 1.24; font-weight: 750; border: none; }
[data-variant="plain"] { align-items: center; }
[data-variant="plain"] .name { padding-left: 10px; border-left: 4px solid; }
[data-variant="plain"] .name > * { font-size: 20px; line-height: 1.1; }
[data-variant="side"] .name { display: flex; align-items: center; gap: 12px; background: var(--ef-action); color: var(--ef-on-action); padding: 16px 9px; }
[data-variant="side"] h2 { font-size: 14px; line-height: 1.15; }
[data-variant="side"] .latin { font-size: 18px; }
@media (min-width: 761px) {
  [data-variant="side"] { writing-mode: vertical-rl; align-items: stretch; }
  [data-variant="side"] .name { flex-grow: 1; }
}
@media (max-width: 760px) {
  [data-variant="side"] .name { padding: 8px 12px; width: 100%; }
  .name h2 { font-size: 22px; }
  .slider { height: 20px; width: 60px; }
  .latin { font-size: 16px; }
}
@media (prefers-reduced-motion: no-preference) {
  .slider > span { animation: ef-slide .3s ease-out both; }
  .slider svg { animation: ef-turn .3s .1s ease-out both; }
  .guide .latin { animation: ef-fade .3s .2s ease-out both; }
  @keyframes ef-slide { from { transform: translateX(-100%); } }
  @keyframes ef-turn { from { transform: rotate(-45deg); } }
}
</style>
