<template>
  <section class="admin-page">
    <header class="page-head">
      <div><span class="kicker">管理员 · 审计</span><h2>操作留痕</h2><p>开号、绑定、停用、归档、重置密码等关键动作。</p></div>
      <el-button @click="load(1)">刷新</el-button>
    </header>
    <div class="filter-bar">
      <el-input v-model="q" clearable placeholder="搜索动作、对象或操作人" style="width:280px" @keyup.enter="load(1)" />
      <el-button @click="load(1)">查询</el-button>
    </div>
    <div class="table-card">
      <el-table :data="items" v-loading="loading" empty-text="还没有审计记录">
        <el-table-column label="时间" width="180"><template #default="{ row }">{{ format(row.createdAt) }}</template></el-table-column>
        <el-table-column label="操作人" width="120"><template #default="{ row }">{{ row.actorName || '系统' }}</template></el-table-column>
        <el-table-column prop="action" label="动作" min-width="150" />
        <el-table-column label="对象" min-width="150"><template #default="{ row }">{{ row.targetType || '—' }} {{ row.targetId || '' }}</template></el-table-column>
        <el-table-column prop="reason" label="原因" min-width="180" />
      </el-table>
      <div class="pager"><span>共 {{ total }} 条</span><el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="load" /></div>
    </div>
    <div class="mobile-audit">
      <article v-for="row in items" :key="row.id" class="audit-card">
        <div class="audit-top"><strong>{{ row.action }}</strong><span>{{ format(row.createdAt) }}</span></div>
        <p>{{ row.actorName || '系统' }} · {{ row.targetType || '—' }} {{ row.targetId || '' }}</p>
        <small v-if="row.reason">{{ row.reason }}</small>
      </article>
      <el-empty v-if="!loading && items.length === 0" description="还没有审计记录" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { listAuditLogs, type AuditLog } from '@/api/admin';
const items = ref<AuditLog[]>([]); const total = ref(0); const page = ref(1); const size = 30; const q = ref(''); const loading = ref(false);
async function load(next = page.value) {
  page.value = next; loading.value = true;
  try { const result = await listAuditLogs({ q: q.value || undefined, page: page.value, size }); items.value = result.items; total.value = result.total; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载审计日志失败'); }
  finally { loading.value = false; }
}
function format(v: string) { return new Date(v).toLocaleString('zh-CN'); }
onMounted(() => load(1));
</script>

<style scoped>
.admin-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; gap: 12px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.filter-bar { display: flex; gap: 8px; margin-bottom: 10px; }
.table-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-soft); }
.mobile-audit { display: none; }
.pager { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-top: 1px solid var(--line); font-size: var(--fs-2xs); color: var(--muted); }
@media (max-width: 760px) {
  .page-head { flex-direction: column; align-items: flex-start; }
  .filter-bar { flex-direction: column; }
  .filter-bar .el-input { width: 100% !important; }
  .table-card > .el-table { display: none; }
  .mobile-audit { display: flex; flex-direction: column; gap: 8px; }
  .audit-card { background: #fff; border: 1px solid var(--line); border-radius: 13px; padding: 12px; box-shadow: var(--shadow-soft); }
  .audit-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .audit-top strong { font-size: var(--fs-helper); }
  .audit-top span { font-size: var(--fs-2xs); color: var(--muted); }
  .audit-card p { font-size: var(--fs-2xs); color: var(--muted); margin: 5px 0 0; }
  .audit-card small { display: block; font-size: var(--fs-2xs); color: var(--ink-2); margin-top: 4px; }
}
</style>