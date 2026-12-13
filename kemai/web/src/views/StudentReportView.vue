<template>
  <section class="report-page" v-loading="loading">
    <header class="report-head">
      <div>
        <span class="kicker">学生空间 · 学情</span>
        <h2>这一周，你的学习有迹可循。</h2>
        <p v-if="report">{{ report.displayName || '同学' }} · {{ report.className || '历史学习' }}</p>
      </div>
      <template v-if="!loadError">
        <el-button @click="router.push('/student/history')">看练习历史</el-button>
        <el-button @click="router.push('/student/records')">按知识点记录</el-button>
        <el-button @click="exportReport">导出报告</el-button>
      </template>
    </header>

    <AsyncState v-if="loadError" state="error" title="学情报告加载失败" :detail="loadError" retry-label="重新加载" @retry="load" />

    <template v-if="report">
      <div class="report-hero">
        <div v-if="report.totalAnswered === 0" class="hero-main empty">
          <span>还没有作答记录</span>
          <strong>今天先做一组</strong>
          <p>完成一组练习后，这里会出现正确率和知识掌握情况。</p>
          <el-button type="primary" @click="router.push('/student/today')">去今日练习</el-button>
        </div>
        <div v-else class="hero-main">
          <span>总正确率</span>
          <strong>{{ report.accuracy }}<small>%</small></strong>
          <p>共作答 {{ report.totalAnswered }} 题，答对 {{ report.totalCorrect }} 题。</p>
        </div>
        <div class="hero-stats">
          <div><strong>{{ report.streakDays }}</strong><span>连续学习天数</span></div>
          <div><strong>{{ report.weekAnswered }}</strong><span>本周作答</span></div>
          <div><strong>{{ report.activeDays }}</strong><span>本周活跃天数</span></div>
          <div><strong>{{ report.minutes < 1 ? '<1' : report.minutes }}</strong><span>本周学习分钟</span></div>
        </div>
      </div>

      <section v-if="report.goalTarget" class="goal-report">
        <div><span class="kicker">本周目标</span><strong>{{ report.goalActual }} / {{ report.goalTarget }} 题</strong><small>{{ report.goalStatus === 'PROPOSED' ? '等你的回应' : report.goalStatus === 'COMPLETED' ? '已完成' : '进行中' }}</small></div>
        <el-progress :percentage="Math.min(100, Math.round(report.goalActual / report.goalTarget * 100))" :stroke-width="8" :show-text="false" />
        <span class="retry-note">错题二次正确率 {{ report.retryTotal ? Math.round(report.retryCorrect / report.retryTotal * 100) : 0 }}%（{{ report.retryCorrect }}/{{ report.retryTotal }}）</span>
      </section>

      <div class="coverage-strip">
        <div><strong>{{ report.coveredKnowledgePoints }}</strong><span>覆盖知识点</span></div>
        <div><strong>{{ report.examCount }}</strong><span>已交卷考试</span></div>
        <div><strong>{{ report.examCount ? report.averageExamScore.toFixed(1) : '—' }}</strong><span>平均考试分</span></div>
        <div><strong>{{ report.unanswered }}</strong><span>考试未作答</span></div>
        <div><strong>{{ report.visibleMinutes }}</strong><span>可见学习分钟</span></div>
      </div>

      <div class="report-grid">
        <section class="river-card">
          <div class="card-head"><span>学习河流</span><small>最近 7 天</small></div>
          <div class="river">
            <div v-for="point in report.trend" :key="point.date" class="river-col">
              <span class="river-rate">{{ point.answered === 0 ? '—' : point.accuracy + '%' }}</span>
              <div class="river-track"><i :style="{ height: point.answered === 0 ? '6%' : Math.max(6, point.accuracy) + '%' }" :class="{ empty: point.answered === 0 }"></i></div>
              <span class="river-day">{{ weekday(point.date) }}</span>
            </div>
          </div>
          <p class="river-note">{{ report.weekAnswered === 0 ? '这周还没开始，今天先做一组。' : '本周答对 ' + report.weekCorrect + ' 题，继续把节奏走稳。' }}</p>
        </section>

        <section class="actions-card">
          <div class="card-head"><span>下一步</span><small>从一条开始</small></div>
          <button v-for="action in report.actions" :key="action.title" class="action" @click="router.push(action.route)">
            <div><strong>{{ action.title }}</strong><span>{{ action.detail }}</span></div>
            <em>→</em>
          </button>
        </section>
      </div>

      <section class="points-card">
        <div class="card-head"><span>知识点正确率</span><small>按实际作答统计</small></div>
        <p class="point-note">错题掌握 {{ report.masteredWrong }} / {{ report.totalWrong }} 道</p>
        <div v-if="report.knowledgePoints.length" class="point-list">
          <div v-for="point in report.knowledgePoints" :key="point.id" class="point-row">
            <div class="point-label"><strong>{{ point.name }}</strong><span>{{ point.status }} · 作答 {{ point.attempts }} 次</span></div>
            <div class="point-track"><i :style="{ width: point.correctRate + '%' }" :class="{ weak: point.correctRate < 55, mid: point.correctRate >= 55 && point.correctRate < 80 }"></i></div>
            <span class="point-rate">{{ point.correctRate }}%</span>
          </div>
        </div>
        <el-empty v-else description="还没有足够的作答数据" :image-size="70" />
      </section>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import { getStudentReport, type StudentReport } from '@/api/student';

