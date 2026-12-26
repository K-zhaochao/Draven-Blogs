<script setup lang="ts">
import EfMark from './EfMark.vue'
defineProps<{ title: string, description?: string }>()
</script>

<template>
  <div class="ef-empty">
    <EfMark name="target" :size="52" />
    <h2>{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.default" class="actions"><slot /></div>
  </div>
</template>

<style scoped>
.ef-empty { display: grid; justify-items: center; padding: 36px 16px; border: 1px dashed var(--ef-line-strong); text-align: center; }
.ef-empty svg { color: var(--ef-tertiary); stroke-width: .8; }
.ef-empty h2 { margin: 10px 0 0; border: 0; padding: 0; font-size: 17px; font-weight: 600; }
.ef-empty p { color: var(--ef-secondary); font-size: 14px; margin: 4px 0 0; }
.actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 20px; }
@media (prefers-reduced-motion: no-preference) { .ef-empty { animation: ef-fade .2s; } }
</style>
