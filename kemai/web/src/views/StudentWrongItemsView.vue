<template>
  <section class="wrong-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 错题</span>
        <h2>错题，是下一次的入口。</h2>
        <p>先看错因，再做一次；答对会让掌握度往上走。</p>
      </div>
      <el-button type="primary" :disabled="todo.length === 0" @click="startReview">开始错题复习</el-button>
    </div>

    <div v-if="!loadError" class="wrong-stats">
      <div><strong>{{ wrongItems.length }}</strong><span>全部错题</span></div>
      <div><strong>{{ todo.length }}</strong><span>待复习</span></div>
      <div><strong>{{ reviewing.length }}</strong><span>复习中</span></div>
      <div><strong>{{ mastered.length }}</strong><span>已掌握</span></div>
    </div>

    <div v-if="!loadError" class="wrong-filter-row">
      <div class="wrong-tabs">
        <button v-for="tabItem in tabs" :key="tabItem.key" :class="['wrong-tab', { active: tab === tabItem.key }]" @click="tab = tabItem.key">
          {{ tabItem.label }} <span>{{ tabCount(tabItem.key) }}</span>
        </button>
      </div>
      <el-select v-model="kpFilter" clearable aria-label="按知识点筛选" placeholder="按知识点筛选" size="small" class="kp-filter">
        <el-option v-for="kp in knowledgePoints" :key="kp" :label="kp" :value="kp" />
      </el-select>
    </div>

    <AsyncState
      :state="pageState"
      :title="pageState === 'error' ? '错题加载失败' : '正在加载错题…'"
      :detail="loadError"
      :description="emptyCopy"
      retry-label="重新加载"
      @retry="load"
    >
      <template #actions>
        <el-button type="primary" @click="router.push({ name: 'student-today' })">去做今日练习</el-button>
        <el-button v-if="hasFilter" @click="clearFilter">查看全部错题</el-button>
      </template>

      <div class="wrong-list">
        <article v-for="item in filtered" :key="item.id" class="wrong-item">
          <div class="wrong-meta">
            <span class="type">{{ typeText(item.type) }}</span>
            <span :class="['mastery', item.mastery.toLowerCase()]">{{ masteryText(item.mastery) }}</span>
            <span class="count">错 {{ item.wrongCount }} 次</span>
            <span v-if="item.knowledgePoint" class="kp">{{ item.knowledgePoint }}</span>
          </div>
          <p class="stem">{{ item.stem }}</p>
          <div class="answer-preview">
            <span>我的答案 <strong>{{ selectedText(item) }}</strong></span>
            <span>正确答案 <strong class="right">{{ item.correctAnswers.join('、') }}</strong></span>
          </div>
          <div v-if="expanded.has(item.id)" class="answer-detail">
            <div class="options">
              <p v-for="(label, key) in item.options" :key="key" :class="{ correct: item.correctAnswers.includes(key), wrong: item.selected === key && !item.correctAnswers.includes(key) }"><b>{{ key }}</b>{{ label }}</p>
            </div>
            <div class="explain"><strong>解析</strong><ExplanationText :text="item.explanation" /><p v-if="!item.explanation">还没有解析，先记住正确答案和材料依据。</p></div>
            <div v-if="item.cause" class="cause">错因标签：{{ causeText(item.cause) }}</div>
          </div>
          <div class="wrong-foot">
            <span>{{ formatTime(item.lastWrongAt) }}</span>
            <el-button link type="primary" @click="toggle(item.id)">{{ expanded.has(item.id) ? '收起解析' : '看解析' }}</el-button>
            <el-button link type="primary" @click="retry(item)">重练这题</el-button>
            <el-button link @click="openExplain(item)">讲给我听</el-button>
            <el-button v-if="item.mastery !== 'MASTERED'" link type="success" @click="setMastery(item, true)">标记掌握</el-button>
            <el-button v-else link @click="setMastery(item, false)">撤销掌握</el-button>
          </div>
        </article>
      </div>
    </AsyncState>

    <el-dialog v-model="explainOpen" title="一分钟讲题" width="520px">
      <p class="explain-tip">不用标准答案，用自己的话说：我当时为什么选错？材料里哪个词能推翻它？</p>
      <p class="explain-stem">{{ explainItem?.stem }}</p>
      <el-input v-model="explainText" type="textarea" :rows="5" maxlength="500" show-word-limit placeholder="我当时以为……，因为材料里说……" />
      <template #footer><el-button @click="explainOpen = false">取消</el-button><el-button type="primary" :loading="explainSaving" @click="saveExplain">交给家长看</el-button></template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import ExplanationText from '@/components/ExplanationText.vue';
