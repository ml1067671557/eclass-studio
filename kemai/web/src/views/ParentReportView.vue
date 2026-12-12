<template>
  <section class="report-page" v-loading="loading">
    <div class="page-head">
      <div>
        <span class="kicker">家长 · 周报</span>
        <h2>一周学习简报</h2>
        <p>这周发生了什么、还差什么、您可以怎么陪。</p>
      </div>
      <div class="head-actions">
        <el-select v-model="selectedChildId" aria-label="选择孩子" placeholder="选择孩子" style="width: 160px" @change="changeChild">
          <el-option v-for="c in children" :key="c.id" :label="c.displayName" :value="c.id" />
        </el-select>
        <el-select v-if="historyReports.length" v-model="selectedHistory" aria-label="选择历史周报" placeholder="历史周报" style="width: 150px" @change="showHistory">
          <el-option label="本周实时" value="" />
          <el-option v-for="h in historyReports" :key="h.periodStart" :label="historyLabel(h)" :value="h.periodStart" />
        </el-select>
        <el-button v-if="report" @click="shareReport">分享链接</el-button>
        <el-button v-if="report" @click="revokeShare">撤销分享</el-button>
        <el-button v-if="report" @click="downloadPdf">下载 PDF</el-button>
        <el-button v-if="report" @click="printReport">打印</el-button>
      </div>
    </div>

    <AsyncState v-if="loadError" state="error" title="周报加载失败" :detail="loadError" retry-label="重新加载" @retry="loadReport" />
    <p v-else-if="historyError" class="history-error">{{ historyError }}</p>

    <el-empty v-else-if="!loading && !report" description="还没有可查看的周报" />

    <template v-else-if="report">
      <div class="report-top">
        <div class="child-line">
          <span class="avatar">{{ report.payload.child.displayName?.charAt(0) }}</span>
          <div>
            <strong>{{ report.payload.child.displayName }}</strong>
            <small>{{ report.payload.child.className || '未分班' }} · {{ periodText }}</small>
          </div>
        </div>
        <el-tag effect="plain" type="info">{{ report.source === 'SCHEDULED' ? '定时生成' : '打开时生成' }}</el-tag>
      </div>

      <div class="stats">
        <div><strong>{{ report.payload.stats.attempts }}</strong><span>次作答</span></div>
        <div><strong>{{ report.payload.stats.activeDays }}</strong><span>天学习</span></div>
        <div><strong>{{ report.payload.stats.accuracy }}%</strong><span>正确率</span></div>
        <div><strong>{{ report.payload.stats.wrong }}</strong><span>道待复习</span></div>
      </div>

      <section class="diagnosis">
        <span class="kicker">这一周诊断</span>
        <h3>{{ report.payload.diagnosis }}</h3>
      </section>

      <section v-if="report.payload.weakPoints?.length" class="weak-card">
        <span class="kicker">薄弱点 Top3</span>
        <div class="weak-list">
          <div v-for="(w, i) in report.payload.weakPoints" :key="w.id">
            <span>{{ i + 1 }}</span><strong>{{ w.name }}</strong><small>{{ w.wrong_count }} 道错题</small>
          </div>
        </div>
      </section>

      <section v-if="report.payload.nextAction" class="next-action">
        <span class="kicker">下一步只做一件事</span>
        <h3>{{ report.payload.nextAction }}</h3>
      </section>

      <div class="sections">
        <article v-for="section in report.payload.sections" :key="section.title" class="section-card">
          <h3>{{ section.title }}</h3>
          <p>{{ section.copy }}</p>
        </article>
      </div>

      <section class="action-card">
        <h3>这周可以做的三件事</h3>
        <ul>
          <li v-for="(action, index) in report.payload.actions" :key="action">
            <span>{{ String(index + 1).padStart(2, '0') }}</span>{{ action }}
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { createReportShare, getWeeklyReport, getWeeklyReportHistory, listChildren, revokeReportShare, type ChildView, type WeeklyReportView } from '@/api/parent';

const route = useRoute();
const router = useRouter();
const children = ref<ChildView[]>([]);
const selectedChildId = ref<number | undefined>();
const report = ref<WeeklyReportView | null>(null);
const historyReports = ref<WeeklyReportView[]>([]);
const selectedHistory = ref('');
const loading = ref(false);
const loadError = ref('');
const historyError = ref('');

const periodText = computed(() => {
  if (!report.value) return '';
  return report.value.periodStart + ' – ' + report.value.periodEnd;
});

async function loadReport() {
  const childId = Number(route.query.childId) || selectedChildId.value || children.value[0]?.id;
  if (!childId) { loadError.value = '没有可查看的孩子，请联系管理员绑定。'; return; }
  selectedChildId.value = childId;
  loading.value = true;
  loadError.value = '';
  historyError.value = '';
  try {
    selectedHistory.value = '';
    report.value = await getWeeklyReport(childId);
  } catch (e) {
    report.value = null;
    loadError.value = e instanceof Error ? e.message : '加载周报失败';
  } finally {
    loading.value = false;
  }
  // History is secondary: a failure here must not blank a report that loaded.
  try {
    historyReports.value = await getWeeklyReportHistory(childId);
  } catch {
    historyReports.value = [];
    historyError.value = '历史周报暂时没有加载出来';
  }
}

