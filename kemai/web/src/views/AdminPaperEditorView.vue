<template>
  <section class="editor-page" v-loading="loading">
    <header class="editor-head">
      <div><span class="kicker">管理员 · 试卷编辑</span><h1>把一套卷，真正选出来。</h1><p>先定卷面，再选题；保存后学生端立即可用。</p></div>
      <div class="head-actions"><el-button @click="router.push('/admin/papers')">返回</el-button><el-button type="primary" :loading="saving" @click="save">保存试卷</el-button></div>
    </header>

    <div v-if="paper" class="editor-grid">
      <section class="meta-card">
        <h2>卷面设置</h2>
        <el-form label-position="top">
          <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
          <el-form-item label="说明"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
          <div class="meta-row"><el-form-item label="时长"><el-input-number v-model="form.durationMinutes" :min="5" :max="120" /></el-form-item><el-form-item label="满分"><el-input-number v-model="form.totalScore" :min="10" :max="300" /></el-form-item><el-form-item label="及格线"><el-input-number v-model="form.passScore" :min="1" :max="300" /></el-form-item></div>
          <el-form-item label="绑定班级（可选）"><el-select v-model="form.classId" clearable placeholder="不绑定则全年级可见" style="width:100%"><el-option v-for="c in classes" :key="c.id" :label="c.name" :value="c.id" /></el-select></el-form-item>
        </el-form>
        <div class="summary"><strong>{{ selectedIds.length }}</strong> 题 · 合计 {{ scoreTotal }} 分</div>
      </section>

      <section class="picked-card">
        <div class="section-head"><h2>卷面题目</h2><span>按顺序出题</span></div>
        <article v-for="(id, i) in selectedIds" :key="id" class="picked-row">
          <span class="order">{{ String(i + 1).padStart(2, '0') }}</span>
          <div><strong>{{ questionMap.get(id)?.stem || '题目 ' + id }}</strong><small>{{ questionMap.get(id)?.type }} · {{ questionMap.get(id)?.knowledgePoints?.[0]?.name || '未关联知识点' }}</small></div>
          <el-input-number v-model="scores[id]" :min="1" :max="100" size="small" class="score-input" />
          <div class="row-actions"><el-button link :disabled="i === 0" @click="move(i, -1)">上移</el-button><el-button link :disabled="i === selectedIds.length - 1" @click="move(i, 1)">下移</el-button><el-button link type="danger" @click="remove(id)">移除</el-button></div>
        </article>
        <el-empty v-if="selectedIds.length === 0" description="从右侧题库加入题目" :image-size="60" />
      </section>

      <section class="bank-card">
        <div class="section-head"><h2>题库</h2><el-input v-model="keyword" size="small" clearable placeholder="搜索题干" /></div>
        <div class="bank-list">
          <article v-for="q in filteredQuestions" :key="q.id" class="bank-row">
            <div><strong>{{ q.stem }}</strong><small>{{ typeText(q.type) }} · {{ q.reviewStatus }}</small></div>
            <el-button size="small" :disabled="selectedIds.includes(q.id)" @click="add(q.id)">{{ selectedIds.includes(q.id) ? '已加入' : '加入' }}</el-button>
          </article>
          <el-empty v-if="filteredQuestions.length === 0" description="没有匹配的已发布题目" :image-size="60" />
        </div>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getAdminPaper, listAdminQuestions, listClassOverview, saveAdminPaper, type AdminPaperDetail, type AdminQuestionView, type ClassOverview } from '@/api/admin';
