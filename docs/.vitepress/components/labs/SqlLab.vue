<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ kind: string }>()
const choices = [
  { label: '姓名含“张”', condition: "name like concat('%', ?, '%')" },
  { label: '性别为 1', condition: 'gender = ?' },
  { label: '2010～2020 年入职', condition: 'entrydate between ? and ?' }
]
const selected = ref([true, false, true])
const sql = computed(() => {
  const clauses = choices.filter((_, i) => selected.value[i]).map(item => item.condition)
  const where = clauses.length ? '\nwhere ' + clauses.join('\n  and ') : ''
  return 'select * from emp' + where + '\norder by update_time desc'
})

const page = ref(1)
const offset = computed(() => (page.value - 1) * 10)
const join = ref(0)
const joins = ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN']
const results = computed(() => {
  const rows = [['小昭', '学工部'], ['张无忌', '教研部']]
  if (join.value === 1) rows.push(['未分配员工', 'NULL'])
  if (join.value === 2) rows.push(['NULL', '咨询部'])
  return rows
})
</script>

<template>
  <div v-if="kind === 'query'" class="figure-lab">
    <div class="actions" role="group" aria-label="可选查询条件">
      <label v-for="(choice, i) in choices" :key="choice.label">
        <input v-model="selected[i]" type="checkbox" />{{ choice.label }}
      </label>
    </div>
    <pre class="figure-code" aria-live="polite"><code>{{ sql }}</code></pre>
    <small>问号表示绑定参数。清空所有条件，查看没有 WHERE 时的语句。</small>
  </div>
  <div v-else-if="kind === 'pagination'" class="figure-lab">
    <div class="actions" role="group" aria-label="选择页码">
      <button v-for="p in 7" :key="p" type="button" :aria-label="'第 ' + p + ' 页'" :aria-pressed="page === p"
              @click="page = p">{{ p }}</button>
    </div>
    <output aria-live="polite">
      <code>LIMIT {{ offset }}, 10</code> · 第 {{ offset + 1 }}～{{ Math.min(63, offset + 10) }} 条，共 63 条
    </output>
  </div>
  <div v-else-if="kind === 'join'" class="figure-lab">
    <small>示例左表有小昭、张无忌和一名未分配部门的员工，右表有学工部、教研部和没有员工的咨询部。</small>
    <div class="actions" role="group" aria-label="选择连接方式">
      <button v-for="(name, i) in joins" :key="name" type="button" :aria-pressed="join === i" @click="join = i">{{ name }}</button>
    </div>
    <code>emp {{ joins[join] }} dept ON emp.dept_id = dept.id</code>
    <div class="figure-table" aria-live="polite">
      <table>
        <thead><tr><th scope="col">员工</th><th scope="col">部门</th></tr></thead>
        <tbody>
          <tr v-for="row in results" :key="row[0]">
            <td v-for="cell in row" :key="cell" :class="{ missing: cell === 'NULL' }">{{ cell }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; gap: 12px; margin-top: 16px; font-size: 14px; grid-template-columns: minmax(0, 1fr); }
.figure-lab .figure-code, .figure-lab .figure-table { margin: 0; }
.figure-lab small { color: var(--vp-c-text-2); font-size: 13px; }
.figure-lab .missing { color: var(--vp-c-brand-1); font-weight: 700; }
.actions { display: flex; gap: 6px; flex-wrap: wrap; }
.actions label { display: flex; align-items: center; gap: 6px; cursor: pointer; min-height: 34px; margin-right: 8px; }
.actions input { accent-color: var(--vp-c-brand-1); width: 16px; height: 16px; }
.actions button { min-width: 33px; }
.actions button[aria-pressed="true"] { color: var(--ef-paper); background: var(--ef-ink); }
</style>
