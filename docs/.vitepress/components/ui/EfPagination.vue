<script setup lang="ts">
import EfMark from './EfMark.vue'
defineProps<{ pages: number, label: string }>()
const page = defineModel<number>({ required: true })
function twoDigits(value: number) { return String(value).padStart(2, '0') }
</script>

<template>
  <nav v-if="pages > 1" class="ef-pagination" :aria-label="label">
    <button type="button" aria-label="上一页" :aria-disabled="page === 1" @click="page > 1 && page--">
      <EfMark name="next" :size="14" />
    </button>
    <span role="status" aria-atomic="true">
      <span class="visually-hidden">第 {{ page }} 页，共 {{ pages }} 页</span>
      <span aria-hidden="true">{{ twoDigits(page) }} / {{ twoDigits(pages) }}</span>
    </span>
    <button type="button" aria-label="下一页" :aria-disabled="page === pages" @click="page < pages && page++">
      <EfMark name="next" :size="14" />
    </button>
  </nav>
</template>

<style scoped>
.ef-pagination { display: inline-flex; align-items: center; background: var(--ef-muted); padding: 3px; }
.ef-pagination button { display: grid; place-items: center; width: 30px; height: 30px; background: var(--ef-paper); }
.ef-pagination button:first-child svg { transform: rotate(180deg); }
.ef-pagination button[aria-disabled="true"] { color: var(--ef-tertiary); cursor: default; background: transparent; }
.ef-pagination button:not([aria-disabled="true"]):hover { background: var(--ef-action); color: var(--ef-on-action); }
.ef-pagination [role="status"] { min-width: 78px; text-align: center; font: 500 14px var(--ef-tech); font-variant-numeric: tabular-nums; }
</style>
