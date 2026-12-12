<template>
  <section class="knowledge-page">
    <div class="page-head">
      <div><span class="kicker">学生空间 · 知识点</span><h2>从时代，到考点。</h2><p>按时代和模块找到现在最想弄懂的知识点。</p></div>
    </div>
    <section v-if="lastPoint" class="continue-card">
      <div><span class="kicker">继续上次</span><strong>{{ lastPoint.name }}</strong><small>已练 {{ lastPoint.attempts }} 次 · 正确率 {{ lastPoint.accuracy }}%</small></div>
      <el-button type="primary" @click="practice(lastPoint)">继续练习</el-button>
    </section>
    <div class="tree-tools">
      <el-input v-model="keyword" clearable aria-label="搜索知识点" placeholder="搜索知识点，例如：宋代商业" />
      <span>{{ totalPoints }} 个知识点 · {{ visibleTree.length }} 个时代</span>
    </div>
    <div v-loading="loading" class="tree">
      <details v-for="(era, eraIndex) in visibleTree" :key="era.era" class="era" :open="!!keyword || eraIndex === 0">
        <summary class="era-head"><div><span class="kicker">{{ era.questionCount }} 道题</span><h3>{{ era.era }}</h3></div><span class="chevron">⌄</span></summary>
        <details v-for="(module, moduleIndex) in era.modules" :key="module.module" class="module-block" :open="!!keyword || (eraIndex === 0 && moduleIndex === 0)">
          <summary class="module-head"><strong>{{ module.module }}</strong><span>{{ module.questionCount }} 道题</span></summary>
          <div class="knowledge-grid">
            <article v-for="kp in module.points" :key="kp.id" :class="['knowledge-card', { disabled: kp.questionCount === 0 }]" role="button" :tabindex="kp.questionCount === 0 ? -1 : 0" :aria-disabled="kp.questionCount === 0" @click="practice(kp)" @keydown.enter.self.prevent="practice(kp)" @keydown.space.self.prevent="practice(kp)">
              <div class="knowledge-top"><span class="module">{{ kp.period }}</span><span class="period">{{ kp.questionCount }} 题</span></div>
              <h3>{{ kp.name }}</h3>
              <small v-if="kp.attempts" class="mastery-line">已练 {{ kp.attempts }} 次 · 正确率 {{ kp.accuracy }}%</small>
              <el-button link type="primary" :disabled="kp.questionCount === 0" @click.stop="practice(kp)">开始练习</el-button>
            </article>
          </div>
        </details>
      </details>
      <el-empty v-if="!loading && !visibleTree.length" description="没有匹配的知识点" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getKnowledgeTree, type KnowledgeTree, type KnowledgeTreeNode } from '@/api/student';
const router = useRouter();
const tree = ref<KnowledgeTree | null>(null); const loading = ref(false); const keyword = ref('');
const totalPoints = computed(() => (tree.value?.eras || []).reduce((sum, era) => sum + era.modules.reduce((n, m) => n + m.points.length, 0), 0));
const lastPoint = computed<KnowledgeTreeNode | null>(() => {
  const points = (tree.value?.eras || []).flatMap((era) => era.modules.flatMap((m) => m.points));
  return points.filter((p) => p.lastPracticedAt).sort((a, b) => String(b.lastPracticedAt).localeCompare(String(a.lastPracticedAt)))[0] || null;
});
const visibleTree = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  const eras = tree.value?.eras || [];
  if (!q) return eras;
  return eras.map((era) => ({
    ...era,
    modules: era.modules.map((m) => ({ ...m, points: m.points.filter((p) => p.name.toLowerCase().includes(q) || p.period.includes(q)) })).filter((m) => m.points.length),
  })).filter((era) => era.modules.length);
});
function practice(kp: KnowledgeTreeNode) { if (kp.questionCount === 0) return; void router.push({ name: 'student-practice', query: { mode: 'NODE', knowledgePointId: kp.id, knowledgePointName: kp.name } }); }
onMounted(async () => {
  loading.value = true;
  try { tree.value = await getKnowledgeTree(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载知识点失败'); }
  finally { loading.value = false; }
});
</script>

<style scoped>
.knowledge-page { max-width: 1040px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: 13px; color: var(--muted); margin: 0; }
.continue-card { display: flex; justify-content: space-between; align-items: center; gap: 14px; margin: 4px 0 10px; padding: 14px 16px; background: var(--teal-soft); border: 1px solid #cbe8e2; border-radius: 14px; }
.continue-card > div { display: flex; flex-direction: column; gap: 3px; }
.continue-card strong { font-size: 16px; }
.continue-card small { font-size: 12px; color: var(--muted); }
.mastery-line { display: block; font-size: var(--fs-helper); color: var(--muted); margin: -3px 0 6px; }
.tree-tools { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0 4px; }
.tree-tools .el-input { max-width: 360px; }
.tree-tools span { font-size: 12px; color: var(--muted); white-space: nowrap; }
.era { border-top: 1px solid var(--line); padding-top: 14px; margin-top: 14px; }
.era-head { display: flex; justify-content: space-between; align-items: center; cursor: pointer; list-style: none; }
.era-head::-webkit-details-marker { display: none; }
.era-head h3 { font-size: 22px; margin: 4px 0 10px; }
.chevron { color: var(--muted); font-size: 18px; transition: transform .2s; }
details[open] > summary .chevron { transform: rotate(180deg); }
.module-block { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; margin-bottom: 10px; box-shadow: var(--shadow-soft); }
.module-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; cursor: pointer; list-style: none; }
.module-head::-webkit-details-marker { display: none; }
.module-head strong { font-size: 14px; }
.module-head span { font-size: 12px; color: var(--muted); }
.knowledge-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding-top: 6px; }
.knowledge-card { background: var(--surface-2); border: 1px solid var(--line); border-radius: 11px; padding: 12px; cursor: pointer; transition: border-color .2s, transform .2s; }
.knowledge-card:hover { border-color: var(--coral); transform: translateY(-1px); }
.knowledge-card.disabled { cursor: default; opacity: .6; }
.knowledge-top { display: flex; justify-content: space-between; font-family: var(--mono); font-size: var(--fs-helper); color: var(--muted); }
.module { color: var(--coral-text); }
.knowledge-card h3 { font-size: 15px; margin: 7px 0 8px; }
@media (max-width: 760px) { .knowledge-grid { grid-template-columns: 1fr; } .tree-tools { flex-direction: column; align-items: stretch; } .tree-tools .el-input { max-width: none; } .tree-tools span { text-align: right; } .era-head h3 { font-size: 20px; } .knowledge-card .el-button { display: none; } }
</style>