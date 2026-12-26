<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import EfMark from './EfMark.vue'
import { ref } from 'vue'

defineProps<{ label: string, placeholder: string, outline?: boolean }>()
const model = defineModel<string>({ required: true })
const input = ref<HTMLInputElement>()
function clear() {
  model.value = ''
  input.value?.focus()
}
</script>

<template>
  <div class="ef-search" :class="{ outline }">
    <Search aria-hidden="true" :size="16" />
    <input type="search" ref="input" v-model="model" :placeholder="placeholder" :aria-label="label" maxlength="120" />
    <button type="button" v-if="model" @click="clear" :aria-label="'清除' + label"><EfMark name="close" /></button>
  </div>
</template>

<style scoped>
.ef-search {
  position: relative; display: flex; align-items: center; min-width: 0; gap: 9px;
  padding: 0 0 0 11px; border-bottom: 2px solid var(--ef-line-strong);
  background: var(--ef-sunken); color: var(--ef-secondary); height: 38px;
  transition: border-color .2s;
}
.ef-search.outline { border: 1px solid var(--ef-line-strong); background: var(--ef-paper); }
.ef-search::before {
  content: ''; position: absolute; inset: auto 0 -2px; height: 2px; background: var(--ef-ink);
  transform: scaleX(0); transform-origin: left; transition: transform .2s; pointer-events: none;
}
.outline::before { bottom: -1px; }
.ef-search:focus-within::before { transform: scaleX(1); transition: transform .3s ease-out; }
.ef-search:focus-within { outline: 2px solid var(--ef-focus); outline-offset: 2px; }
.ef-search:hover { border-color: var(--ef-secondary); }
.ef-search > svg { flex: none; }
.ef-search input { flex: 1; background: none; font: inherit; font-size: 14px; line-height: 1.2; color: var(--ef-ink); outline: none; width: 100%; min-width: 0; height: 100%; }
.ef-search input::-webkit-search-cancel-button { appearance: none; }
.ef-search input::placeholder { color: var(--ef-secondary); opacity: 1; }
.ef-search button { display: grid; place-items: center; width: 34px; height: 100%; flex: none; }
.ef-search button:focus-visible { outline-offset: -3px; }
.ef-search button:hover { background: var(--ef-hover); }
@media (max-width: 700px) { .ef-search input { font-size: 16px; } }
</style>
