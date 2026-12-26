<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ label: string, items: readonly { label: string, value: string }[] }>()
const value = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <fieldset class="ef-choice">
    <legend class="visually-hidden">{{ label }}</legend>
    <label v-for="item in items" :key="item.value">
      <input type="radio" :name="id" :value="item.value" v-model="value" />
      {{ item.label }}
    </label>
  </fieldset>
</template>

<style scoped>
.ef-choice { display: flex; gap: 6px 22px; align-items: center; flex-wrap: wrap; margin: 0; padding: 0; min-width: 0; border: 0; }
label { display: flex; align-items: center; padding-left: 3px; min-height: 34px; gap: 10px; cursor: pointer; font-size: 14px; }
input {
  appearance: none; display: block; flex: none; transform: rotate(45deg);
  width: 13px; height: 13px; border: 2px solid var(--ef-tertiary); cursor: pointer;
  transition: background .15s, border-color .15s;
}
label:hover input { border-color: var(--ef-ink); }
input:checked { background: var(--ef-ink); border-color: var(--ef-ink); }
label:has(input:checked) { font-weight: 650; }
@media (forced-colors: active) { input { appearance: auto; transform: none; } }
</style>
