<template>
  <section class="parent-page">
    <div class="page-head">
      <div>
        <span class="kicker">家长空间 · 已绑定</span>
        <h2>我的孩子</h2>
        <p>一个家长可以绑定多个孩子；归档孩子的历史记录仍然保留。</p>
      </div>
      <el-button type="primary" @click="refresh">刷新</el-button>
    </div>

    <section v-if="summaryChild && summary" class="summary-card">
      <div class="summary-head">
        <div><span class="kicker">本周一页纸 · {{ summaryChild.displayName }}</span><h3>{{ summary.payload.diagnosis }}</h3></div>
        <div class="summary-head-actions">
          <el-select v-if="children.length > 1" v-model="summaryChildId" aria-label="选择孩子" size="small" style="width: 130px" @change="changeSummaryChild">
            <el-option v-for="c in children" :key="c.id" :label="c.displayName" :value="c.id" />
          </el-select>
          <el-button type="primary" size="small" @click="openReport(summaryChild)">查看完整周报</el-button>
        </div>
      </div>
      <div class="summary-stats">
        <span><strong>{{ summary.payload.stats.attempts }}</strong> 次作答</span>
        <span><strong>{{ summary.payload.stats.activeDays }}</strong> 天学习</span>
        <span><strong>{{ summary.payload.stats.accuracy }}%</strong> 正确率</span>
        <span><strong>{{ summary.payload.stats.wrong }}</strong> 道待复习</span>
      </div>
      <div class="summary-body">
        <div><span class="kicker">薄弱点 Top3</span><ol><li v-for="w in summary.payload.weakPoints" :key="w.id">{{ w.name }} · {{ w.wrong_count }} 道错题</li><li v-if="!summary.payload.weakPoints?.length">还没有足够数据，先完成一组练习</li></ol></div>
        <div class="summary-next"><span class="kicker">下一步只做一件事</span><p>{{ summary.payload.nextAction || '先看一道错题，讲清楚为什么错。' }}</p></div>
      </div>
      <div class="summary-actions"><el-button link type="primary" @click="router.push({ name: 'parent-assignments' })">布置任务</el-button><el-button link @click="openWorksheet(summaryChild)">打印练习单</el-button></div>
    </section>

    <div v-loading="loading" class="child-grid">
      <article v-for="child in children" :key="child.id" class="child-card">
        <div class="child-top">
          <span class="avatar">{{ child.displayName?.charAt(0) }}</span>
          <div>
            <h3>{{ child.displayName }}</h3>
            <p>{{ child.className || '未分班' }} · {{ relationText(child.relation) }}</p>
          </div>
          <el-tag :type="child.status === 'ARCHIVED' ? 'info' : child.status === 'DISABLED' ? 'danger' : 'success'">
            {{ statusText(child.status) }}
          </el-tag>
        </div>
        <div class="child-meta">
          <span>登录账号 <strong>{{ child.loginName }}</strong></span>
          <span>绑定时间 <strong>{{ formatTime(child.boundAt) }}</strong></span>
        </div>
        <div class="child-foot">
          <el-button link type="primary" @click="openReport(child)">查看周报</el-button>
          <el-button link @click="openGoal(child)">本周目标</el-button>
          <el-button link @click="openReceipts(child)">讲题回执</el-button>
          <el-button link @click="openWorksheet(child)">打印练习单</el-button>
          <span v-if="child.status === 'ARCHIVED'" class="archive-note">已归档 · 历史可查看</span>
        </div>
      </article>
    </div>

    <el-empty v-if="!loading && children.length === 0" description="还没有绑定孩子，请联系管理员" />

    <el-dialog v-model="goalOpen" :title="'本周目标 · ' + (goalChild?.displayName || '')" width="460px">
      <div v-loading="goalLoading">
        <div v-if="goals.length" class="goal-current">
          <span>当前约定</span>
          <strong>{{ goals[0].targetQuestions }} 题</strong>
          <small>{{ goals[0].actualQuestions }} 题已完成 · {{ statusText(goals[0].status) }}</small>
          <p v-if="goals[0].focusNote">{{ goals[0].focusNote }}</p>
        </div>
        <el-form label-position="top">
          <el-form-item label="本周目标题量"><el-input-number v-model="goalTarget" :min="1" :max="50" /></el-form-item>
          <el-form-item label="想对孩子说的话（可选）"><el-input v-model="goalNote" placeholder="例如：这周先把城市与商业补稳" /></el-form-item>
        </el-form>
      </div>
      <template #footer><el-button @click="goalOpen = false">取消</el-button><el-button type="primary" :loading="goalSaving" @click="saveGoal">发出约定</el-button></template>
    </el-dialog>

    <el-dialog v-model="receiptsOpen" :title="'讲题回执 · ' + (receiptChild?.displayName || '')" width="520px">
      <div v-loading="receiptLoading" class="receipt-list">
        <article v-for="r in receipts" :key="r.id" class="receipt">
          <span class="kicker">{{ new Date(r.createdAt).toLocaleDateString('zh-CN') }}</span>
          <strong>{{ r.stem }}</strong>
          <p>{{ r.content }}</p>
        </article>
        <el-empty v-if="!receiptLoading && receipts.length === 0" description="孩子还没有讲题回执" :image-size="60" />
      </div>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getWeeklyReport, listChildExplanations, listChildren, listGoals, proposeGoal, type ChildView, type ExplainReceipt, type WeeklyGoal, type WeeklyReportView } from '@/api/parent';

const router = useRouter();

