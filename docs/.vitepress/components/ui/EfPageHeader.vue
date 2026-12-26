<script setup lang="ts">
defineProps<{ title?: string, latin: string, description?: string }>()
</script>

<template>
  <header class="ef-page-header">
    <div class="headline">
      <div class="bracket">
        <span aria-hidden="true">[</span>
        <slot><h1>{{ title }}</h1></slot>
        <span aria-hidden="true">]</span>
      </div>
      <div class="registration" aria-hidden="true"></div>
    </div>
    <span class="ghost" aria-hidden="true">//{{ latin }}</span>
    <div v-if="description || $slots.actions" class="subline">
      <p v-if="description">{{ description }}</p>
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.ef-page-header {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end;
  column-gap: 20px; margin-bottom: 24px; color: var(--ef-ink);
}
.headline { max-width: 480px; }
.bracket { display: flex; align-items: center; gap: 13px; font-size: clamp(29px, 3vw, 40px); }
.bracket h1, .bracket :slotted(h1) { margin: 0; font-size: inherit; line-height: 1.18; font-weight: 740; overflow-wrap: anywhere; }
.bracket > span { color: var(--ef-tertiary); font: 500 1em/.95 var(--ef-tech); }
.registration { height: 3px; margin-top: 12px; background: linear-gradient(to right, #ec008c 0 12%, #00aeef 12% 24%, #fff200 24% 36%, var(--ef-line) 36%); }
.ghost {
  --stroke: color-mix(in srgb, var(--ef-ink) 43%, transparent);
  font: 820 clamp(42px, 5.5vw, 82px)/.89 var(--ef-display);
  font-variation-settings: 'wdth' 125; text-transform: uppercase;
  background: repeating-linear-gradient(-45deg, var(--stroke) 0 1px, transparent 1px 4px);
  background-clip: text; color: transparent; user-select: none;
  letter-spacing: -.043em; text-align: end; padding-right: .04em;
}
.subline { grid-column: 1 / -1; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 14px; align-items: center; margin-top: 13px; }
.subline p { color: var(--ef-secondary); font-size: 14px; line-height: 1.6; }
@media (max-width: 720px) {
  .ef-page-header { margin-bottom: 17px; gap: 0 12px; }
  .bracket { gap: 8px; }
  .ghost { font-size: clamp(22px, 6.6vw, 40px); align-self: center; font-variation-settings: 'wdth' 105; }
  .registration { margin-top: 8px; }
  .subline { margin-top: 10px; }
}
@media (max-width: 390px) { .ghost { display: none; } .headline { grid-column: 1 / -1; } }
@media (forced-colors: active) { .ghost { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  .bracket { animation: ef-fade .2s both; }
  .bracket h1, .bracket :slotted(h1) { animation: ef-shift .3s .07s both; }
  .registration { animation: ef-wipe .3s .1s both; transform-origin: left; }
}
</style>
