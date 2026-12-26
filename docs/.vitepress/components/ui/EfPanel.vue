<script setup lang="ts">
import { useId } from 'vue'
const props = defineProps<{ title: string, anchor?: string, level?: 2 | 3 }>()
const id = props.anchor || useId()
</script>

<template>
  <section class="ef-panel" :aria-labelledby="id">
    <header class="ef-band">
      <component :is="'h' + (level || 2)" :id="id">{{ title }}</component>
      <slot name="extra" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.ef-panel { min-width: 0; background: var(--ef-raised); border: 1px solid var(--ef-line); }
.ef-band { margin: -1px -1px 0; }
.ef-band > :is(h2, h3) { font-size: 15px; font-weight: 600; line-height: 1.25; }
.ef-band :slotted(a) { display: inline-flex; gap: 6px; align-items: center; min-height: 34px; }
.ef-band :slotted(a:hover) { text-decoration: underline; text-underline-offset: 3px; }
</style>
