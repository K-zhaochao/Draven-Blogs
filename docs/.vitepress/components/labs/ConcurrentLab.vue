<script setup lang="ts">
import EfSlider from '../ui/EfSlider.vue'
import { computed, ref } from 'vue'
import { RotateCcw } from 'lucide-vue-next'

defineProps<{ kind: string }>()

// 每种操作代表一个线程。被阻塞的操作会在资源可用时继续。
const queue = ref<number[]>([])
const pending = ref<'put' | 'take'>()
const info = ref('队列容量为 3。队首在左，队尾在右。')
let sequence = 0
function put() {
  const id = ++sequence
  if (pending.value === 'take') {
    pending.value = undefined
    info.value = `已唤醒等待中的消费者，数据 ${id} 被直接取走。`
  } else if (queue.value.length === 3) {
    pending.value = 'put'
    info.value = `队列已满，等待空位放入 ${id}。`
  } else {
    queue.value.push(id)
    info.value = `数据 ${id} 已入队。`
  }
}
function take() {
  if (!queue.value.length) {
    pending.value = 'take'
    info.value = '队列为空，消费者等待下一次放入。'
    return
  }
  const id = queue.value.shift()
  if (pending.value === 'put') {
    pending.value = undefined
    queue.value.push(sequence)
    info.value = `取走 ${id}，唤醒生产者，数据 ${sequence} 已入队。`
  } else info.value = `消费者取走 ${id}。`
}

const tasks = ref(8)
const lanes = ['核心线程', '排队等待', '额外线程']
const value = ref(10)
const expected = ref(10)
const retry = ref(false)
const done = ref(false)
const outcome = computed(() => {
  if (done.value) return '比较成功，线程 1 已写入新值。'
  if (retry.value) return '比较失败，期望值与实际值不同。线程 1 需要重新读取。'
  return expected.value === value.value ? '期望值与实际值一致，可以尝试写入。' : '线程 2 已抢先写入，试着让线程 1 提交。'
})
function submit() {
  if (retry.value) {
    expected.value = value.value
    retry.value = false
  } else if (expected.value !== value.value) {
    retry.value = true
  } else {
    value.value++
    done.value = true
  }
}
</script>

<template>
  <div v-if="kind === 'queue'" class="figure-lab">
    <div class="slots" aria-label="队列内容">
      <span v-for="i in 3" :key="i" :class="{ filled: queue[i - 1] }">{{ queue[i - 1] || '空' }}</span>
    </div>
    <output aria-live="polite">{{ info }}</output>
    <div class="actions">
      <button type="button" :disabled="pending === 'put'" @click="put">放入 put</button>
      <button type="button" :disabled="pending === 'take'" @click="take">取出 take</button>
      <button type="button" @click="queue = []; sequence = 0; pending = undefined; info = '队列已清空。'"><RotateCcw :size="14" />重置</button>
    </div>
  </div>
  <div v-else-if="kind === 'pool'" class="figure-lab">
    <label>提交 {{ tasks }} 个任务<EfSlider v-model="tasks" min="0" max="10" aria-label="同时提交的任务数量" /></label>
    <div v-for="(name, group) in lanes" :key="name" class="lane">
      <b>{{ name }}</b>
      <div class="slots">
        <span v-for="i in 3" :key="i" :class="{ filled: tasks >= group * 3 + i }">
          {{ tasks >= group * 3 + i ? '任务 ' + (group * 3 + i) : '空' }}
        </span>
      </div>
    </div>
    <output aria-live="polite">
      {{ tasks > 9 ? '任务 10 触发拒绝策略。' : '已接纳 ' + tasks + ' 个任务，其中 ' + Math.min(3, Math.max(0, tasks - 3)) + ' 个排队。' }}
    </output>
  </div>
  <div v-else-if="kind === 'cas'" class="figure-lab">
    <div class="slots">
      <span>期望 A<strong>{{ expected }}</strong></span>
      <span>新值 B<strong>{{ expected + 1 }}</strong></span>
      <span class="filled">内存 V<strong>{{ value }}</strong></span>
    </div>
    <output aria-live="polite">{{ outcome }}</output>
    <div class="actions">
      <button type="button" :disabled="value !== 10" @click="value++">线程 2 先写</button>
      <button type="button" :disabled="done" @click="submit">{{ retry ? '重新读取' : '线程 1 提交' }}</button>
      <button type="button" @click="value = expected = 10; retry = done = false"><RotateCcw :size="14" />重置</button>
    </div>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; gap: 12px; margin-top: 16px; font-size: 14px; }
.slots { display: grid; flex: 1; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.slots span { color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); padding: 9px 4px; text-align: center; }
.slots strong { display: block; font-size: 20px; }
.slots .filled { background: var(--ef-ink); color: var(--ef-paper); }
.actions, .lane, label { display: flex; align-items: center; gap: 9px; }
.actions { flex-wrap: wrap; gap: 6px; }
.actions button:last-child { margin-left: auto; }
input { flex: 1; min-width: 0; accent-color: var(--vp-c-brand-1); }
@media (prefers-reduced-motion: no-preference) {
  .slots span { transition: background-color .2s, color .2s; }
}
</style>