const children = ref<ChildView[]>([]);
const loading = ref(false);
const summaryChild = ref<ChildView | null>(null);
const summaryChildId = ref<number | undefined>();
const summary = ref<WeeklyReportView | null>(null);
const goalOpen = ref(false);
const goalLoading = ref(false);
const goalSaving = ref(false);
const goalChild = ref<ChildView | null>(null);
const goals = ref<WeeklyGoal[]>([]);
const goalTarget = ref(5);
const goalNote = ref('');
const receiptsOpen = ref(false);
const receiptLoading = ref(false);
const receiptChild = ref<ChildView | null>(null);
const receipts = ref<ExplainReceipt[]>([]);

async function refresh() {
  loading.value = true;
  try {
    children.value = await listChildren();
    summaryChildId.value = children.value[0]?.id;
    await loadSummary();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载孩子失败');
  } finally {
    loading.value = false;
  }
}

function openReport(child: ChildView) {
  void router.push({ name: 'parent-report', query: { childId: child.id } });
}
async function loadSummary() {
  summaryChild.value = children.value.find((c) => c.id === summaryChildId.value) || children.value[0] || null;
  summary.value = summaryChild.value ? await getWeeklyReport(summaryChild.value.id) : null;
}
function changeSummaryChild() { void loadSummary(); }

async function openGoal(child: ChildView) {
  goalChild.value = child; goals.value = []; goalTarget.value = 5; goalNote.value = ''; goalOpen.value = true; goalLoading.value = true;
  try {
    goals.value = await listGoals(child.id);
    if (goals.value.length) { goalTarget.value = goals.value[0].targetQuestions; goalNote.value = goals.value[0].focusNote || ''; }
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载目标失败'); }
  finally { goalLoading.value = false; }
}
function openWorksheet(child: ChildView) {
  void router.push({ name: 'parent-worksheet', query: { childId: child.id } });
}
async function openReceipts(child: ChildView) {
  receiptChild.value = child; receipts.value = []; receiptsOpen.value = true; receiptLoading.value = true;
  try { receipts.value = await listChildExplanations(child.id); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载讲题回执失败'); }
  finally { receiptLoading.value = false; }
}
async function saveGoal() {
  if (!goalChild.value) return;
  goalSaving.value = true;
  try {
    await proposeGoal(goalChild.value.id, { targetQuestions: goalTarget.value, focusNote: goalNote.value });
    ElMessage.success('目标已发出，等孩子回应');
    goalOpen.value = false;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '发出目标失败'); }
  finally { goalSaving.value = false; }
}

function statusText(status: string) {
  return { ACTIVE: '正常', PENDING: '待激活', DISABLED: '已停用', ARCHIVED: '已归档' }[status] || status;
}
function relationText(relation: string) {
  return { MOTHER: '母亲', FATHER: '父亲', GUARDIAN: '其他监护人' }[relation] || relation;
}
function formatTime(value: string) {
  return value ? new Date(value).toLocaleDateString('zh-CN') : '';
}

onMounted(refresh);
</script>

<style scoped>
.parent-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.summary-card { margin: 4px 0 16px; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 18px 20px; box-shadow: var(--shadow-soft); }
.summary-head { display: flex; justify-content: space-between; gap: 14px; align-items: flex-start; }
.summary-head-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.summary-head h3 { margin: 6px 0 0; font-size: 18px; line-height: 1.5; }
.summary-stats { display: flex; gap: 18px; flex-wrap: wrap; margin: 14px 0; padding: 10px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); color: var(--muted); font-size: var(--fs-helper); }
.summary-stats strong { color: var(--ink); font-size: 20px; margin-right: 3px; }
.summary-body { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.summary-body ol { margin: 7px 0 0; padding-left: 20px; font-size: 13px; line-height: 1.9; }
.summary-next { background: var(--teal-soft); border-radius: 12px; padding: 12px 14px; }
.summary-next p { margin: 6px 0 0; font-size: 14px; line-height: 1.6; }
.summary-actions { display: flex; gap: 8px; margin-top: 12px; }
@media (max-width: 760px) { .summary-body { grid-template-columns: 1fr; gap: 12px; } .summary-head { flex-direction: column; } }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 24px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.5vw, 44px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.child-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.child-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 18px; box-shadow: var(--shadow-soft); }
.child-top { display: flex; align-items: center; gap: 10px; }
.child-top > div { flex: 1; }
.child-top h3 { font-size: 16px; margin: 0 0 2px; }
.child-top p { font-size: var(--fs-2xs); color: var(--muted); margin: 0; }
.avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--coral-soft); color: var(--coral-dark); font-weight: 800; font-size: 14px; }
.child-meta { display: flex; flex-direction: column; gap: 5px; border-top: 1px solid var(--line); margin-top: 14px; padding-top: 10px; font-size: var(--fs-2xs); color: var(--muted); }
.child-meta strong { color: var(--ink-2); font-weight: 600; }
.receipt-list { max-height: 55vh; overflow: auto; }
.receipt { padding: 10px 0; border-top: 1px solid var(--line); }
.receipt .kicker { font-size: var(--fs-2xs); }
.receipt strong { display: block; font-size: var(--fs-helper); margin: 4px 0; }
.receipt p { font-size: var(--fs-caption); color: var(--ink-2); line-height: 1.7; margin: 0; }
.goal-current { background: var(--yellow-soft); border-radius: 12px; padding: 12px; margin-bottom: 12px; }
.goal-current span, .goal-current small { display: block; font-size: var(--fs-2xs); color: var(--muted); }
.goal-current strong { display: block; font-family: var(--mono); font-size: 24px; margin: 4px 0; }
.goal-current p { font-size: var(--fs-caption); color: var(--ink-2); margin: 6px 0 0; }
.child-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }
.archive-note { font-size: var(--fs-2xs); color: var(--muted-2); }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .child-grid { grid-template-columns: 1fr; }
}
</style>