import { ElMessage } from 'element-plus';
import { getWrongItems, saveExplanation, updateWrongMastery, type WrongItemView } from '@/api/student';

const router = useRouter();
const wrongItems = ref<WrongItemView[]>([]);
const loading = ref(false);
const loadError = ref('');
const tab = ref<'ALL' | 'TODO' | 'REVIEWING' | 'MASTERED'>('ALL');
const kpFilter = ref('');
const expanded = ref(new Set<number>());
const explainOpen = ref(false);
const explainSaving = ref(false);
const explainItem = ref<WrongItemView | null>(null);
const explainText = ref('');
const todo = computed(() => wrongItems.value.filter(i => i.mastery === 'TODO'));
const reviewing = computed(() => wrongItems.value.filter(i => i.mastery === 'REVIEWING'));
const mastered = computed(() => wrongItems.value.filter(i => i.mastery === 'MASTERED'));
const tabs = [{ key: 'ALL' as const, label: '全部' }, { key: 'TODO' as const, label: '待复习' }, { key: 'REVIEWING' as const, label: '复习中' }, { key: 'MASTERED' as const, label: '已掌握' }];
const knowledgePoints = computed(() => [...new Set(wrongItems.value.map(i => i.knowledgePoint).filter((k): k is string => !!k))]);
const filtered = computed(() => wrongItems.value.filter(i => (tab.value === 'ALL' || i.mastery === tab.value) && (!kpFilter.value || i.knowledgePoint === kpFilter.value)));
const hasFilter = computed(() => tab.value !== 'ALL' || !!kpFilter.value);
const emptyCopy = computed(() => hasFilter.value
  ? '当前筛选下没有错题，换个状态或知识点看看。'
  : '还没有错题记录，先去做一组练习吧。');
const pageState = computed<'loading' | 'error' | 'empty' | 'ready'>(() => {
  if (loadError.value) return 'error';
  if (loading.value) return 'loading';
  return filtered.value.length === 0 ? 'empty' : 'ready';
});
function tabCount(key: string) { return key === 'ALL' ? wrongItems.value.length : wrongItems.value.filter(i => i.mastery === key).length; }
function clearFilter() { tab.value = 'ALL'; kpFilter.value = ''; }

