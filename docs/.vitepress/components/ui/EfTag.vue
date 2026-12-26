<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'outline' | 'inverse' | 'muted' | 'accent' | 'solid'
  numeric?: boolean
}>(), { variant: 'outline' })
</script>

<template>
  <span class="ef-tag" :data-variant="variant" :class="{ numeric }"><slot /></span>
</template>

<style scoped>
.ef-tag {
  display: inline-flex; align-items: center; white-space: nowrap; font: 500 12px/1.15 var(--vp-font-family-base);
  padding: 2px 7px; min-height: 21px; color: var(--ef-ink); gap: 4px;
}
.numeric { font-family: var(--ef-tech); font-weight: 650; font-variant-numeric: tabular-nums; }
[data-variant="outline"] { border: 1px solid var(--ef-line-strong); background: var(--ef-paper); }
[data-variant="muted"] { background: var(--ef-sunken); }
[data-variant="solid"] { background: var(--ef-button); color: var(--ef-button-text); }
[data-variant="accent"] { background: var(--ef-action); color: var(--ef-on-action); }
[data-variant="inverse"] { background: var(--ef-ink); color: var(--ef-paper); }
</style>
