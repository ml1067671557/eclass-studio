<template>
  <section class="editor-page">
    <header class="editor-head">
      <div><span class="kicker">管理员 · 试卷编辑</span><h2>把一套卷，真正选出来。</h2><p>先定卷面，再选题；保存后学生端立即可用。</p></div>
      <div class="head-actions"><el-button @click="goBack">返回</el-button><el-button type="primary" :loading="saving" :disabled="pageState !== 'ready'" @click="save">保存试卷</el-button></div>
    </header>

    <AsyncState
      :state="pageState"
      :title="pageState === 'error' ? '试卷加载失败' : '正在加载试卷…'"
      :detail="loadError"
      description="这张试卷不存在，或已经被删除。"
      retry-label="重新加载"
      back-label="返回试卷列表"
      @retry="load"
      @back="goBack"
    >
      <div v-if="paper" class="editor-grid">
        <section class="meta-card">
          <h2>卷面设置</h2>
          <el-form label-position="top">
            <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
            <el-form-item label="说明"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
            <div class="meta-row">
              <el-form-item label="时长（分钟）"><el-input-number v-model="form.durationMinutes" :min="5" :max="120" /></el-form-item>
              <el-form-item label="满分（分）">
                <div class="readonly-score">
                  <strong>{{ scoreTotal }}</strong>
                  <span>按各题分值自动合计</span>
                </div>
              </el-form-item>
              <el-form-item label="及格线（分）"><el-input-number v-model="form.passScore" :min="1" :max="300" /></el-form-item>
            </div>
            <el-form-item label="绑定班级（可选）"><el-select v-model="form.classId" clearable placeholder="不绑定则全年级可见" style="width:100%"><el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" /></el-select></el-form-item>
          </el-form>
          <div class="summary">
            <span><strong>{{ selectedIds.length }}</strong> 题 · 合计 <strong>{{ scoreTotal }}</strong> 分</span>
            <p>满分 = 卷面各题分值之和，保存时自动写入，避免显示分数与实际卷面不一致。</p>
          </div>
        </section>

        <section class="picked-card">
          <div class="section-head"><h2>卷面题目</h2><span>按顺序出题</span></div>
          <article v-for="(id, i) in selectedIds" :key="id" class="picked-row">
            <span class="order">{{ String(i + 1).padStart(2, '0') }}</span>
            <div>
              <strong>{{ questionInfo(id).stem || '题目 ' + id }}</strong>
              <small>{{ typeText(questionInfo(id).type) }} · {{ questionInfo(id).kp || '未关联知识点' }}</small>
            </div>
            <div class="score-field"><el-input-number v-model="scores[id]" :min="1" :max="100" size="small" class="score-input" :aria-label="'第 ' + (i + 1) + ' 题分值'" /><span class="score-unit">分</span></div>
            <div class="row-actions"><el-button link :disabled="i === 0" @click="move(i, -1)">上移</el-button><el-button link :disabled="i === selectedIds.length - 1" @click="move(i, 1)">下移</el-button><el-button link type="danger" @click="remove(id)">移除</el-button></div>
          </article>
          <el-empty v-if="selectedIds.length === 0" description="从右侧题库加入题目" :image-size="60" />
        </section>

        <section class="bank-card">
          <div class="section-head"><h2>题库</h2><el-input v-model="keyword" size="small" clearable aria-label="搜索题库题目" placeholder="搜索题干" /></div>
          <div class="bank-list">
            <article v-for="q in filteredQuestions" :key="q.id" class="bank-row">
              <div><strong>{{ q.stem }}</strong><small>{{ typeText(q.type) }} · {{ reviewText(q.reviewStatus) }}</small></div>
              <el-button size="small" :disabled="selectedIds.includes(q.id)" @click="add(q.id)">{{ selectedIds.includes(q.id) ? '已加入' : '加入' }}</el-button>
            </article>
            <el-empty v-if="filteredQuestions.length === 0" description="没有匹配的已发布题目" :image-size="60" />
          </div>
        </section>
      </div>
    </AsyncState>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { getAdminPaper, getAdminQuestion, listAdminQuestions, listClassOverview, saveAdminPaper, type AdminPaperDetail, type AdminQuestionView, type ClassOverview } from '@/api/admin';

