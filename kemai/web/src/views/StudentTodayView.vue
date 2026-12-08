<template>
  <section class="student-page">
    <div class="page-head">
      <div>
        <span class="kicker">{{ practiceOnly ? '学生空间 · 专项练习' : '学生空间 · 今天' }}</span>
        <h2>{{ practiceOnly ? practiceTitle : (today?.displayName || '同学') + '，今天走一小步。' }}</h2>
        <p>{{ practiceOnly ? '只围绕这一个目标，连续练几题，练完再复盘。' : '一组题、几分钟，先把今天的学习变成证据。' }}</p>
      </div>
      <div class="head-actions">
        <el-button v-if="practiceOnly" @click="router.push({ name: 'student-knowledge' })">返回知识点</el-button>
        <el-button v-else-if="!session && !summary" type="primary" :loading="starting" @click="start()">开始今日练习 · 5 题 · 约 8 分钟</el-button>
      </div>
    </div>

    <div v-if="today && !practiceOnly" class="route-strip">
      <div class="route-station" :class="{ done: !!session || !!summary, active: false }"><span>01</span><div><strong>读材料</strong><small>先看一道材料题</small></div></div>
      <div class="route-line"></div>
      <div class="route-station" :class="{ active: !!session && !summary, done: !!summary }"><span>02</span><div><strong>做 5 题</strong><small>{{ session ? (index + 1) + ' / ' + session.total : '一组短练习' }}</small></div></div>
      <div class="route-line"></div>
      <div class="route-station" :class="{ active: !!summary }"><span>03</span><div><strong>复盘</strong><small>看错题与解析</small></div></div>
      <div class="route-time">预计 {{ estimatedMinutes }} 分钟</div>
    </div>

    <section v-if="!practiceOnly && !session && !summary && goals.length" class="goal-strip">
      <div class="goal-copy">
        <span class="kicker">家长约定</span>
        <h3>{{ goals[0].parentName || '家长' }}想和你约 {{ goals[0].targetQuestions }} 题</h3>
        <p>{{ goals[0].focusNote || '这一周，一起把节奏走稳。' }} · 已完成 {{ goals[0].actualQuestions }} 题</p>
      </div>
      <div v-if="goals[0].status === 'PROPOSED'" class="goal-actions">
        <el-button type="primary" size="small" @click="acceptGoal(goals[0])">接受</el-button>
        <el-button size="small" @click="adjustGoal(goals[0])">调低 2 题</el-button>
      </div>
      <el-tag v-else type="success" effect="plain">{{ goalStatus(goals[0].status) }}</el-tag>
    </section>

    <div v-if="!practiceOnly && !session && !summary && today" class="today-stats">
      <div><strong>{{ today.attempts }}</strong><span>今天作答</span></div>
      <div><strong>{{ today.accuracy }}%</strong><span>今天正确率</span></div>
      <div><strong>{{ today.wrong }}</strong><span>待复习错题</span></div>
    </div>

    <section v-if="loadError && !practiceOnly" class="load-error">
      <strong>今天的学习暂时加载失败</strong>
      <span>{{ loadError }}</span>
      <el-button type="primary" @click="refresh">重新加载</el-button>
    </section>

    <div v-if="!practiceOnly && today?.planBlocks" class="plan-blocks">
      <button class="plan-block" :disabled="!(today.planBlocks.review)" @click="start('review')"><strong>{{ today.planBlocks.review || 0 }}</strong><span>到期复习</span></button>
      <button class="plan-block" :disabled="!(today.planBlocks.weak)" @click="start('weak')"><strong>{{ today.planBlocks.weak || 0 }}</strong><span>薄弱巩固</span></button>
      <button class="plan-block" :disabled="!(today.planBlocks.new)" @click="start('new')"><strong>{{ today.planBlocks.new || 0 }}</strong><span>新题</span></button>
      <small>今日计划会优先消化到期错题，再用新题补足。</small>
    </div>

    <section v-if="session && current" class="practice">
      <div class="practice-meta">
        <span class="kicker">{{ resumed ? '继续上次' : '练习中' }} · {{ index + 1 }} / {{ session.total }}</span>
        <el-progress :percentage="Math.round(((index + (feedback ? 1 : 0)) / session.total) * 100)" :show-text="false" />
      </div>

      <article class="question-card">
        <div class="question-type">{{ typeText(current.type) }}</div>
        <div v-if="current.material" class="material">{{ current.material }}</div>
        <h3>{{ current.stem }}</h3>
        <div v-if="current.imageFileIds?.length" class="question-images">
          <img v-for="id in current.imageFileIds" :key="id" :src="imageUrl(id)" alt="题目配图" loading="lazy" />
        </div>
        <div class="options">
          <button
            v-for="[key, label] in optionEntries"
            :key="key"
            :class="['option', { selected: selected.includes(key), correct: feedback && feedback.correctAnswers.includes(key), wrong: feedback && selected.includes(key) && !feedback.correctAnswers.includes(key) }]"
            @click="pick(key)"
          >
            <span class="option-key">{{ key }}</span>
            <span class="option-content"><span>{{ label }}</span><span v-if="current.optionImageIds?.[key]?.length" class="option-images"><img v-for="id in current.optionImageIds[key]" :key="id" :src="imageUrl(id)" alt="选项配图" loading="lazy" /></span></span>
            <span v-if="selected.includes(key)" class="option-mark">✓</span>
          </button>
        </div>

        <div v-if="feedback" :class="['feedback', feedback.correct ? 'ok' : 'no']">
          <strong>{{ feedback.correct ? '答对了' : '再想一步' }}</strong>
          <span v-if="!feedback.correct">正确答案：{{ feedback.correctAnswers.join('、') }}</span>
          <span v-if="feedback.examYear || feedback.examRegion" class="feedback-source">{{ [feedback.examYear ? feedback.examYear + ' 年' : '', feedback.examRegion].filter(Boolean).join(' · ') }}<template v-if="feedback.duplicateCount > 1"> · 收录 {{ feedback.duplicateCount }} 处</template></span>
          <ExplanationText :text="feedback.explanation" />
          <div v-if="feedback.knowledgeExtension" class="feedback-extension"><strong>知识拓展</strong><p>{{ feedback.knowledgeExtension }}</p></div>
        </div>

        <div class="practice-actions">
          <el-button v-if="!feedback" type="primary" :loading="submitting" @click="submit">提交答案</el-button>
          <el-button v-else type="primary" @click="next">{{ index + 1 >= session.total ? '查看结果' : '下一题' }}</el-button>
        </div>
      </article>
    </section>

    <section v-if="summary" class="result-card">
      <span class="kicker">练习完成</span>
      <h3>{{ summary.correct }} / {{ summary.total }} 题正确</h3>
      <p>正确率 {{ summary.accuracy }}%。错题已经进入待复习列表。</p>
      <div class="result-actions">
        <el-button @click="router.push({ name: 'student-review' })">看错题</el-button>
        <el-button @click="start()">再练一组</el-button>
        <el-button v-if="practiceOnly" @click="router.push({ name: 'student-knowledge' })">返回知识点</el-button>
        <el-button v-else @click="restart">回到今天</el-button>
      </div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ExplanationText from '@/components/ExplanationText.vue';
