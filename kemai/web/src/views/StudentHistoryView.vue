<template>
  <section class="history-page">
    <div class="page-head">
      <span class="kicker">学生空间 · 历史</span>
      <h2>练过的，都留在这里。</h2>
      <p>每一组练习的状态、题量和正确数。</p>
    </div>
    <el-table :data="rows" v-loading="loading" empty-text="还没有练习记录">
      <el-table-column label="开始时间" width="180"><template #default="{ row }">{{ format(row.startedAt) }}</template></el-table-column>
      <el-table-column label="模式" width="100"><template #default="{ row }">{{ modeText(row.mode) }}</template></el-table-column>
      <el-table-column label="状态" width="100"><template #default="{ row }">{{ statusText(row.status) }}</template></el-table-column>
      <el-table-column label="完成" width="100"><template #default="{ row }">{{ row.answered }} / {{ row.total }}</template></el-table-column>
      <el-table-column label="正确" width="100"><template #default="{ row }">{{ row.correct }}</template></el-table-column>
      <el-table-column label="耗时" width="100"><template #default="{ row }">{{ duration(row) }}</template></el-table-column>
    </el-table>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getHistory, type PracticeHistoryView } from '@/api/student';
const rows = ref<PracticeHistoryView[]>([]);
const loading = ref(false);
function modeText(m: string) { return { DAILY: '今日', REVIEW: '错题', QUIZ: '测验', NODE: '知识点' }[m] || m; }
function statusText(s: string) { return { IN_PROGRESS: '进行中', COMPLETED: '已完成', ABANDONED: '已放弃' }[s] || s; }
function format(v: string | null) { return v ? new Date(v).toLocaleString('zh-CN') : '—'; }
function duration(row: PracticeHistoryView) {
  if (!row.completedAt) return '—';
  const minutes = Math.max(0, Math.round((new Date(row.completedAt).getTime() - new Date(row.startedAt).getTime()) / 60000));
  return minutes < 1 ? '<1 分钟' : minutes + ' 分钟';
}
onMounted(async () => {
  loading.value = true;
  try { rows.value = await getHistory(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载失败'); }
  finally { loading.value = false; }
});
</script>

<style scoped>
.history-page { max-width: 980px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
</style>