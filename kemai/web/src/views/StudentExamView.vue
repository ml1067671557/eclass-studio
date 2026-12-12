<template>
  <section class="exam-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 阶段测验</span>
        <h2>安静做完这一组。</h2>
        <p>限时作答，交卷后统一看结果。时间到会自动交卷。</p>
      </div>
      <div v-if="session" :class="['timer', { urgent: remaining <= 60 }]">
        <span>剩余</span><strong>{{ timerText }}</strong>
      </div>
    </div>

    <section v-if="!session && !summary && history.length" class="history-card">
      <div class="review-head"><div><span class="kicker">考试记录</span><h3>上一次，错在哪。</h3></div><span class="history-count">{{ history.length }} 次</span></div>
      <article v-for="h in history.slice(0, 5)" :key="h.id" class="history-row"><div><strong>{{ h.paperTitle }}</strong><small>{{ formatTime(h.completedAt) }} · {{ h.total }} 题</small></div><span>{{ h.maxScore ? h.score + '/' + h.maxScore : h.accuracy + '%' }}</span></article>
    </section>

    <section v-if="!session && !summary" class="exam-intro">
      <div>
        <span class="kicker">阶段测验</span>
        <h3>{{ selectedPaper ? selectedPaper.title : '一组限时题，限时 ' + settings.durationMinutes + ' 分钟。' }}</h3>
        <p v-if="selectedPaper">{{ selectedPaper.description }} · 满分 {{ selectedPaper.totalScore }} · 及格 {{ selectedPaper.passScore }}</p>
        <p v-else>不显示即时对错，交卷后给出正确率。建议先想清楚再选。</p>
        <el-checkbox v-model="onlyPracticed" class="practiced-check">只考我已经练过的知识点</el-checkbox>
        <div v-if="papers.length && !onlyPracticed" class="paper-pick">
          <button v-for="paper in papers" :key="paper.id" :class="['paper-option', { active: selectedPaperId === paper.id }]" @click="selectedPaperId = paper.id">
            <strong>{{ paper.title }}</strong>
            <span>{{ paper.questionCount }} 题 · {{ paper.durationMinutes }} 分钟 · {{ paper.totalScore }} 分</span>
            <em v-if="paper.bestScore">最好 {{ paper.bestScore }} 分</em>
          </button>
        </div>
        <el-button type="primary" :loading="starting" @click="start">{{ onlyPracticed ? '开始已练知识点测验' : selectedPaper ? '开始这套卷' : '开始测验' }}</el-button>
      </div>
      <div class="intro-stats"><strong>{{ String(selectedPaper?.durationMinutes || settings.durationMinutes).padStart(2, '0') }}:00</strong><span>限时</span></div>
    </section>

    <section v-if="session && current" class="exam-question">
      <div class="exam-meta">
        <span>第 {{ index + 1 }} / {{ session.total }} 题</span>
        <el-progress :percentage="Math.round(index / session.total * 100)" :show-text="false" />
        <el-button link type="danger" @click="earlyFinish">提前交卷</el-button>
      </div>
      <div class="question-dots"><span v-for="n in session.total" :key="n" :class="{ active: n - 1 === index, done: n - 1 < index }"></span></div>
      <article class="question-card">
        <span class="type">{{ typeText(current.type) }}</span>
        <div v-if="current.material" class="material">{{ current.material }}</div>
        <h3>{{ current.stem }}</h3>
        <div v-if="current.imageFileIds?.length" class="question-images">
          <img v-for="id in current.imageFileIds" :key="id" :src="imageUrl(id)" alt="题目配图" loading="lazy" />
        </div>
        <div class="options">
          <button
            v-for="[key, label] in optionEntries"
            :key="key"
            :class="['option', { selected: selected.includes(key) }]"
            @click="pick(key)"
          >
            <span class="option-key">{{ key }}</span>
            <span class="option-content"><span>{{ label }}</span><span v-if="current.optionImageIds?.[key]?.length" class="option-images"><img v-for="id in current.optionImageIds[key]" :key="id" :src="imageUrl(id)" alt="选项配图" loading="lazy" /></span></span>
            <span v-if="selected.includes(key)" class="mark">✓</span>
          </button>
        </div>
        <div class="exam-actions">
          <span class="hint">交卷后不能再修改</span>
          <el-button type="primary" :loading="submitting" :disabled="!selected.length" @click="submit">
            {{ index + 1 >= session.total ? '交卷' : '下一题' }}
          </el-button>
        </div>
      </article>
    </section>

    <section v-if="summary" class="score-card">
      <span class="kicker">测验完成</span>
      <h3>{{ summary.maxScore ? summary.score + ' / ' + summary.maxScore : summary.correct + ' / ' + summary.total }}</h3>
      <p v-if="summary.maxScore">卷面得分 · 正确率 {{ summary.accuracy }}% · {{ summary.score >= Math.round(summary.maxScore * 0.6) ? '通过' : '未通过' }}（及格线 60%）</p>
      <p v-else>正确率 {{ summary.accuracy }}% · 已作答 {{ summary.answered }} 题 · 未作答 {{ summary.unanswered }} 题 · {{ summary.accuracy >= settings.passScore ? '通过' : '未通过' }}（及格线 {{ settings.passScore }}%）</p>
      <div v-if="summary.knowledgePoints?.length" class="kp-performance">
        <div class="kp-head"><strong>知识点表现</strong><span>题目数 · 正确率</span></div>
        <div v-for="kp in summary.knowledgePoints" :key="kp.name" class="kp-row"><span>{{ kp.name }}</span><small>{{ kp.correctCount }}/{{ kp.questionCount }} 题</small><strong>{{ kp.accuracy }}%</strong></div>
      </div>
      <div class="score-actions">
        <el-button type="primary" @click="restart">再测一次</el-button>
        <el-button @click="goWrong">去看错题</el-button>
      </div>
    </section>

    <section v-if="summary?.review?.length" class="review-card">
      <div class="review-head">
        <div><span class="kicker">逐题复盘</span><h3>错在哪，现在看清楚。</h3></div>
        <el-switch v-model="onlyWrong" active-text="只看错题" />
      </div>
      <article v-for="item in reviewItems" :key="item.questionId" class="review-item" :class="{ wrong: !item.correct }">
        <div class="review-meta"><span>{{ String(item.position).padStart(2, '0') }}</span><span>{{ typeText(item.type) }}</span><el-tag :type="item.correct ? 'success' : 'danger'" size="small">{{ item.correct ? '答对' : '答错' }}</el-tag></div>
        <p class="review-stem">{{ item.stem }}</p>
        <div class="review-answers"><span>我的答案 <strong>{{ item.selected.join('、') || '未作答' }}</strong></span><span>正确答案 <strong>{{ item.correctAnswers.join('、') }}</strong></span></div>
        <details><summary>看解析</summary><ExplanationText :text="item.explanation" /></details>
      </article>
      <el-empty v-if="reviewItems.length === 0" description="这次全部答对，没有错题" :image-size="60" />
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import ExplanationText from '@/components/ExplanationText.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  completeSession, getActiveSession, getExamHistory, getExamSettings, getPapers, startPaper, startPractice, submitAnswer,
  type ExamHistory,
  type ExamSettings, type PaperView, type PracticeSessionView, type QuestionCard, type SessionSummary
} from '@/api/student';

