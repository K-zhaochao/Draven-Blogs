<script setup lang="ts">
import EfMark from './EfMark.vue'
defineProps<{ label: string, value: number, unit: string, href?: string }>()
</script>

<template>
  <component :is="href ? 'a' : 'div'" :href="href" class="ef-stat">
    <span class="label"><span aria-hidden="true">// </span>{{ label }}<EfMark v-if="href" name="corner" :size="13" /></span>
    <span class="amount">{{ value }}</span><span class="unit">{{ unit }}</span>
  </component>
</template>

<style scoped>
.ef-stat { display: block; border-left: 4px solid currentColor; padding-left: 12px; min-width: 0; white-space: nowrap; }
.label { display: flex; align-items: center; gap: 5px; font: 500 13px/1.2 var(--ef-tech); margin-bottom: 5px; }
.label svg { transition: transform .2s; }
a:hover svg { transform: translate(2px,2px); }
a:hover .amount { box-shadow: inset 0 -.23em var(--ef-action); }
.amount { font: 650 36px/.9 var(--ef-tech); font-variant-numeric: tabular-nums; transition: box-shadow .2s; }
.unit { font-size: 13px; margin-left: 6px; }
@media (max-width: 639px) {
  .ef-stat { padding-left: 8px; border-left-width: 3px; }
  .amount { font-size: 27px; }
  .unit { font-size: 12px; margin-left: 3px; }
  .label { font-size: 12px; gap: 3px; }
  .label svg { display: none; }
}
</style>
