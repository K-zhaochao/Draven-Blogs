<script setup lang="ts">
import { ref } from 'vue'

const area = ref(0)
// 逐区呈现课件原型的标注。各区的演示数值相互独立，不用其计算新的经营指标。
const sections = [
  { title: '今日数据', route: 'businessData', fields: ['营业额', '有效订单', '订单完成率', '平均客单价', '新增用户'], values: ['¥200.13', '12', '16%', '30', '18'] },
  { title: '订单管理', route: 'overviewOrders', fields: ['待接单', '待派送', '已完成', '已取消', '全部订单'], values: ['12', '10', '18', '1', '41'] },
  { title: '菜品总览', route: 'overviewDishes', fields: ['已启售', '已停售'], values: ['12', '2'] },
  { title: '套餐总览', route: 'overviewSetmeals', fields: ['已启售', '已停售'], values: ['12', '2'] },
]
</script>

<template>
  <div class="figure-lab exercise">
    <small>点选工作台的不同区域，查看它对应的查询接口。</small>
    <div role="group" aria-label="工作台的四个区域" class="dashboard">
      <button type="button" v-for="(section, i) in sections" :key="section.route"
              :aria-pressed="area === i" @click="area = i">
        <b>{{ section.title }}</b>
        <span class="values">
          <span v-for="(field, index) in section.fields" :key="field">
            <span>{{ field }}</span><strong>{{ section.values[index] }}</strong>
          </span>
        </span>
      </button>
    </div>
    <output aria-live="polite">{{ sections[area].title }} · <code>GET /admin/workspace/{{ sections[area].route }}</code></output>
    <small>数字沿用课件原型，用于对照布局和字段。各区域的数值相互独立。</small>
  </div>
</template>

<style scoped>
.dashboard { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.dashboard button {
  display: block;
  color: var(--vp-c-text-1);
  text-align: left;
  padding: 10px;
  min-width: 0;
  white-space: normal;
}
.dashboard button:nth-child(-n+2) { grid-column: 1/-1; }
.dashboard button[aria-pressed="true"] { color: var(--vp-c-text-1); background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); }
.values { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 4px; margin-top: 10px; }
button:nth-child(-n+2) .values { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.values > span { text-align: center; font-size: 12px; color: var(--vp-c-text-2); }
.values strong { display: block; font-size: 15px; color: var(--vp-c-text-1); }
@media (max-width: 550px) {
  button:nth-child(-n+2) .values { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 390px) {
  .dashboard button { grid-column: 1/-1; }
}
</style>