import { ElMessage } from 'element-plus';
import {
  completeSession, getActiveSession, getGoals, getToday, respondGoal, startPractice, submitAnswer,
  type AnswerResult, type PracticeSessionView, type QuestionCard, type SessionSummary, type StudentTodayView, type WeeklyGoal
} from '@/api/student';

const route = useRoute();
const router = useRouter();
const practiceOnly = computed(() => route.name === 'student-practice' || route.query.mode === 'NODE' || route.query.mode === 'REVIEW' || !!route.query.questionId);
const practiceTitle = computed(() => {
  if (route.query.mode === 'REVIEW') return '错题复习';
  const name = typeof route.query.knowledgePointName === 'string' ? route.query.knowledgePointName : '';
  if (name) return '专练：' + name;
  if (route.query.questionId) return '单题练习';
  return '知识点练习';
});
const today = ref<StudentTodayView | null>(null);
const goals = ref<WeeklyGoal[]>([]);
const startMode = ref<'DAILY' | 'REVIEW' | 'QUIZ' | 'NODE'>('DAILY');
const knowledgePointId = ref<number | undefined>();
const questionId = ref<number | undefined>();
const assignmentId = ref<number | undefined>();
const session = ref<PracticeSessionView | null>(null);
const summary = ref<SessionSummary | null>(null);
const index = ref(0);
const resumed = ref(false);
const selected = ref<string[]>([]);
const feedback = ref<AnswerResult | null>(null);
const loading = ref(false);
const starting = ref(false);
const submitting = ref(false);
const loadError = ref('');
let startedAt = Date.now();

