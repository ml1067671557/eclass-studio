<template>
  <section class="records-page">
    <header class="page-head">
      <div><span class="kicker">学生空间 · 学习记录</span><h2>按知识点，看自己练过什么。</h2><p>作答次数、正确率、错题和最近一次练习。</p></div>
      <el-button @click="load">刷新</el-button>
    </header>
    <div class="record-list" v-loading="loading">
      <article v-for="r in records" :key="r.id" class="record-card">
        <div class="record-top">
          <div><span class="period">{{ r.period || '历史' }}</span><h3>{{ r.name }}</h3><p>{{ r.module || '知识点' }} · 最近 {{ r.lastPracticedAt ? format(r.lastPracticedAt) : '未练习' }}</p></div>
          <div class="record-stats"><strong>{{ r.correctRate }}%</strong><span>{{ r.attempts }} 次作答 · 错 {{ r.wrong }}</span></div>
        </div>
        <div class="record-bar"><i :style="{ width: r.correctRate + '%' }"></i></div>
        <div class="record-actions">
          <el-button link type="primary" @click="toggle(r)">{{ expanded === r.id ? '收起作答记录' : '看作答记录' }}</el-button>
          <el-button link @click="practice(r)">继续练习</el-button>
        </div>
        <div v-if="expanded === r.id" class="answers" v-loading="answerLoading">
          <div v-for="a in answers" :key="a.id" class="answer-row">
            <span :class="['answer-mark', a.correct ? 'ok' : 'no']">{{ a.correct ? '对' : '错' }}</span>
            <div><strong>{{ a.stem }}</strong><small>我的答案 {{ a.selected.join('、') || '未作答' }} · 正确答案 {{ a.correctAnswers.join('、') }} · {{ format(a.createdAt) }}</small></div>
          </div>
          <el-empty v-if="!answerLoading && answers.length === 0" description="这个知识点还没有作答记录" :image-size="50" />
        </div>
      </article>
      <el-empty v-if="!loading && records.length === 0" description="还没有学习记录，先做一组练习" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getAnswerRecords, getLearningRecords, type AnswerRecord, type KnowledgeRecord } from '@/api/student';
const router = useRouter();
const records = ref<KnowledgeRecord[]>([]); const answers = ref<AnswerRecord[]>([]);
const loading = ref(false); const answerLoading = ref(false); const expanded = ref<number | null>(null);
async function load() {
  loading.value = true;
  try { records.value = await getLearningRecords(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载学习记录失败'); }
  finally { loading.value = false; }
}
async function toggle(r: KnowledgeRecord) {
  if (expanded.value === r.id) { expanded.value = null; return; }
  expanded.value = r.id; answers.value = []; answerLoading.value = true;
  try { answers.value = await getAnswerRecords(r.id); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载作答记录失败'); }
  finally { answerLoading.value = false; }
}
function practice(r: KnowledgeRecord) { void router.push({ name: 'student-practice', query: { mode: 'NODE', knowledgePointId: r.id, knowledgePointName: r.name } }); }
function format(v: string) { return new Date(v).toLocaleDateString('zh-CN'); }
onMounted(load);
</script>

<style scoped>
.records-page { max-width: 960px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(27px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.record-list { display: flex; flex-direction: column; gap: 8px; }
.record-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; box-shadow: var(--shadow-soft); }
.record-top { display: flex; justify-content: space-between; gap: 12px; }
.period { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.record-top h3 { font-size: 14px; margin: 3px 0; }
.record-top p { font-size: var(--fs-2xs); color: var(--muted); margin: 0; }
.record-stats { text-align: right; flex-shrink: 0; }
.record-stats strong { display: block; font-family: var(--mono); font-size: 24px; }
.record-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.record-bar { height: 5px; background: var(--bg); border-radius: 99px; overflow: hidden; margin-top: 10px; }
.record-bar i { display: block; height: 100%; background: var(--teal); border-radius: 99px; }
.record-actions { display: flex; gap: 8px; margin-top: 5px; }
.answers { border-top: 1px dashed var(--line); margin-top: 8px; padding-top: 8px; }
.answer-row { display: flex; gap: 8px; padding: 7px 0; border-top: 1px solid var(--line); }
.answer-row:first-child { border-top: 0; }
.answer-mark { flex-shrink: 0; width: 20px; height: 20px; border-radius: 6px; display: grid; place-items: center; font-size: var(--fs-2xs); background: var(--teal-soft); color: var(--teal-text); }
.answer-mark.no { background: var(--coral-soft); color: var(--coral-dark); }
.answer-row > div { min-width: 0; }
.answer-row strong { display: block; font-size: var(--fs-caption); line-height: 1.5; }
.answer-row small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .record-top { flex-direction: column; } .record-stats { text-align: left; } }
</style>