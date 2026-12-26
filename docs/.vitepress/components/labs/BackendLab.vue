<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ kind: 'maven' | 'propagation' | 'conditions' }>()
const stages = ['validate', 'compile', 'test', 'package', 'verify', 'install', 'deploy']
const chosen = ref('package')
const clean = ref(false)

const failure = ref(true)
const separate = ref(true)
const keepsLog = computed(() => !failure.value || separate.value)

const conditions = [
  ['@ConditionalOnClass', '类路径中存在 io.jsonwebtoken.Jwts'],
  ['@ConditionalOnMissingBean', '容器内已存在 HeaderParser'],
  ['@ConditionalOnProperty', '配置中 name 的值是 itheima'],
]
const environment = ref([true, false, true])
const allow = (i: number) => i === 1 ? !environment.value[i] : environment.value[i]
</script>

<template>
  <div v-if="kind === 'maven'" class="figure-lab exercise">
    <label>构建到
      <select v-model="chosen">
        <option v-for="stage in stages" :key="stage">{{ stage }}</option>
      </select>
    </label>
    <label><input type="checkbox" v-model="clean" />先执行 clean</label>
    <div class="phases" aria-hidden="true">
      <span v-if="clean" class="clean">clean</span>
      <span v-for="(stage, i) in stages" :key="stage"
            :class="{ active: i <= stages.indexOf(chosen), target: stage === chosen }">{{ stage }}</span>
    </div>
    <output aria-live="polite">
      <code>mvn {{ clean ? 'clean ' : '' }}{{ chosen }}</code> 会{{ clean ? '先清理输出，再' : '直接' }}进入默认生命周期，执行到 {{ chosen }}。
    </output>
    <small>这里只展示部分阶段。勾选 clean 时，先执行另一套生命周期中的清理阶段。页面仅模拟顺序。</small>
  </div>
  <div v-else-if="kind === 'propagation'" class="figure-lab exercise">
    <div class="choices" role="group" aria-label="日志服务的事务传播方式">
      <button type="button" :aria-pressed="!separate" @click="separate = false">REQUIRED</button>
      <button type="button" :aria-pressed="separate" @click="separate = true">REQUIRES_NEW</button>
    </div>
    <label><input type="checkbox" v-model="failure" />删除部门后抛出运行时异常</label>
    <div class="transactions">
      <div>外层业务<b>{{ failure ? '回滚' : '提交' }}</b>部门和员工{{ failure ? '保留' : '已删除' }}</div>
      <div>日志写入<b>{{ separate ? '独立提交' : failure ? '一起回滚' : '一起提交' }}</b>日志{{ keepsLog ? '保留' : '未保留' }}</div>
    </div>
    <output aria-live="polite">
      {{ separate ? '外层事务暂时挂起，日志服务在新事务中提交。' : '日志写入加入已有事务，和外层共享提交结果。' }}
      {{ failure ? '外层回滚后' : '外层提交后' }}，{{ keepsLog ? '仍然查得到操作日志。' : '这条日志也被撤销。' }}
    </output>
    <small>假设通过另一个 Spring Bean 的代理调用日志服务，日志写入成功，异常向外抛出，采用默认回滚规则。</small>
  </div>
  <div v-else class="figure-lab exercise">
    <div v-for="([name, description], i) in conditions" :key="name" class="condition">
      <code>{{ name }}</code>
      <output aria-live="polite" :class="{ enabled: allow(i) }">{{ allow(i) ? '注册' : '跳过' }}</output>
      <label><input type="checkbox" v-model="environment[i]" />{{ description }}</label>
    </div>
    <small>对照课件中的三个独立示例。分别切换环境条件，查看该方法是否会注册 HeaderParser。</small>
  </div>
</template>

<style scoped>
select { padding: 4px 10px; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 8px; appearance: auto; }
.phases { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.phases span {
  padding: 6px 9px;
  color: var(--vp-c-text-2);
  font: 13px/1.6 var(--vp-font-family-mono);
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
}
.phases .active { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.phases .clean { outline: 1px dashed var(--vp-c-text-2); margin-right: 8px; }
.phases .target { background: var(--vp-c-brand-3); color: white; }
.transactions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.transactions div { padding: 12px 6px; border-radius: 9px; background: var(--vp-c-bg-soft); text-align: center; font-size: 13px; }
.transactions b { display: block; color: var(--vp-c-brand-1); font-size: 17px; }
.condition { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.condition output { margin-left: auto; font-weight: 600; }
.condition output.enabled { color: var(--vp-c-brand-1); }
.condition label { flex-basis: 100%; display: grid; grid-template-columns: auto 1fr; }
@media (prefers-reduced-motion: no-preference) { .phases span { transition: color .25s, background-color .25s; } }
</style>
