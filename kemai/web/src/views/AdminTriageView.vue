<template>
  <section class="admin-page">
    <header class="page-head"><div><span class="kicker">管理员 · 内容待整理</span><h2>缺答案，不混进正式题。</h2><p>先补齐答案与解析，再转为正式内容。</p></div><el-button @click="load">刷新</el-button></header>
    <div class="filter-row"><el-radio-group v-model="state" aria-label="待整理范围" @change="changeState"><el-radio-button value="ALL">全部</el-radio-button><el-radio-button value="MISSING_ANSWER">缺答案</el-radio-button><el-radio-button value="READY">已就绪</el-radio-button></el-radio-group></div>

    <AsyncState v-if="loadError" state="error" title="待整理内容加载失败" :detail="loadError" retry-label="重新加载" @retry="load" />

    <template v-else>
      <div class="table-card">
        <el-table :data="pagedItems" v-loading="loading" row-key="id">
          <el-table-column prop="stem" label="题干" min-width="260" show-overflow-tooltip />
          <el-table-column label="题型" width="120">
            <template #default="{ row }"><span class="nowrap">{{ typeText(row.question_type) }}</span></template>
          </el-table-column>
          <el-table-column prop="source" label="来源" width="160" show-overflow-tooltip />
          <el-table-column label="状态" width="120">
            <template #default="{ row }"><el-tag :type="row.content_state === 'READY' ? 'success' : 'warning'" size="small">{{ statusText(row.content_state) }}</el-tag></template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }"><el-button v-if="row.content_state !== 'READY'" link type="success" @click="markReady(row)">转为正式</el-button></template>
          </el-table-column>
          <template #empty><div class="table-empty">当前范围没有待整理内容</div></template>
        </el-table>
      </div>
      <div class="mobile-triage-list">
        <article v-for="row in pagedItems" :key="row.id" class="mobile-triage-card">
          <div class="mobile-triage-top">
            <span class="mobile-triage-stem">{{ row.stem }}</span>
            <el-tag :type="row.content_state === 'READY' ? 'success' : 'warning'" size="small">{{ statusText(row.content_state) }}</el-tag>
          </div>
          <div class="mobile-triage-meta">
            <span>{{ typeText(row.question_type) }}</span>
            <span>{{ row.source || '来源未填' }}</span>
          </div>
          <div v-if="row.content_state !== 'READY'" class="mobile-triage-actions">
            <el-button link type="success" @click="markReady(row)">转为正式</el-button>
          </div>
        </article>
        <div v-if="!loading && pagedItems.length === 0" class="table-empty">当前范围没有待整理内容</div>
      </div>
      <div class="pager"><span>共 {{ items.length }} 条</span><el-pagination v-model:current-page="page" :page-size="pageSize" :total="items.length" layout="prev, pager, next" @current-change="() => {}" /></div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { listTriage, markTriageReady, type AdminTriageItem } from '@/api/admin';

const items = ref<AdminTriageItem[]>([]);
const loading = ref(false);
const loadError = ref('');
const state = ref('ALL');
const page = ref(1);
const pageSize = 20;
const pagedItems = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize));

function typeText(type: string) {
  return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type || '未设置';
}
function statusText(status: string) {
  return { READY: '已就绪', MISSING_ANSWER: '缺答案', PENDING: '待整理', DRAFT: '草稿' }[status] || status || '—';
}
async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    items.value = await listTriage(state.value);
    page.value = 1;
  } catch (e) {
    items.value = [];
    loadError.value = e instanceof Error ? e.message : '加载失败';
  } finally {
    loading.value = false;
  }
}
function changeState() { page.value = 1; void load(); }
async function markReady(row: AdminTriageItem) {
  try { await markTriageReady(row.id); ElMessage.success('已转为正式内容'); await load(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '操作失败'); }
}
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.page-head h2 { font-size: clamp(28px, 3.3vw, 42px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.filter-row { margin-bottom: 10px; }
.table-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; box-shadow: var(--shadow-soft); }
.table-empty { padding: 22px 10px; text-align: center; font-size: var(--fs-helper); color: var(--muted); }
.pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 4px; font-size: var(--fs-2xs); color: var(--muted); }
.nowrap { white-space: nowrap; }
.mobile-triage-list { display: none; }
@media (max-width: 760px) {
  .page-head { flex-direction: column; align-items: flex-start; }
  .table-card { display: none; }
  .mobile-triage-list { display: flex; flex-direction: column; gap: 9px; }
  .mobile-triage-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px; box-shadow: var(--shadow-soft); }
  .mobile-triage-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
  .mobile-triage-stem { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: var(--fs-helper); line-height: 1.55; }
  .mobile-triage-meta { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-top: 8px; font-size: var(--fs-2xs); color: var(--muted); }
  .mobile-triage-actions { display: flex; justify-content: flex-end; margin-top: 8px; padding-top: 7px; border-top: 1px dashed var(--line); }
  .mobile-triage-actions .el-button { margin-left: 0; }
}
</style>