const current = computed<QuestionCard | null>(() => session.value?.questions[index.value] || null);
const optionEntries = computed(() => Object.entries(current.value?.options || {}));
const isMultiple = computed(() => current.value?.type === 'MULTIPLE_CHOICE');
const estimatedMinutes = computed(() => Math.max(5, Math.ceil((today.value?.questions.length || 5) * 1.5)));

async function refresh() {
  loading.value = true;
  loadError.value = '';
  try {
    [today.value, goals.value] = await Promise.all([getToday(), getGoals()]);
  } catch (e) {
    today.value = null;
    loadError.value = e instanceof Error ? e.message : '加载今日学习失败';
    ElMessage.error(loadError.value);
  } finally {
    loading.value = false;
  }
}

async function start(block?: string) {
  starting.value = true;
  try {
    session.value = await startPractice(5, startMode.value, knowledgePointId.value, undefined, questionId.value, assignmentId.value, undefined, block);
    resumed.value = false;
    summary.value = null;
    const answered = session.value.answeredCount || 0;
    if (answered >= session.value.total) { index.value = Math.max(0, session.value.total - 1); await finishResume(); return; }
    index.value = answered;
    selected.value = [];
    feedback.value = null;
    startedAt = Date.now();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '开始练习失败');
  } finally {
    starting.value = false;
  }
}

async function acceptGoal(goal: WeeklyGoal) {
  try { await respondGoal(goal.id, 'ACCEPT'); ElMessage.success('约定已接受'); await refresh(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '接受失败'); }
}
async function adjustGoal(goal: WeeklyGoal) {
  try { await respondGoal(goal.id, 'ADJUST', Math.max(1, goal.targetQuestions - 2)); ElMessage.success('已调低目标'); await refresh(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '调整失败'); }
}
function goalStatus(status: string) { return { PROPOSED: '待回应', ACCEPTED: '已约定', COMPLETED: '已完成' }[status] || status; }

function pick(key: string) {
  if (feedback.value) return;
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
  if (!session.value || !current.value) return;
  if (selected.value.length === 0) {
    ElMessage.warning('先选一个答案');
    return;
  }
  submitting.value = true;
  try {
    const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    feedback.value = await submitAnswer(session.value.sessionId, current.value.id, selected.value, duration);
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '提交失败');
  } finally {
    submitting.value = false;
  }
}

async function finishResume() {
  if (!session.value) return;
  try {
    summary.value = await completeSession(session.value.sessionId);
    session.value = null;
    await refresh();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '结算失败'); }
}
async function next() {
  if (!session.value) return;
  if (index.value + 1 >= session.value.total) {
    try {
      summary.value = await completeSession(session.value.sessionId);
      session.value = null;
      await refresh();
    } catch (e) {
      ElMessage.error(e instanceof Error ? e.message : '结算失败');
    }
    return;
  }
  index.value += 1;
  selected.value = [];
  feedback.value = null;
  startedAt = Date.now();
}

function restart() {
  session.value = null;
  summary.value = null;
  feedback.value = null;
  selected.value = [];
  if (practiceOnly.value) {
    startMode.value = route.query.mode === 'REVIEW' ? 'REVIEW' : 'NODE';
    knowledgePointId.value = route.query.knowledgePointId ? Number(route.query.knowledgePointId) : undefined;
    questionId.value = route.query.questionId ? Number(route.query.questionId) : undefined;
    void start();
    return;
  }
  startMode.value = 'DAILY';
  void refresh();
}

function imageUrl(id: number) { return '/kemai/api/v1/files/public/' + id; }
function typeText(type: string) {
  return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料题' }[type] || type;
}

