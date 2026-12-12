<template>
  <main class="share-page" v-loading="loading">
    <header class="share-head">
      <div class="brand"><span>课</span><strong>课脉 KEMAI</strong></div>
      <el-button v-if="report" @click="printPage">导出 / 打印 PDF</el-button>
    </header>
    <el-empty v-if="!loading && !report" description="分享链接不存在或已过期" />
    <template v-if="report">
      <p class="eyebrow">家长周报 · {{ report.periodStart }} 至 {{ report.periodEnd }}</p>
      <h1>{{ report.payload.child.displayName }}的学习简报</h1>
      <p class="lead">{{ report.payload.child.className || '未分班' }}</p>
      <div class="stats">
        <div><strong>{{ report.payload.stats.attempts }}</strong><span>次作答</span></div>
        <div><strong>{{ report.payload.stats.activeDays }}</strong><span>天学习</span></div>
        <div><strong>{{ report.payload.stats.accuracy }}%</strong><span>正确率</span></div>
        <div><strong>{{ report.payload.stats.wrong }}</strong><span>道待复习</span></div>
      </div>
      <section class="diagnosis"><span>这一周诊断</span><h2>{{ report.payload.diagnosis }}</h2></section>
      <div class="sections">
        <article v-for="section in report.payload.sections" :key="section.title"><h3>{{ section.title }}</h3><p>{{ section.copy }}</p></article>
      </div>
      <section class="actions"><h3>这周可以做的三件事</h3><ol><li v-for="a in report.payload.actions" :key="a">{{ a }}</li></ol></section>
      <p class="foot">由课脉生成 · 链接 7 天内有效</p>
    </template>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getSharedReport, type WeeklyReportView } from '@/api/parent';
const route = useRoute();
const report = ref<WeeklyReportView | null>(null);
const loading = ref(false);
function printPage() { window.print(); }
onMounted(async () => {
  loading.value = true;
  try { report.value = await getSharedReport(String(route.params.token)); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '分享链接不可用'); }
  finally { loading.value = false; }
});
</script>

<style scoped>
.share-page { max-width: 780px; margin: 0 auto; padding: 26px clamp(20px, 5vw, 48px) 60px; background: #f6f3ee; min-height: 100vh; }
.share-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 42px; }
.brand { display: flex; align-items: center; gap: 8px; }
.brand span { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 10px; background: var(--coral-text); color: #fff; font-weight: 800; }
.brand strong { font-size: 14px; letter-spacing: -.03em; }
.eyebrow { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .08em; }
h1 { font-size: clamp(32px, 6vw, 54px); letter-spacing: -.06em; line-height: 1.1; margin: 10px 0 8px; }
.lead { font-size: var(--fs-helper); color: var(--muted); margin: 0 0 26px; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 16px 0; }
.stats div { display: flex; flex-direction: column; gap: 3px; }
.stats strong { font-family: var(--mono); font-size: 25px; }
.stats span { font-size: var(--fs-2xs); color: var(--muted); }
.diagnosis { margin-top: 22px; background: var(--yellow-soft); border-radius: 14px; padding: 18px; }
.diagnosis span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.diagnosis h2 { font-size: 18px; line-height: 1.6; letter-spacing: -.03em; margin: 8px 0 0; }
.sections { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-top: 12px; }
.sections article, .actions { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px; box-shadow: var(--shadow-soft); }
.sections h3, .actions h3 { font-size: var(--fs-body); margin: 0 0 7px; }
.sections p { font-size: var(--fs-caption); line-height: 1.7; color: var(--muted); margin: 0; }
.actions { margin-top: 12px; }
.actions ol { margin: 0; padding-left: 18px; font-size: var(--fs-caption); line-height: 1.8; color: var(--ink-2); }
.foot { font-size: var(--fs-2xs); color: var(--muted); margin-top: 24px; text-align: center; }
@media (max-width: 640px) { .stats { grid-template-columns: 1fr 1fr; } .sections { grid-template-columns: 1fr; } .share-head { margin-bottom: 26px; } }
@media print { .share-head .el-button { display: none; } .share-page { max-width: none; } }
</style>