const router = useRouter();
const session = ref<PracticeSessionView | null>(null);
const summary = ref<SessionSummary | null>(null);
const settings = ref<ExamSettings>({ questionCount: 5, durationMinutes: 20, passScore: 60 });
const papers = ref<PaperView[]>([]);
const history = ref<ExamHistory[]>([]);
const selectedPaperId = ref<number | null>(null);
const onlyPracticed = ref(false);
const index = ref(0);
const selected = ref<string[]>([]);
const starting = ref(false);
const submitting = ref(false);
const remaining = ref(0);
const onlyWrong = ref(true);
let timer: ReturnType<typeof setInterval> | undefined;
let startedAt = Date.now();

const current = computed<QuestionCard | null>(() => session.value?.questions[index.value] || null);
const optionEntries = computed(() => Object.entries(current.value?.options || {}));
const timerText = computed(() => {
  const min = Math.floor(remaining.value / 60);
  const sec = remaining.value % 60;
  return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
});
const isMultiple = computed(() => current.value?.type === 'MULTIPLE_CHOICE');
const selectedPaper = computed(() => papers.value.find(p => p.id === selectedPaperId.value) || null);
const reviewItems = computed(() => {
  const list = summary.value?.review || [];
  return onlyWrong.value ? list.filter(item => !item.correct) : list;
});

