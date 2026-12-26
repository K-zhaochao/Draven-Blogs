<script setup lang="ts">
// endfield-ui 的几何图标，许可见 /credits/endfield-ui.txt
const paths = {
  corner: 'M5 5l14 14M19 7v12H7',
  next: 'M9 4l8 8-8 8',
  arrow: 'M4 12h15M13 5l7 7-7 7',
  play: 'M7 4l12 8-12 8z',
  close: 'M5 5l14 14M5 19L19 5',
  menu: 'M2 5h20M2 12h20M2 19h20',
  target: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M12 9v6M9 12h6'
}
withDefaults(defineProps<{ name: keyof typeof paths, size?: number }>(), { size: 16 })
</script>

<template>
  <svg aria-hidden="true" :width="size" :height="size" viewBox="0 0 24 24"
       :stroke="name === 'play' ? 'none' : 'currentColor'" :fill="name === 'play' ? 'currentColor' : 'none'"
       stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">
    <path :d="paths[name]" />
  </svg>
</template>