const route = useRoute(); const router = useRouter();
const paper = ref<AdminPaperDetail | null>(null); const bank = ref<AdminQuestionView[]>([]); const selectedIds = ref<number[]>([]);
const loading = ref(false); const saving = ref(false); const keyword = ref('');
const form = ref({ title: '', description: '', durationMinutes: 20, totalScore: 100, passScore: 60, classId: null as number | null });
const classes = ref<ClassOverview[]>([]);
const scores = reactive<Record<number, number>>({});
const questionMap = computed(() => new Map(bank.value.map(q => [q.id, q])));
const scoreTotal = computed(() => selectedIds.value.reduce((sum, id) => sum + (scores[id] || 10), 0));
const filteredQuestions = computed(() => bank.value.filter(q => !keyword.value || q.stem.includes(keyword.value)).slice(0, 40));
function typeText(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type; }
function add(id: number) { if (!selectedIds.value.includes(id)) selectedIds.value.push(id); }
function remove(id: number) { selectedIds.value = selectedIds.value.filter(x => x !== id); }
function move(index: number, delta: number) { const next = [...selectedIds.value]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; selectedIds.value = next; }
async function load() {
  loading.value = true;
  try {
    paper.value = await getAdminPaper(Number(route.params.id));
    form.value = { title: paper.value.title, description: paper.value.description || '', durationMinutes: paper.value.duration_minutes, totalScore: paper.value.total_score, passScore: paper.value.pass_score, classId: paper.value.class_id || null };
    classes.value = await listClassOverview();
    selectedIds.value = paper.value.questions.map(q => q.question_id);
    paper.value.questions.forEach(q => { scores[q.question_id] = q.score; });
    bank.value = (await listAdminQuestions({ status: 'PUBLISHED', page: 1, size: 100 })).items;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载试卷失败'); }
  finally { loading.value = false; }
}
async function save() {
  if (!paper.value) return;
  if (selectedIds.value.length === 0) { ElMessage.warning('至少加入一道题'); return; }
  saving.value = true;
  try {
    await saveAdminPaper(paper.value.id, {
      ...form.value,
      totalScore: scoreTotal.value,
      questions: selectedIds.value.map(questionId => ({ questionId, score: scores[questionId] || 10 }))
    });
    ElMessage.success('试卷已保存');
    await router.push('/admin/papers');
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
onMounted(load);
</script>

<style scoped>
.editor-page { max-width: 1180px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 140px; }
.editor-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .1em; }
.editor-head h1 { font-size: clamp(28px, 3.3vw, 42px); letter-spacing: -.06em; margin: 8px 0 5px; }
.editor-head p { font-size: 11px; color: var(--muted); margin: 0; }
.head-actions { display: flex; gap: 6px; }
.editor-grid { display: grid; grid-template-columns: .8fr 1.1fr 1.1fr; gap: 12px; align-items: start; }
.meta-card, .picked-card, .bank-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 15px; box-shadow: var(--shadow-soft); }
.meta-card h2, .section-head h2 { font-size: 13px; margin: 0 0 10px; }
.meta-row { display: flex; gap: 8px; flex-wrap: wrap; }
.meta-row .el-form-item { flex: 1; min-width: 80px; }
.summary { margin-top: 8px; padding: 9px; background: var(--yellow-soft); border-radius: 8px; font-size: 10px; }
.summary strong { font-family: var(--mono); font-size: 20px; color: var(--coral); margin-right: 4px; }
.section-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
.section-head > span { font-size: var(--fs-2xs); color: var(--muted); }
.picked-card, .bank-card { max-height: 620px; overflow: auto; }
.picked-row, .bank-row { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid var(--line); }
.order { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); width: 20px; }
.score-input { width: 72px; flex: none; }
.picked-row > div:nth-child(2), .bank-row > div { flex: 1; min-width: 0; }
.picked-row strong, .bank-row strong { display: block; font-size: 10px; line-height: 1.5; }
.picked-row small, .bank-row small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.row-actions { display: flex; gap: 0; flex-wrap: wrap; }
.bank-list { max-height: 520px; overflow: auto; }
@media (max-width: 1000px) { .editor-grid { grid-template-columns: 1fr 1fr; } .bank-card { grid-column: 1 / -1; } }
@media (max-width: 760px) { .editor-head { flex-direction: column; align-items: flex-start; } .editor-grid { grid-template-columns: 1fr; } .bank-card { grid-column: auto; } }
</style>