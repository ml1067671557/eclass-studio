<template>
  <section class="search-page">
    <header class="page-head">
      <div><span class="kicker">学生空间 · 搜索</span><h1>找一道题，或一个概念。</h1><p>搜索题干、来源和知识点。</p></div>
    </header>
    <div class="search-bar">
      <el-input v-model="q" size="large" clearable placeholder="例如：夜市、瓦子、坊市制" @keyup.enter="doSearch" />
      <el-button type="primary" size="large" :loading="loading" @click="doSearch">搜索</el-button>
    </div>
    <div v-if="!result" class="search-empty">
      <span>试试这些关键词</span>
      <div class="quick-list"><button v-for="word in quickWords" :key="word" @click="quickSearch(word)">{{ word }}</button></div>
    </div>
    <div v-if="result" class="search-result">
      <section class="result-block">
        <h2>题目 <small>{{ result.questions.length }}</small></h2>
        <button v-for="item in result.questions" :key="item.id" class="result-item" @click="practice(item.id)">
          <span class="result-type">{{ typeLabel(item.type) }}</span>
          <div><strong>{{ item.stem }}</strong><small>{{ item.knowledgePoint || '未关联知识点' }}</small></div>
          <em>练这道 →</em>
        </button>
        <el-empty v-if="result.questions.length === 0" description="没有找到题目" :image-size="60" />
      </section>
      <section class="result-block">
        <h2>知识点 <small>{{ result.knowledgePoints.length }}</small></h2>
        <button v-for="point in result.knowledgePoints" :key="point.id" class="result-item" @click="learn(point.id)">
          <span class="result-type">{{ point.period }}</span>
          <div><strong>{{ point.name }}</strong><small>{{ point.description }}</small></div>
          <em>去练习 →</em>
        </button>
        <el-empty v-if="result.knowledgePoints.length === 0" description="没有找到知识点" :image-size="60" />
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { searchStudent, type StudentSearchResult } from '@/api/student';
const router = useRouter();
const q = ref('');
const loading = ref(false);
const result = ref<StudentSearchResult | null>(null);
const quickWords = ['夜市', '瓦子', '坊市制', '城市与商业'];
function quickSearch(word: string) { q.value = word; void doSearch(); }
async function doSearch() {
  if (!q.value.trim()) return;
  loading.value = true;
  try { result.value = await searchStudent(q.value.trim()); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '搜索失败'); }
  finally { loading.value = false; }
}
function practice(questionId: number) { void router.push({ name: 'student-practice', query: { questionId } }); }
function learn(knowledgePointId: number) { void router.push({ name: 'student-practice', query: { mode: 'NODE', knowledgePointId } }); }
function typeLabel(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type; }
</script>

<style scoped>
.search-page { max-width: 900px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .1em; }
.page-head h1 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: 11px; color: var(--muted); margin: 0; }
.search-bar { display: flex; gap: 8px; margin-bottom: 16px; }
.search-result { display: flex; flex-direction: column; gap: 14px; }
.search-empty { margin-top: 26px; text-align: center; color: var(--muted); font-size: 10px; }
.quick-list { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; margin-top: 9px; }
.quick-list button { border: 1px solid var(--line); background: #fff; border-radius: 99px; padding: 5px 11px; font: inherit; font-size: var(--fs-2xs); color: var(--ink-2); cursor: pointer; }
.quick-list button:hover { border-color: var(--coral); color: var(--coral); }
.result-block h2 { font-size: 13px; margin: 0 0 7px; }
.result-block h2 small { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); margin-left: 4px; }
.result-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; margin-bottom: 6px; cursor: pointer; font: inherit; color: var(--ink); box-shadow: var(--shadow-soft); }
.result-item:hover { border-color: var(--coral); }
.result-type { flex-shrink: 0; font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); background: var(--yellow-soft); border-radius: 5px; padding: 4px 6px; }
.result-item div { flex: 1; min-width: 0; }
.result-item strong { display: block; font-size: 11px; line-height: 1.5; }
.result-item small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.result-item em { font-style: normal; font-size: var(--fs-2xs); color: var(--teal); white-space: nowrap; }
@media (max-width: 760px) { .search-bar { flex-direction: column; } .search-bar .el-button { width: 100%; } }
</style>