<script setup lang="ts">
import { computed, useId, type Component } from 'vue'
const props = defineProps<{ label: string, items: readonly { label: string, value: string, icon: Component }[] }>()
const model = defineModel<string>({ required: true })
const id = useId()
const index = computed(() => props.items.findIndex(item => item.value === model.value))
</script>

<template>
  <div class="ef-segmented" role="radiogroup" :aria-label="label">
    <span class="indicator" aria-hidden="true" :style="{ transform: 'translateX(' + index * 100 + '%)' }" />
    <label v-for="item in items" :key="item.value" :title="item.label">
      <input v-model="model" type="radio" :name="id" :value="item.value" :aria-label="item.label" />
      <component :is="item.icon" :size="16" aria-hidden="true" />
    </label>
  </div>
</template>

<style scoped>
.ef-segmented { --segment: 36px; display: inline-flex; position: relative; background: var(--ef-sunken); padding: 3px; }
.indicator { position: absolute; top: 3px; bottom: 3px; left: 3px; width: var(--segment); background: var(--ef-ink); transition: transform .2s; }
label { display: grid; place-items: center; position: relative; width: var(--segment); height: 30px; cursor: pointer; color: var(--ef-secondary); transition: color .15s; }
label:hover { background: var(--ef-hover); }
label:has(input:checked) { color: var(--ef-paper); }
input { appearance: none; cursor: inherit; position: absolute; inset: 0; width: 100%; height: 100%; }
input:focus-visible { outline-offset: 1px; }
@media (forced-colors: active) {
  label:has(input:checked) { forced-color-adjust: none; background: Highlight; color: HighlightText; }
}
</style>
