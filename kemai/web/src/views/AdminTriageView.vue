<template>
  <section class="admin-page">
    <header class="page-head"><div><span class="kicker">管理员 · 内容待整理</span><h1>缺答案，不混进正式题。</h1><p>先补齐答案与解析，再转为正式内容。</p></div><el-button @click="load">刷新</el-button></header>
    <div class="filter-row"><el-radio-group v-model="state" @change="load"><el-radio-button value="ALL">待整理</el-radio-button><el-radio-button value="MISSING_ANSWER">缺答案</el-radio-button><el-radio-button value="READY">已就绪</el-radio-button></el-radio-group></div>
    <div class="table-card"><el-table :data="items" v-loading="loading" empty-text="当前范围没有待整理内容">
      <el-table-column prop="stem" label="题干" min-width="260" show-overflow-tooltip />
      <el-table-column prop="question_type" label="题型" width="100" /><el-table-column prop="source" label="来源" width="140" />
      <el-table-column label="状态" width="120"><template #default="{ row }"><el-tag :type="row.content_state === 'READY' ? 'success' : 'warning'" size="small">{{ row.content_state }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="130"><template #default="{ row }"><el-button v-if="row.content_state !== 'READY'" link type="success" @click="markReady(row)">转为正式</el-button><span v-else class="done">已就绪</span></template></el-table-column>
    </el-table></div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { listTriage, markTriageReady, type AdminTriageItem } from '@/api/admin';
const items = ref<AdminTriageItem[]>([]); const loading = ref(false); const state = ref('ALL');
async function load() { loading.value = true; try { items.value = await listTriage(state.value); } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载失败'); } finally { loading.value = false; } }
async function markReady(row: AdminTriageItem) { try { await markTriageReady(row.id); ElMessage.success('已转为正式内容'); await load(); } catch (e) { ElMessage.error(e instanceof Error ? e.message : '操作失败'); } }
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.page-head h1 { font-size: clamp(28px, 3.3vw, 42px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.filter-row { margin-bottom: 10px; }
.table-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-soft); }
.done { font-size: var(--fs-2xs); color: var(--teal-text); }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } }
</style>