const route = useRoute(); const router = useRouter();
const paper = ref<AdminPaperDetail | null>(null);
const bank = ref<AdminQuestionView[]>([]);
const extraQuestions = ref<Record<number, AdminQuestionView>>({});
const selectedIds = ref<number[]>([]);
const loading = ref(false); const saving = ref(false); const loadError = ref(''); const keyword = ref('');
const form = ref({ title: '', description: '', durationMinutes: 20, passScore: 60, classId: null as number | null });
const classes = ref<ClassOverview[]>([]);
const scores = reactive<Record<number, number>>({});
const baseline = ref('');
const pageState = computed<'loading' | 'error' | 'empty' | 'ready'>(() => {
  if (loadError.value) return 'error';
  if (loading.value) return 'loading';
  return paper.value ? 'ready' : 'empty';
});
type QuestionInfo = { stem: string; type: string; kp: string | null };
const questionMap = computed(() => {
  const map = new Map<number, QuestionInfo>();
  for (const q of bank.value) map.set(q.id, { stem: q.stem, type: q.type, kp: q.knowledgePoints?.[0]?.name || null });
  for (const q of Object.values(extraQuestions.value)) map.set(q.id, { stem: q.stem, type: q.type, kp: q.knowledgePoints?.[0]?.name || null });
  // The paper detail carries authoritatively resolved stem/type/kp for every picked question.
  for (const q of paper.value?.questions || []) map.set(q.question_id, { stem: q.stem, type: q.question_type, kp: q.kp_name });
  return map;
});
function questionInfo(id: number): QuestionInfo { return questionMap.value.get(id) || { stem: '', type: '', kp: null }; }
const scoreTotal = computed(() => selectedIds.value.reduce((sum, id) => sum + (scores[id] || 10), 0));
const filteredQuestions = computed(() => bank.value.filter(q => !keyword.value || q.stem.includes(keyword.value)).slice(0, 40));
function typeText(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type || '未设置题型'; }
function reviewText(status: string) { return { APPROVED: '已发布', PENDING: '待审核', REJECTED: '已退回', DRAFT: '草稿' }[status] || status || '—'; }
function add(id: number) { if (!selectedIds.value.includes(id)) { selectedIds.value.push(id); if (scores[id] == null) scores[id] = 10; } }
function remove(id: number) { selectedIds.value = selectedIds.value.filter(x => x !== id); delete scores[id]; }
function move(index: number, delta: number) { const next = [...selectedIds.value]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; selectedIds.value = next; }
function snapshot() {
  const scoreEntries = Object.entries(scores).sort(([a], [b]) => Number(a) - Number(b));
  return JSON.stringify({ form: form.value, selectedIds: selectedIds.value, scores: scoreEntries });
}
const dirty = computed(() => !!baseline.value && snapshot() !== baseline.value);

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const detail = await getAdminPaper(Number(route.params.id));
    paper.value = detail;
    form.value = { title: detail.title, description: detail.description || '', durationMinutes: detail.duration_minutes, passScore: detail.pass_score, classId: detail.class_id || null };
    selectedIds.value = detail.questions.map(q => q.question_id);
    for (const key of Object.keys(scores)) delete scores[Number(key)];
    detail.questions.forEach(q => { scores[q.question_id] = q.score; });
    classes.value = await listClassOverview().catch(() => []);
    bank.value = (await listAdminQuestions({ status: 'PUBLISHED', page: 1, size: 100 })).items;
    // Questions outside the first 100 still need their real stem/type/knowledge point.
    const known = new Set(bank.value.map(q => q.id));
    const missing = selectedIds.value.filter(id => !known.has(id));
    extraQuestions.value = {};
    await Promise.all(missing.map(async id => {
      try { extraQuestions.value[id] = await getAdminQuestion(id); } catch { /* paper detail mapping remains as fallback */ }
    }));
    baseline.value = snapshot();
  } catch (e) {
    paper.value = null;
    loadError.value = e instanceof Error ? e.message : '加载试卷失败';
  } finally {
    loading.value = false;
  }
}
async function save() {
  if (!paper.value) return;
  if (selectedIds.value.length === 0) { ElMessage.warning('至少加入一道题'); return; }
  if (form.value.passScore > scoreTotal.value) { ElMessage.warning('及格线不能高于卷面满分'); return; }
  saving.value = true;
  try {
    await saveAdminPaper(paper.value.id, {
      ...form.value,
      totalScore: scoreTotal.value,
      questions: selectedIds.value.map(questionId => ({ questionId, score: scores[questionId] || 10 }))
    });
    ElMessage.success('试卷已保存');
    baseline.value = snapshot();
    await router.push('/admin/papers');
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
function goBack() { void router.push('/admin/papers'); }

onBeforeRouteLeave(async () => {
  if (!dirty.value) return true;
  try {
    await ElMessageBox.confirm('还有未保存的改动，离开后这些修改会丢失。', '未保存的改动', {
      confirmButtonText: '放弃修改并离开', cancelButtonText: '继续编辑', type: 'warning'
    });
    return true;
  } catch { return false; }
});
function onBeforeUnload(event: BeforeUnloadEvent) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = '';
}
onMounted(() => { void load(); window.addEventListener('beforeunload', onBeforeUnload); });
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload));
</script>