async function start() {
  starting.value = true;
  try {
    session.value = onlyPracticed.value
      ? await startPractice(settings.value.questionCount, 'QUIZ', undefined, settings.value.durationMinutes, undefined, undefined, true)
      : selectedPaper.value
        ? await startPaper(selectedPaper.value.id)
        : await startPractice(settings.value.questionCount, 'QUIZ', undefined, settings.value.durationMinutes);
    summary.value = null;
    const answered = session.value.answeredCount || 0;
    if (answered >= session.value.total) { index.value = Math.max(0, session.value.total - 1); await finish(); return; }
    index.value = answered;
    selected.value = [];
    startedAt = Date.now();
    startTimer();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '开始测验失败');
  } finally {
    starting.value = false;
  }
}

function startTimer() {
  if (timer) clearInterval(timer);
  const deadline = session.value?.deadlineAt
    ? new Date(session.value.deadlineAt).getTime()
    : Date.now() + settings.value.durationMinutes * 60 * 1000;
  const tick = () => {
    remaining.value = Math.max(0, Math.round((deadline - Date.now()) / 1000));
    if (remaining.value <= 0) {
      clearInterval(timer);
      void finish();
    }
  };
  tick();
  timer = setInterval(tick, 1000);
}

function pick(key: string) {
  if (!current.value) return;
  if (isMultiple.value) {
    selected.value = selected.value.includes(key)
      ? selected.value.filter(k => k !== key)
      : [...selected.value, key];
  } else {
    selected.value = [key];
  }
}

async function submit() {
  if (!session.value || !current.value || !selected.value.length) return;
  submitting.value = true;
  try {
    const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    await submitAnswer(session.value.sessionId, current.value.id, selected.value, duration);
    if (index.value + 1 >= session.value.total) {
      await finish();
    } else {
      index.value += 1;
      selected.value = [];
      startedAt = Date.now();
    }
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '提交失败');
  } finally {
    submitting.value = false;
  }
}

async function finish() {
  if (!session.value || summary.value) return;
  try {
    summary.value = await completeSession(session.value.sessionId);
    session.value = null;
    if (timer) clearInterval(timer);
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '交卷失败');
  }
}

async function earlyFinish() {
  try {
    await ElMessageBox.confirm('还有题目未作答，确定提前交卷吗？交卷后不能修改。', '提前交卷', { confirmButtonText: '交卷', cancelButtonText: '继续答题' });
    await finish();
  } catch { /* cancel */ }
}
function restart() {
  summary.value = null;
  session.value = null;
  selected.value = [];
  remaining.value = 0;
  void start();
}

function goWrong() {
  void router.push({ name: 'student-review' });
}

function formatTime(v: string) { return new Date(v).toLocaleDateString('zh-CN'); }
function imageUrl(id: number) { return '/kemai/api/v1/files/public/' + id; }
function typeText(type: string) {
  return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料题' }[type] || type;
}

