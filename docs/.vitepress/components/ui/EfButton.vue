<script setup lang="ts">
import EfMark from './EfMark.vue'

withDefaults(defineProps<{
  href?: string
  variant?: 'action' | 'control' | 'light' | 'text' | 'back' | 'nav'
  size?: 'sm' | 'md'
}>(), { variant: 'control', size: 'md' })
</script>

<template>
  <component :is="href ? 'a' : 'button'" class="ef-button" :data-variant="variant" :data-size="size"
             :type="href ? undefined : 'button'" :href="href">
    <span v-if="$slots.icon || variant === 'nav' || variant === 'back'" class="ef-button-icon">
      <slot name="icon"><EfMark :name="variant === 'back' ? 'next' : 'play'" :size="13" /></slot>
    </span>
    <slot />
    <slot name="end"><EfMark v-if="variant === 'text'" class="corner" name="corner" :size="15" /></slot>
    <span v-if="variant === 'action'" aria-hidden="true" class="action-stroke" />
  </component>
</template>

<style scoped>
.ef-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  gap: 8px;
  min-height: 40px;
  padding: 0 20px;
  white-space: nowrap;
  font-size: 15px;
  line-height: 1.25;
  font-weight: 550;
  color: var(--ef-button-text);
  background: var(--ef-button);
  border-radius: 2px;
  transition: color .2s, background .2s;
}
.ef-button:hover { background: var(--ef-button-hover); }
.ef-button:active { background: var(--ef-button-pressed); }
.ef-button[data-size="sm"] { font-size: 14px; padding-inline: 14px; min-height: 32px; }
.ef-button-icon { display: inline-flex; align-items: center; gap: 10px; }
.ef-button-icon::after { content: ""; width: 1px; height: 14px; background: currentColor; opacity: .3; }
.ef-button[data-variant="action"] {
  padding-inline: 22px 42px;
  color: var(--ef-on-action);
  background: var(--ef-action);
  box-shadow: 0 0 8px #0002;
}
.ef-button[data-variant="action"][data-size="sm"] { padding-inline: 16px 30px; }
.ef-button[data-variant="action"]:active { background: var(--ef-action-pressed); }
.ef-button[data-variant="action"]:focus-visible { outline-color: var(--ef-on-action); outline-offset: -4px; }
.action-stroke { position: absolute; inset: 17.5% 17px 17.5% auto; width: 3px; background: currentColor; opacity: .12; transition: opacity .2s; }
.ef-button[data-size="sm"] .action-stroke { right: 12px; width: 2px; }
.ef-button:hover .action-stroke { opacity: .52; }
.ef-button[data-variant="nav"] { background: var(--ef-ink); color: var(--ef-paper); }
.ef-button[data-variant="nav"]:hover { background: var(--ef-action); color: var(--ef-on-action); }
.ef-button[data-variant="back"] { background: var(--ef-hatch), #383838; color: white; }
.ef-button[data-variant="back"] svg { transform: rotate(180deg); }
.ef-button[data-variant="light"] { color: #191919; background: var(--ef-dots), #f2f2f2; }
.ef-button[data-variant="light"]:hover { background-color: #fff; }
.ef-button[data-variant="text"] {
  color: inherit; background: none; border-bottom: 1px solid currentColor;
  border-radius: 0; padding: 4px 0; min-height: 0;
}
.ef-button[data-variant="text"] .ef-button-icon::after { display: none; }
.corner { transition: transform .3s; }
.ef-button:hover .corner { transform: translate(2px, 2px); }
@media (forced-colors: active) { .ef-button { border: 1px solid ButtonText; } }
</style>