async function load() {
  loading.value = true;
  loadError.value = '';
  try { wrongItems.value = await getWrongItems(); }
  catch (e) { wrongItems.value = []; loadError.value = e instanceof Error ? e.message : '加载错题失败'; }
  finally { loading.value = false; }
}
function toggle(id: number) { const next = new Set(expanded.value); next.has(id) ? next.delete(id) : next.add(id); expanded.value = next; }
function retry(item: WrongItemView) { void router.push({ name: 'student-practice', query: { questionId: item.questionId } }); }
function startReview() { void router.push({ name: 'student-practice', query: { mode: 'REVIEW' } }); }
function openExplain(item: WrongItemView) { explainItem.value = item; explainText.value = ''; explainOpen.value = true; }
async function saveExplain() {
  if (!explainItem.value || explainText.value.trim().length < 4) { ElMessage.warning('再写两句，把错因说清楚'); return; }
  explainSaving.value = true;
  try { await saveExplanation({ questionId: explainItem.value.questionId, content: explainText.value.trim(), durationSeconds: 60 }); ElMessage.success('已交给家长看'); explainOpen.value = false; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { explainSaving.value = false; }
}
async function setMastery(item: WrongItemView, masteredValue: boolean) {
  try { await updateWrongMastery(item.id, masteredValue); ElMessage.success(masteredValue ? '已标记掌握' : '已撤销掌握'); await load(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '更新失败'); }
}
function selectedText(item: WrongItemView) { return item.selected || '未作答'; }
function causeText(cause: string) { return { WRONG: '选错', MISSING: '漏选', UNKNOWN: '未掌握' }[cause] || cause; }
function typeText(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料题' }[type] || type; }
function masteryText(mastery: string) { return { TODO: '待复习', REVIEWING: '复习中', MASTERED: '已掌握' }[mastery] || mastery; }
function formatTime(value: string) { return value ? new Date(value).toLocaleDateString('zh-CN') : ''; }
onMounted(load);
</script>

<style scoped>
.wrong-page { max-width: 1040px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.wrong-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 16px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.wrong-stats > div { display: flex; flex-direction: column; gap: 2px; }
.wrong-stats strong { font-size: 26px; line-height: 1; letter-spacing: -.04em; }
.wrong-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.wrong-filter-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.wrong-tabs { display: flex; gap: 5px; flex-wrap: wrap; }
.kp-filter { width: 160px; }
.wrong-tab { border: 1px solid var(--line); background: #fff; border-radius: 99px; padding: 6px 12px; font: inherit; font-size: var(--fs-caption); color: var(--muted); cursor: pointer; }
.wrong-tab.active { border-color: var(--coral); color: var(--coral-text); background: var(--coral-soft); font-weight: 700; }
.wrong-tab span { font-family: var(--mono); font-size: var(--fs-2xs); margin-left: 3px; }
.wrong-list { display: flex; flex-direction: column; gap: 12px; margin-top: 12px; }
.wrong-item { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; box-shadow: var(--shadow-soft); }
.wrong-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: var(--fs-2xs); color: var(--muted); }
.type { color: var(--coral-text); font-family: var(--mono); }
.kp { background: var(--yellow-soft); border-radius: 5px; padding: 2px 6px; color: var(--ink-2); }
.mastery.todo { color: var(--coral-text); }
.mastery.reviewing { color: var(--yellow-text); }
.mastery.mastered { color: var(--teal-text); }
.count { margin-left: auto; }
.stem { font-size: var(--fs-body); line-height: 1.7; margin: 8px 0; }
.answer-preview { display: flex; gap: 16px; flex-wrap: wrap; font-size: var(--fs-2xs); color: var(--muted); }
.answer-preview strong { color: var(--ink); margin-left: 3px; }
.answer-preview strong.right { color: var(--teal-text); }
.answer-detail { border-top: 1px dashed var(--line); margin-top: 10px; padding-top: 10px; }
.options { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; font-size: var(--fs-helper); }
.options p { margin: 0; color: var(--muted); }
.options p b { display: inline-block; width: 18px; font-family: var(--mono); color: var(--ink-2); }
.options p.correct { color: var(--teal-text); font-weight: 700; }
.options p.wrong { color: #a4261d; text-decoration: line-through; }
.explain { margin-top: 8px; font-size: var(--fs-helper); }
.explain strong { color: var(--coral-text); }
.explain p { color: var(--muted); line-height: 1.7; margin: 3px 0 0; }
.cause { margin-top: 6px; font-size: var(--fs-2xs); color: var(--muted); }
.wrong-foot { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; border-top: 1px solid var(--line); margin-top: 10px; padding-top: 7px; font-size: var(--fs-2xs); color: var(--muted); }
.wrong-foot > span:first-child { margin-right: auto; }
.wrong-foot .el-button { margin-left: 0; }
.explain-tip { font-size: var(--fs-helper); color: var(--muted); line-height: 1.7; margin: 0 0 8px; }
.explain-stem { font-size: var(--fs-helper); font-weight: 600; background: var(--yellow-soft); border-radius: 8px; padding: 8px; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .wrong-stats strong { font-size: 21px; } .wrong-foot > span:first-child { flex-basis: 100%; } .options { grid-template-columns: 1fr; } .wrong-tab { min-height: 44px; padding: 10px 14px; } }
</style>