onMounted(async () => {
  try {
    settings.value = await getExamSettings();
    papers.value = await getPapers();
    history.value = await getExamHistory();
    if (papers.value.length) selectedPaperId.value = papers.value[0].id;
    const active = await getActiveSession('QUIZ');
    if (active && active.total > 0) {
      session.value = active;
      index.value = Math.min(active.answeredCount || 0, active.total - 1);
      startTimer();
    } else {
      remaining.value = settings.value.durationMinutes * 60;
    }
  } catch {
    remaining.value = settings.value.durationMinutes * 60;
  }
});
onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<style scoped>
.exam-page { max-width: 980px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.timer { display: flex; align-items: baseline; gap: 6px; color: var(--muted); }
.timer span { font-size: var(--fs-2xs); }
.timer strong { font-family: var(--mono); font-size: 22px; color: var(--ink); }
.timer.urgent strong { color: var(--coral-text); }
.history-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; margin-top: 12px; box-shadow: var(--shadow-soft); }
.history-count { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); }
.history-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 7px 0; border-top: 1px solid var(--line); }
.history-row strong { display: block; font-size: var(--fs-caption); }
.history-row small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.history-row > span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--teal-text); }
.practiced-check { margin: 6px 0 4px; font-size: var(--fs-helper); }
.paper-pick { display: flex; flex-direction: column; gap: 6px; margin: 12px 0; max-width: 430px; }
.paper-option { text-align: left; border: 1px solid var(--line); background: #fff; border-radius: 11px; padding: 9px 11px; font: inherit; color: var(--ink); cursor: pointer; }
.paper-option.active { border-color: var(--coral); background: #fff7f2; }
.paper-option strong { display: block; font-size: var(--fs-body); }
.paper-option span { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.paper-option em { display: block; font-style: normal; font-size: var(--fs-2xs); color: var(--teal-text); margin-top: 2px; }
.exam-intro { display: flex; justify-content: space-between; gap: 16px; background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 24px; margin-top: 12px; box-shadow: var(--shadow-soft); }
.exam-intro h3 { font-size: 23px; letter-spacing: -.04em; margin: 8px 0; }
.exam-intro p { font-size: var(--fs-caption); line-height: 1.8; color: var(--muted); max-width: 34em; margin: 0 0 16px; }
.intro-stats { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; }
.intro-stats strong { font-family: var(--mono); font-size: 30px; letter-spacing: -.04em; }
.intro-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.exam-question { margin-top: 16px; }
.question-dots { display: flex; gap: 5px; margin: -2px 0 12px; }
.question-dots span { width: 7px; height: 7px; border-radius: 50%; background: var(--line); }
.question-dots span.done { background: var(--teal); }
.question-dots span.active { background: var(--coral); }
.exam-meta { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; font-size: var(--fs-2xs); color: var(--muted); }
.exam-meta .el-progress { flex: 1; }
.question-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: clamp(18px, 3vw, 28px); box-shadow: var(--shadow-soft); }
.type { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.question-card h3 { font-size: clamp(18px, 2.2vw, 24px); line-height: 1.55; margin: 12px 0 16px; }
.material { margin-top: 12px; padding: 12px 14px; border-left: 2px solid var(--coral); background: var(--coral-soft); font-size: var(--fs-body); line-height: 1.8; color: #6d5f57; border-radius: 0 10px 10px 0; }
.option-content { flex: 1; min-width: 0; }
.option-images { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 5px; }
.option-images img { max-width: 100%; max-height: 120px; border-radius: 6px; object-fit: contain; }
.question-images { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 12px; }
.question-images img { max-width: 100%; max-height: 280px; border-radius: 10px; border: 1px solid var(--line); object-fit: contain; background: #fff; }
.options { display: flex; flex-direction: column; gap: 7px; }
.option { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; font-size: var(--fs-body); color: var(--ink-2); }
.option:hover { border-color: var(--coral); }
.option.selected { border-color: var(--coral); background: var(--coral-soft); }
.option-key { width: 22px; height: 22px; display: grid; place-items: center; border-radius: 7px; background: var(--bg); font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); flex: none; }
.mark { margin-left: auto; color: var(--coral-text); }
.exam-actions { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; }
.hint { font-size: var(--fs-2xs); color: var(--muted); }
.review-card { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px; box-shadow: var(--shadow-soft); margin-top: 14px; }
.review-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 10px; margin-bottom: 10px; }
.review-head h3 { font-size: 17px; margin: 4px 0 0; }
.review-item { border-top: 1px solid var(--line); padding: 10px 0; }
.review-meta { display: flex; align-items: center; gap: 7px; font-size: var(--fs-2xs); color: var(--muted); }
.review-meta span:first-child { font-family: var(--mono); color: var(--coral-text); }
.review-stem { font-size: var(--fs-body); line-height: 1.6; margin: 6px 0; }
.review-answers { display: flex; gap: 14px; flex-wrap: wrap; font-size: var(--fs-2xs); color: var(--muted); }
.review-answers strong { color: var(--ink); margin-left: 2px; }
.review-item.wrong .review-answers strong:last-child { color: var(--teal-text); }
.review-item details { margin-top: 6px; font-size: var(--fs-2xs); color: var(--muted); }
.review-item details summary { cursor: pointer; color: var(--teal-text); }
.review-item details p { line-height: 1.7; margin: 4px 0 0; }
.kp-performance { margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--line); }
.kp-head { display: flex; justify-content: space-between; align-items: baseline; font-size: var(--fs-2xs); color: var(--muted); margin-bottom: 5px; }
.kp-head strong { color: var(--ink); font-size: var(--fs-helper); }
.kp-row { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-top: 1px solid var(--line); font-size: var(--fs-caption); }
.kp-row span { flex: 1; min-width: 0; }
.kp-row small { color: var(--muted); font-size: var(--fs-2xs); }
.kp-row strong { font-family: var(--mono); color: var(--teal-text); font-size: var(--fs-helper); }
.score-card { margin-top: 18px; background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 28px; box-shadow: var(--shadow-soft); }
.score-card h3 { font-size: 42px; letter-spacing: -.05em; margin: 8px 0; }
.score-card p { font-size: var(--fs-caption); color: var(--muted); }
.score-actions { display: flex; gap: 7px; margin-top: 16px; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .exam-intro { flex-direction: column; }
  .intro-stats { align-items: flex-start; }
  .exam-actions { align-items: flex-start; flex-direction: column; gap: 8px; }
}
</style>