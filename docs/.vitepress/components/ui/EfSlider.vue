<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ min: string | number, max: string | number }>()
const value = defineModel<number>({ required: true })
const progress = computed(() => {
  const distance = Number(props.max) - Number(props.min)
  return (distance ? (value.value - Number(props.min)) / distance * 100 : 0) + '%'
})
</script>

<template>
  <input class="ef-slider" type="range" v-model.number="value" :min="min" :max="max" :style="{ '--progress': progress }" />
</template>

<style scoped>
.ef-slider {
  --track: linear-gradient(to right, var(--ef-ink) 0 var(--progress), var(--ef-line-strong) var(--progress) 100%);
  min-width: 56px; height: 32px; flex: 1; margin: 0; appearance: none;
  background: var(--track) left center / 100% 4px no-repeat; cursor: pointer;
}
.ef-slider::-webkit-slider-thumb {
  appearance: none; width: 12px; height: 20px; border-radius: 0; background: var(--ef-ink);
  border: 0; box-shadow: 0 0 0 2px var(--ef-paper);
}
.ef-slider::-moz-range-thumb {
  width: 12px; height: 20px; border-radius: 0; background: var(--ef-ink);
  border: 0; box-shadow: 0 0 0 2px var(--ef-paper);
}
.ef-slider:active::-webkit-slider-thumb { background: var(--ef-action); border: 2px solid var(--ef-ink); }
.ef-slider:active::-moz-range-thumb { background: var(--ef-action); border: 2px solid var(--ef-ink); }
@media (forced-colors: active) {
  .ef-slider, .ef-slider::-webkit-slider-thumb { appearance: auto; }
}
</style>
