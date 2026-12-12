<template>
  <main class="sheet-page" v-loading="loading">
    <header class="sheet-head">
      <div><span class="eyebrow">课脉 · 离线练习单</span><h2>{{ childName || '本周练习' }}</h2><p>把会的写下来，把不会的留一个标记。</p></div>
      <el-button @click="printPage">打印</el-button>
    </header>
    <section v-if="questions.length" class="sheet">
      <article v-for="(q, i) in questions" :key="q.id" class="sheet-question">
        <div class="q-head"><span>{{ String(i + 1).padStart(2, '0') }}</span><small>{{ typeLabel(q.type) }}</small></div>
        <div v-if="q.material" class="material">{{ q.material }}</div>
        <h2>{{ q.stem }}</h2>
        <div class="options"><p v-for="(label, key) in q.options" :key="key"><b>{{ key }}</b>{{ label }}</p></div>
        <div class="answer-line">我的答案：____________________</div>
      </article>
      <section class="answer-key">
        <h2>答案与解析</h2>
        <div v-for="(q, i) in questions" :key="q.id" class="key-row">
          <strong>{{ String(i + 1).padStart(2, '0') }}. {{ q.correctAnswers.join('、') }}</strong>
          <span>{{ q.explanation }}</span>
        </div>
      </section>
    </section>
    <el-empty v-else-if="!loading" description="暂时没有可生成的练习单" />
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getWorksheet, listChildren, type WorksheetQuestion } from '@/api/parent';
const route = useRoute();
const questions = ref<WorksheetQuestion[]>([]);
const loading = ref(false);
const childName = ref('');
function typeLabel(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type; }
function printPage() { window.print(); }
onMounted(async () => {
  loading.value = true;
  try {
    const children = await listChildren();
    const childId = Number(route.query.childId) || children[0]?.id;
    const child = children.find(c => c.id === childId);
    childName.value = child ? child.displayName + '的练习单' : '练习单';
    if (childId) questions.value = await getWorksheet(childId);
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '生成练习单失败'); }
  finally { loading.value = false; }
});
</script>

<style scoped>
.sheet-page { max-width: 820px; margin: 0 auto; padding: 26px clamp(20px, 5vw, 48px) 60px; background: #f6f3ee; min-height: 100vh; }
.sheet-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 24px; }
.eyebrow { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .08em; }
.sheet-head h2 { font-size: clamp(28px, 5vw, 42px); letter-spacing: -.06em; margin: 8px 0 5px; }
.sheet-head p { font-size: var(--fs-caption); color: var(--muted); margin: 0; }
.sheet { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 24px; box-shadow: var(--shadow-soft); }
.sheet-question { padding: 18px 0; border-bottom: 1px dashed var(--line); }
.q-head { display: flex; align-items: center; gap: 8px; color: var(--coral-text); }
.q-head span { font-family: var(--mono); font-size: var(--fs-caption); }
.q-head small { font-size: var(--fs-2xs); color: var(--muted); }
.sheet-question h2 { font-size: 14px; line-height: 1.7; margin: 8px 0; }
.material { background: #faf7f1; border-radius: 8px; padding: 8px; font-size: var(--fs-caption); color: var(--muted); line-height: 1.7; }
.options { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 12px; font-size: var(--fs-helper); }
.options p { margin: 0; }
.options b { display: inline-block; width: 18px; color: var(--coral-text); font-family: var(--mono); }
.answer-line { margin-top: 10px; font-size: var(--fs-2xs); color: var(--muted); }
.answer-key { margin-top: 20px; padding-top: 12px; border-top: 1px solid var(--line); }
.answer-key h2 { font-size: 14px; }
.key-row { display: flex; gap: 10px; padding: 7px 0; border-top: 1px dashed var(--line); font-size: var(--fs-caption); }
.key-row strong { flex-shrink: 0; color: var(--teal-text); }
.key-row span { color: var(--muted); line-height: 1.6; }
@media (max-width: 640px) { .options { grid-template-columns: 1fr; } .sheet { padding: 14px; } }
@media print { :global(.sidebar), :global(.topbar) { display: none !important; } .sheet-head .el-button { display: none; } .sheet-page { max-width: none; padding: 0; background: #fff; } .sheet { box-shadow: none; border: 0; } .answer-key { break-before: page; } }
</style>