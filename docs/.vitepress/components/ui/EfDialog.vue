<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useId } from 'vue'
import EfMark from './EfMark.vue'

defineProps<{ title: string, label: string, closeLabel: string }>()
defineEmits<{ close: [] }>()
const id = useId()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="id" class="ef-dialog" @click.self="dialog?.close()" @close="$emit('close')">
    <div class="modal-container">
      <header>
        <h2 :id="id">{{ title }}</h2>
        <span aria-hidden="true" class="dots"><i></i><i></i><i></i></span>
        <button type="button" autofocus :aria-label="closeLabel" @click="dialog?.close()">
          <EfMark name="close" :size="24" />
        </button>
      </header>
      <div class="modal-body" tabindex="0" role="region" :aria-label="label"><slot /></div>
      <div v-if="$slots.actions" class="modal-actions"><slot name="actions" /></div>
    </div>
  </dialog>
</template>

<style scoped>
.ef-dialog {
  margin: auto; width: min(780px, 100% - 48px); max-width: none; max-height: none;
  padding: 0; border: 0; background: transparent; color: var(--ef-ink);
}
.ef-dialog::backdrop { background: rgb(0 0 0 / .64); }
.modal-container {
  display: flex; flex-direction: column; max-height: min(88dvh, 960px); overflow: hidden;
  color: var(--ef-ink); background: var(--ef-raised);
}
header { position: relative; flex: none; padding: 15px 58px 18px; color: white; background: var(--ef-hatch), #191919; text-align: center; }
h2 { font-size: 20px; line-height: 1.4; font-weight: 650; overflow-wrap: anywhere; }
.dots { display: flex; position: absolute; bottom: 9px; left: 50%; transform: translateX(-50%); gap: 5px; }
.dots i { width: 4px; height: 4px; background: #ffffff88; }
button { position: absolute; top: 50%; right: 9px; transform: translateY(-50%); display: grid; place-items: center; width: 42px; height: 42px; }
button:hover { background: #ffffff20; }
button:focus-visible { outline-color: white; outline-offset: -3px; }
button svg { transition: transform .25s; }
button:hover svg { transform: rotate(90deg); }
.modal-body {
  padding: 20px 26px 28px; overflow: auto; overscroll-behavior: contain; outline-offset: -4px;
  background: radial-gradient(circle, var(--ef-hover) .7px, transparent 1px) 0 0 / 5px 5px;
}
.modal-actions { display: flex; justify-content: end; flex-wrap: wrap; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--ef-line); }
@media (max-width: 640px) {
  .ef-dialog { width: calc(100% - 20px); }
  .modal-container { max-height: 92dvh; }
  header { padding-inline: 48px; }
  button { right: 3px; }
  h2 { font-size: 18px; }
  .modal-body { padding: 15px; }
  .modal-actions { gap: 8px; padding: 12px; justify-content: space-between; }
}
@media (prefers-reduced-motion: no-preference) {
  .ef-dialog[open] { animation: ef-open .22s ease-out; }
  @keyframes ef-open { from { transform: translateY(12px); opacity: 0; } }
}
</style>