onMounted(async () => {
  if (route.name === 'student-practice' && !route.query.mode && !route.query.questionId && !route.query.assignmentId) {
    await router.replace({ name: 'student-knowledge' });
    return;
  }
  await refresh();
  if (route.query.mode === 'REVIEW') {
    startMode.value = 'REVIEW';
    await start();
  } else if (route.query.mode === 'NODE' && route.query.knowledgePointId) {
    startMode.value = 'NODE';
    knowledgePointId.value = Number(route.query.knowledgePointId);
    await start();
  } else if (route.query.questionId) {
    startMode.value = 'NODE';
    questionId.value = Number(route.query.questionId);
    await start();
  } else if (route.query.assignmentId) {
    assignmentId.value = Number(route.query.assignmentId);
    await start();
  } else {
    const active = await getActiveSession('DAILY');
    if (active && active.total > 0) {
      if (active.answeredCount >= active.total) { session.value = active; index.value = active.total - 1; await finishResume(); return; }
      session.value = active;
      index.value = active.answeredCount || 0;
      resumed.value = true;
      selected.value = [];
      feedback.value = null;
      startedAt = Date.now();
    }
  }
});
</script>

<style scoped>
.student-page { max-width: 1040px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: 11px; color: var(--muted); margin: 0; }
.head-actions { display: flex; gap: 7px; }
.today-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 16px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.today-stats > div { display: flex; flex-direction: column; gap: 2px; }
.today-stats strong { font-size: 26px; line-height: 1; letter-spacing: -.04em; }
.today-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.goal-strip { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 14px; padding: 12px 14px; border: 1px solid rgba(242,107,77,.2); background: #fff7f2; border-radius: 14px; }
.goal-copy h3 { font-size: 13px; margin: 4px 0; }
.goal-copy p { font-size: var(--fs-2xs); color: var(--muted); margin: 0; }
.goal-actions { display: flex; gap: 5px; flex-wrap: wrap; }
.route-strip { display: flex; align-items: center; gap: 8px; margin-top: 14px; padding: 10px 13px; background: #fff; border: 1px solid var(--line); border-radius: 13px; box-shadow: var(--shadow-soft); }
.route-station { flex: 1; display: flex; align-items: center; gap: 7px; min-width: 0; opacity: .55; }
.route-station > span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); }
.route-station strong { display: block; font-size: var(--fs-2xs); }
.route-station small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.route-station.active, .route-station.done { opacity: 1; }
.route-station.done > span { color: var(--teal); }
.route-line { width: 18px; height: 1px; background: var(--line); flex-shrink: 0; }
.route-time { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); white-space: nowrap; }
.recommend { margin-top: 14px; border: 1px solid rgba(242,107,77,.18); background: var(--yellow-soft); border-radius: 15px; padding: 12px 14px; }
.recommend-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 8px; }
.recommend-head > span:last-child { font-size: var(--fs-2xs); color: var(--muted); }
.recommend-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
.recommend-card { text-align: left; border: 1px solid rgba(128,109,97,.16); background: #fff; border-radius: 11px; padding: 9px 10px; cursor: pointer; font: inherit; color: var(--ink); transition: border-color .2s, transform .2s; }
.recommend-card:hover { border-color: var(--coral); transform: translateY(-1px); }
.recommend-card strong { display: block; font-size: 11px; }
.recommend-card span { display: block; font-size: var(--fs-2xs); color: var(--muted); line-height: 1.5; margin: 3px 0 6px; }
.recommend-card em { font-style: normal; font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); }
.today-board { display: grid; grid-template-columns: 1.1fr .9fr; gap: 12px; margin-top: 16px; }
.board-copy { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 22px; box-shadow: var(--shadow-soft); }
.board-copy h3 { font-size: clamp(20px, 2.3vw, 27px); line-height: 1.35; letter-spacing: -.04em; margin: 8px 0; }
.board-copy p { font-size: 10px; line-height: 1.7; color: var(--muted); margin: 0 0 16px; }
.preview-list { display: flex; flex-direction: column; gap: 7px; }
.preview-item { display: flex; gap: 9px; background: #fff; border: 1px solid var(--line); border-radius: 13px; padding: 9px 11px; }
.preview-item span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); padding-top: 2px; }
.preview-item p { font-size: 10px; line-height: 1.5; color: var(--muted); margin: 0; }
.load-error { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin: 14px 0; padding: 16px; background: #fff2ec; border: 1px solid #f5c6b8; border-radius: 14px; }
.load-error span { color: var(--muted); font-size: 13px; }
.plan-blocks { display: flex; align-items: center; gap: 18px; margin-top: 14px; padding: 12px 14px; border: 1px solid var(--line); border-radius: 14px; background: #fff; }
.plan-block { display: flex; align-items: baseline; gap: 5px; border: 0; background: transparent; padding: 4px 6px; border-radius: 8px; cursor: pointer; color: var(--ink); }
.plan-block:hover { background: var(--surface-2); }
.plan-block:disabled { cursor: default; opacity: .45; }
.plan-blocks strong { font-size: 20px; letter-spacing: -.03em; }
.plan-blocks span { font-size: 12px; color: var(--muted); }
.plan-blocks small { margin-left: auto; font-size: 11px; color: var(--muted-2); }
@media (max-width: 760px) { .plan-blocks { flex-wrap: wrap; gap: 10px 16px; } .plan-blocks small { flex-basis: 100%; margin-left: 0; } }
.practice { margin-top: 18px; }
.practice-meta { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.practice-meta .el-progress { flex: 1; }
.question-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: clamp(18px, 3vw, 28px); box-shadow: var(--shadow-soft); }
.question-type { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .08em; }
.material { margin-top: 12px; padding: 12px 14px; border-left: 2px solid var(--coral); background: var(--coral-soft); font-size: 14px; line-height: 1.8; color: #6d5f57; border-radius: 0 10px 10px 0; }
.question-card h3 { font-size: clamp(18px, 2.3vw, 25px); line-height: 1.55; letter-spacing: -.02em; margin: 12px 0 16px; white-space: pre-line; }
.question-images { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 12px; }
.question-images img { max-width: 100%; max-height: 300px; border-radius: 10px; border: 1px solid var(--line); object-fit: contain; background: #fff; }
.options { display: flex; flex-direction: column; gap: 7px; }
.option { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; text-align: left; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 11px 14px; font-size: 15px; color: var(--ink-2); }
.option:hover { border-color: var(--coral); }
.option.wrong { border-color: #d9583b; background: #fdeceb; }
.option.wrong .option-mark { color: #c04842; }
.option.selected { border-color: var(--coral); background: var(--coral-soft); }
.option.correct { border-color: var(--teal); background: var(--teal-soft, #e7f1ee); }
.option.wrong, .option.wrong.selected { border-color: #d9583b; background: #fdeceb; }
.option-content { flex: 1; min-width: 0; }
.option-images { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 5px; }
.option-images img { max-width: 100%; max-height: 120px; border-radius: 6px; object-fit: contain; }
.option-key { width: 22px; height: 22px; display: grid; place-items: center; border-radius: 7px; background: var(--bg); font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); flex: none; }
.option-mark { margin-left: auto; color: var(--coral); }
.feedback-source { font-family: var(--mono); color: var(--muted); font-size: var(--fs-2xs); }
.feedback-extension { border-top: 1px dashed var(--line); margin-top: 6px; padding-top: 6px; }
.feedback-extension strong { color: var(--teal); font-size: var(--fs-2xs); }
.feedback-extension p { margin: 2px 0 0; }
.feedback { margin-top: 14px; border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.feedback.ok { background: #e7f1ee; color: #2f6f68; }
.feedback.no { background: #fff1e9; color: #9d4a34; }
.feedback p { margin: 4px 0 0; line-height: 1.7; color: var(--muted); }
.practice-actions { display: flex; justify-content: flex-end; margin-top: 16px; }
@media (max-width: 760px) {
  .practice { padding-bottom: 82px; }
  .practice-actions { position: sticky; bottom: calc(60px + env(safe-area-inset-bottom)); z-index: 30; background: rgba(255,255,255,.96); margin: 16px -18px -18px; padding: 12px 18px; border-top: 1px solid var(--line); box-shadow: 0 -8px 20px rgba(36,39,51,.06); }
}
.result-card { margin-top: 18px; background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 28px; box-shadow: var(--shadow-soft); }
.result-card h3 { font-size: 28px; letter-spacing: -.04em; margin: 8px 0; }
.result-card p { font-size: 10px; color: var(--muted); }
.result-actions { display: flex; gap: 7px; margin-top: 16px; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .today-board { grid-template-columns: 1fr; }
  .recommend-list { grid-template-columns: 1fr; }
  .route-strip { flex-wrap: wrap; gap: 7px; }
  .route-station { flex: 1 1 30%; }
  .route-line { display: none; }
  .route-time { width: 100%; text-align: right; }
  .today-stats { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .today-stats strong { font-size: 22px; }
}
</style>