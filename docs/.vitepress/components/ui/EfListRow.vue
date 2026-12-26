<script setup lang="ts">
defineProps<{ href: string, selected?: boolean, compact?: boolean }>()
</script>

<template>
  <li class="ef-row" :class="{ compact }">
    <a :href="href" class="ef-row-link" :aria-current="selected ? 'page' : undefined">
      <span v-if="$slots.start" class="start"><slot name="start" /></span>
      <span class="entry">
        <slot />
        <small v-if="$slots.description"><slot name="description" /></small>
      </span>
      <span v-if="$slots.end" class="end"><slot name="end" /></span>
    </a>
    <slot name="action" />
  </li>
</template>

<style scoped>
.ef-row { display: flex; align-items: stretch; min-width: 0; border-bottom: 1px solid var(--ef-line); }
.ef-row:last-child { border-bottom: 0; }
.ef-row-link {
  display: flex; flex: 1; min-width: 0; align-items: center; gap: 12px; min-height: 48px; padding: 8px 14px;
  line-height: 1.4; font-size: 15px; position: relative; transition: background-color .2s;
}
.compact .ef-row-link { min-height: 40px; padding-block: 6px; font-size: 14px; }
.ef-row-link:hover { background: var(--ef-hover); }
.ef-row-link:active, .ef-row-link[aria-current] { background: var(--ef-muted); }
.ef-row-link:focus-visible { outline-offset: -3px; }
.ef-row-link[aria-current] { font-weight: 700; }
.ef-row-link[aria-current]::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 4px; background: var(--ef-action); }
.start, .end { display: inline-flex; align-items: center; flex: none; gap: 10px; }
.entry { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.entry small { display: block; font: 450 12px/1.45 var(--ef-tech); margin-top: 1px; color: var(--ef-secondary); }
.end { color: var(--ef-secondary); font: 500 13px/1.3 var(--ef-tech); font-variant-numeric: tabular-nums; }
.ef-row-link:hover .end { color: var(--ef-ink); }
@media (max-width: 600px) {
  .ef-row-link { gap: 9px; padding-inline: 9px; font-size: 14px; }
  .end { gap: 6px; font-size: 12px; }
}
</style>