const router = useRouter();
const loading = ref(false);
const loadError = ref('');
const report = ref<StudentReport | null>(null);

function weekday(date: string) {
  return ['日', '一', '二', '三', '四', '五', '六'][new Date(date + 'T00:00:00').getDay()];
}

function exportReport() { window.open('/kemai/api/v1/student/report/export.csv', '_blank'); }
async function load() {
  loading.value = true;
  loadError.value = '';
  try { report.value = await getStudentReport(); }
  catch (e) {
    report.value = null;
    loadError.value = e instanceof Error ? e.message : '加载学情报告失败';
  }
  finally { loading.value = false; }
}
onMounted(load);
</script>

<style scoped>
.report-page { max-width: 1040px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.report-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.report-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 8px; }
.report-head p { margin: 0; font-size: var(--fs-helper); color: var(--muted); }
.report-hero { display: flex; justify-content: space-between; gap: 20px; background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 22px; box-shadow: var(--shadow-soft); }
.hero-main { min-width: 220px; }
.hero-main > span { font-size: var(--fs-2xs); color: var(--muted); letter-spacing: .08em; }
.hero-main strong { display: block; font-family: var(--mono); font-size: clamp(52px, 7vw, 78px); line-height: 1; letter-spacing: -.08em; margin: 8px 0; color: var(--coral-text); }
.hero-main strong small { font-size: 24px; margin-left: 2px; }
.hero-main p { font-size: var(--fs-caption); color: var(--muted); margin: 0; }
.hero-main.empty { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.hero-main.empty > span { letter-spacing: normal; font-size: var(--fs-helper); color: var(--muted); }
.hero-main.empty strong { font-family: var(--sans); font-size: 24px; line-height: 1.3; letter-spacing: normal; color: var(--ink); margin: 0; }
.hero-main.empty p { margin: 0 0 4px; }
.hero-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 22px; align-content: center; flex: 1; max-width: 370px; }
.hero-stats div { display: flex; flex-direction: column; gap: 3px; border-left: 1px solid var(--line); padding-left: 12px; }
.hero-stats strong { font-family: var(--mono); font-size: 22px; }
.hero-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.goal-report { display: grid; grid-template-columns: auto 1fr auto; gap: 10px 14px; align-items: center; background: #fff7f2; border: 1px solid rgba(242,107,77,.18); border-radius: 13px; padding: 11px 14px; margin-top: 12px; }
.goal-report strong { display: block; font-size: 15px; margin-top: 2px; }
.goal-report small { display: block; font-size: var(--fs-2xs); color: var(--muted); }
.retry-note { font-size: var(--fs-2xs); color: var(--teal-text); white-space: nowrap; }
.coverage-strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 12px; padding: 10px 14px; background: #fff; border: 1px solid var(--line); border-radius: 13px; box-shadow: var(--shadow-soft); }
.coverage-strip div { border-left: 1px solid var(--line); padding-left: 10px; }
.coverage-strip div:first-child { border-left: 0; padding-left: 0; }
.coverage-strip strong { display: block; font-family: var(--mono); font-size: 20px; }
.coverage-strip span { font-size: var(--fs-2xs); color: var(--muted); }
.report-grid { display: grid; grid-template-columns: 1.2fr .8fr; gap: 12px; margin-top: 12px; }
.river-card, .actions-card, .points-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-soft); }
.card-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-family: var(--mono); font-size: var(--fs-helper); }
.card-head small { font-family: inherit; font-size: var(--fs-2xs); color: var(--muted); }
.river { height: 160px; display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; padding-top: 15px; }
.river-col { flex: 1; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 5px; }
.river-rate { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); }
.river-track { width: 100%; height: 112px; display: flex; align-items: flex-end; background: #f6f1ea; border-radius: 6px; overflow: hidden; }
.river-track i { display: block; width: 100%; border-radius: 6px; background: var(--teal); transition: height .4s ease; }
.river-track i.empty { background: #dcd6cc; }
.river-day { font-size: var(--fs-2xs); color: var(--muted); }
.river-note { font-size: var(--fs-2xs); color: var(--muted); margin: 10px 0 0; }
.actions-card { display: flex; flex-direction: column; gap: 8px; }
.actions-card .card-head { margin-bottom: 3px; }
.action { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left; border: 1px solid var(--line); background: #fcfaf7; border-radius: 11px; padding: 10px; cursor: pointer; font: inherit; color: var(--ink); transition: border-color .2s, transform .2s; }
.action:hover { border-color: var(--coral); transform: translateX(2px); }
.action strong { display: block; font-size: var(--fs-helper); }
.action span { display: block; margin-top: 3px; font-size: var(--fs-2xs); color: var(--muted); }
.action em { font-style: normal; color: var(--coral-text); }
.points-card { margin-top: 12px; }
.point-note { font-size: var(--fs-2xs); color: var(--muted); margin: -4px 0 10px; }
.point-list { display: flex; flex-direction: column; gap: 11px; margin-top: 14px; }
.point-row { display: grid; grid-template-columns: 190px 1fr 52px; align-items: center; gap: 10px; }
.point-label strong { display: block; font-size: var(--fs-helper); }
.point-label span { display: block; margin-top: 2px; font-size: var(--fs-2xs); color: var(--muted); }
.point-track { height: 6px; border-radius: 99px; background: #f1ece5; overflow: hidden; }
.point-track i { display: block; height: 100%; border-radius: 99px; background: var(--teal); }
.point-track i.mid { background: var(--coral); }
.point-track i.weak { background: #c04842; }
.point-rate { font-family: var(--mono); font-size: var(--fs-caption); text-align: right; color: var(--muted); }
@media (max-width: 760px) {
  .report-head { flex-direction: column; align-items: flex-start; }
  .report-hero { flex-direction: column; gap: 16px; }
  .hero-stats { max-width: none; grid-template-columns: 1fr 1fr; }
  .report-grid { grid-template-columns: 1fr; }
  .point-row { grid-template-columns: 1fr 70px; }
  .point-track { grid-column: 1 / -1; grid-row: 2; }
  .point-rate { grid-column: 2; grid-row: 1; }
}
</style>