function historyLabel(row: WeeklyReportView) {
  return row.periodStart.slice(5) + ' 至 ' + row.periodEnd.slice(5);
}

function showHistory(start: string) {
  if (!start) { void loadReport(); return; }
  const found = historyReports.value.find((h) => h.periodStart === start);
  if (found) report.value = found;
}

function printReport() {
  window.print();
}
function downloadPdf() {
  if (!selectedChildId.value) return;
  window.open('/kemai/api/v1/parent/children/' + selectedChildId.value + '/report.pdf', '_blank', 'noopener');
}

async function revokeShare() {
  if (!selectedChildId.value) return;
  try { await revokeReportShare(selectedChildId.value); ElMessage.success('分享链接已撤销'); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '撤销失败'); }
}
async function shareReport() {
  const childId = selectedChildId.value;
  if (!childId) return;
  try {
    const result = await createReportShare(childId);
    const link = location.origin + '/kemai/share/report/' + result.token;
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(link); copied = true; } catch { /* HTTP fallback below */ }
    }
    await ElMessageBox.alert(link, copied ? '分享链接已复制（7 天有效）' : '分享链接（7 天有效）', { confirmButtonText: '知道了' });
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '生成分享链接失败');
  }
}

function changeChild() {
  if (!selectedChildId.value) return;
  void router.replace({ name: 'parent-report', query: { childId: selectedChildId.value } });
  void loadReport();
}

onMounted(async () => {
  try {
    children.value = await listChildren();
    await loadReport();
  } catch (e) {
    loadError.value = e instanceof Error ? e.message : '加载孩子失败';
  }
});
</script>

<style scoped>
.report-page { max-width: 1000px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 24px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.5vw, 44px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.history-error { margin: 0 0 10px; font-size: var(--fs-caption); color: var(--yellow-text); }
.report-top { display: flex; align-items: center; justify-content: space-between; padding: 18px 0; border-top: 1px solid var(--line); }
.child-line { display: flex; align-items: center; gap: 10px; }
.child-line > div { display: flex; flex-direction: column; gap: 2px; }
.child-line strong { font-size: 15px; }
.child-line small { font-size: var(--fs-2xs); color: var(--muted); }
.avatar { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--coral-soft); color: var(--coral-dark); font-weight: 800; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; padding: 16px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.stats > div { display: flex; flex-direction: column; gap: 2px; }
.stats strong { font-size: 26px; line-height: 1; letter-spacing: -.04em; }
.stats span { font-size: var(--fs-2xs); color: var(--muted); }
.diagnosis { margin-top: 16px; background: var(--ink); color: #fff; border-radius: 20px; padding: 24px; }
.diagnosis .kicker { color: var(--yellow); }
.diagnosis h3 { font-size: clamp(22px, 2.7vw, 30px); line-height: 1.45; letter-spacing: -.03em; margin: 8px 0 0; max-width: 30em; }
.weak-card, .next-action { margin-top: 14px; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; }
.weak-list { display: grid; gap: 8px; margin-top: 10px; }
.weak-list > div { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px dashed var(--line); }
.weak-list > div:last-child { border-bottom: 0; }
.weak-list span { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 6px; background: var(--coral-soft); color: var(--coral-dark); font-family: var(--mono); font-size: var(--fs-helper); }
.weak-list strong { font-size: 14px; }
.weak-list small { margin-left: auto; color: var(--muted); font-size: 12px; }
.next-action { background: var(--teal-soft); border-color: #cbe8e2; }
.next-action h3 { margin: 6px 0 0; font-size: 16px; line-height: 1.6; }
.sections { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 16px; }
.section-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-soft); }
.section-card h3 { font-size: var(--fs-body); margin: 0 0 7px; }
.section-card p { font-size: var(--fs-helper); line-height: 1.75; color: var(--muted); margin: 0; }
.action-card { margin-top: 16px; background: var(--yellow-soft); border: 1px solid #f5e5b8; border-radius: 18px; padding: 18px; }
.action-card h3 { font-size: var(--fs-body); margin: 0 0 8px; }
.action-card ul { list-style: none; margin: 0; padding: 0; }
.action-card li { display: flex; gap: 8px; padding: 5px 0; border-top: 1px solid rgba(128,109,97,.12); font-size: var(--fs-helper); color: #6d5f57; }
.action-card li span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .head-actions { width: 100%; }
  .head-actions .el-select, .head-actions .el-button { width: 100%; margin-left: 0; }
  .sections { grid-template-columns: 1fr; }
  .stats strong { font-size: 22px; }
}
.head-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; max-width: 100%; }
@media print {
  :global(.sidebar), :global(.topbar), .page-head, .el-select, .el-button { display: none !important; }
  :global(.shell), :global(.main) { display: block !important; }
  :global(.main) { margin: 0 !important; }
  .report-page { padding: 0 !important; max-width: none !important; }
  .report-top, .stats, .diagnosis, .section-card, .action-card { break-inside: avoid; box-shadow: none !important; }
}
</style>