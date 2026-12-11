<template>
  <section class="leader-page">
    <header class="page-head"><div><span class="kicker">学生空间 · 班级榜</span><h1>和同班同学，一起往前走。</h1><p>只显示本班；同一题多次答对只计 1 题。</p></div><el-button @click="load">刷新</el-button></header>
    <div class="controls"><el-radio-group v-model="type" @change="load"><el-radio-button value="correct">答对题数</el-radio-button><el-radio-button value="accuracy">正确率</el-radio-button><el-radio-button value="volume">作答量</el-radio-button><el-radio-button value="progress">进步值</el-radio-button></el-radio-group><el-select v-model="days" style="width:110px" @change="load"><el-option label="近 7 天" :value="7" /><el-option label="近 30 天" :value="30" /></el-select></div>
    <div class="board" v-loading="loading">
      <article v-for="e in entries" :key="e.rank" :class="['board-row', { me: e.me }]">
        <span class="rank">{{ e.rank }}</span><span class="name">{{ e.displayName }}<small v-if="e.me">我</small></span><strong>{{ type === 'accuracy' ? e.value + '%' : (type === 'progress' && e.value > 0 ? '+' : '') + e.value }}<small>{{ type === 'volume' || type === 'correct' ? '题' : '' }}</small></strong>
      </article>
      <el-empty v-if="!loading && entries.length === 0" description="本班还没有排行数据" />
    </div>
    <p class="note">排行榜只用于班级内互相鼓励；正确率只计算有作答的题目。</p>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getLeaderboard, type LeaderboardEntry } from '@/api/student';
const type = ref('correct'); const days = ref(7); const entries = ref<LeaderboardEntry[]>([]); const loading = ref(false);
async function load() { loading.value = true; try { entries.value = await getLeaderboard(type.value, days.value); } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载排行榜失败'); } finally { loading.value = false; } }
onMounted(load);
</script>

<style scoped>
.leader-page { max-width: 760px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.page-head h1 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.controls { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.board { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 6px 14px; box-shadow: var(--shadow-soft); }
.board-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line); }
.board-row:first-child { border-top: 0; }
.board-row.me { background: #fff7f2; margin: 0 -14px; padding-left: 14px; padding-right: 14px; }
.rank { width: 25px; font-family: var(--mono); font-size: var(--fs-caption); color: var(--muted); }
.name { flex: 1; font-size: var(--fs-body); }
.name small { color: var(--coral-text); font-size: var(--fs-2xs); margin-left: 5px; }
.board-row strong { font-family: var(--mono); font-size: 16px; }
.board-row strong small { font-size: var(--fs-2xs); color: var(--muted); margin-left: 2px; }
.note { font-size: var(--fs-2xs); color: var(--muted); margin-top: 12px; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } }
</style>