<style scoped>
.editor-page { max-width: 1180px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 140px; }
.editor-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-text); letter-spacing: .1em; }
.editor-head h2 { font-size: clamp(28px, 3.3vw, 42px); letter-spacing: -.06em; margin: 8px 0 5px; }
.editor-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.head-actions { display: flex; gap: 6px; flex-shrink: 0; }
.editor-grid { display: grid; grid-template-columns: .8fr 1.1fr 1.1fr; gap: 12px; align-items: start; }
.meta-card, .picked-card, .bank-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 15px; box-shadow: var(--shadow-soft); }
.meta-card h2, .section-head h2 { font-size: var(--fs-body); margin: 0 0 10px; white-space: nowrap; }
.meta-row { display: flex; gap: 8px; flex-wrap: wrap; }
.meta-row .el-form-item { flex: 1; min-width: 80px; }
.readonly-score { display: flex; flex-direction: column; gap: 1px; min-height: 36px; justify-content: center; }
.readonly-score strong { font-family: var(--mono); font-size: 18px; color: var(--ink); line-height: 1.1; }
.readonly-score span { font-size: var(--fs-caption); color: var(--muted); }
.summary { margin-top: 8px; padding: 10px; background: var(--yellow-soft); border-radius: 8px; font-size: var(--fs-helper); }
.summary strong { font-family: var(--mono); font-size: 18px; color: var(--coral-text); margin: 0 2px; }
.summary p { margin: 4px 0 0; color: var(--ink-2); line-height: 1.6; font-size: var(--fs-caption); }
.section-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
.section-head .el-input { flex: 1 1 140px; min-width: 0; }
.section-head > span { font-size: var(--fs-2xs); color: var(--muted); white-space: nowrap; }
.picked-card, .bank-card { max-height: 620px; overflow: auto; }
.picked-row, .bank-row { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid var(--line); }
.order { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); width: 20px; }
.score-field { display: flex; align-items: center; gap: 3px; flex: none; }
.score-input { width: 72px; flex: none; }
.score-unit { font-size: var(--fs-caption); color: var(--muted); }
.picked-row > div:nth-child(2), .bank-row > div { flex: 1; min-width: 0; }
.picked-row strong, .bank-row strong { display: block; font-size: var(--fs-helper); line-height: 1.5; }
.picked-row small, .bank-row small { display: block; font-size: var(--fs-caption); color: var(--muted); margin-top: 2px; }
.row-actions { display: flex; gap: 0; flex-wrap: wrap; }
.bank-list { max-height: 520px; overflow: auto; }
@media (max-width: 1000px) { .editor-grid { grid-template-columns: 1fr 1fr; } .bank-card { grid-column: 1 / -1; } }
@media (max-width: 760px) { .editor-head { flex-direction: column; align-items: flex-start; } .editor-grid { grid-template-columns: 1fr; } .bank-card { grid-column: auto; } .picked-row { flex-wrap: wrap; } }
</style>
