<script setup lang="ts">
import { computed } from 'vue'
import EfMark from './EfMark.vue'

const props = defineProps<{ title: string, ascending: string, descending: string, newest?: boolean }>()
const model = defineModel<string>({ required: true })
const order = computed(() => model.value === props.ascending ? 'ascending' : model.value === props.descending ? 'descending' : undefined)
function next() {
  const first = props.newest ? props.descending : props.ascending
  const second = props.newest ? props.ascending : props.descending
  model.value = model.value === first ? second : model.value === second ? 'recommended' : first
}
</script>

<template>
  <th scope="col" :aria-sort="order" class="ef-sort">
    <button type="button" :aria-label="'按' + title + '排序'" @click="next">
      {{ title }}<EfMark name="play" :size="10" />
    </button>
  </th>
</template>

<style scoped>
.ef-sort button { width: 100%; min-height: 34px; display: flex; align-items: center; gap: 7px; white-space: nowrap; }
.ef-sort button:focus-visible { outline-offset: -2px; outline-color: currentColor; }
svg { transform: rotate(90deg); opacity: .48; flex: none; }
[aria-sort] svg, button:hover svg { opacity: 1; }
[aria-sort="ascending"] svg { transform: rotate(-90deg); }
</style>
