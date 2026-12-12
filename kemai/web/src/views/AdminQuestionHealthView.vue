<template>
  <section class="admin-page">
    <header class="page-head"><div><span class="kicker">管理员 · 题库健康</span><h2>内容健康度</h2><p>看覆盖、待审、0 作答和正确率，先补最薄的一块。</p></div><el-button @click="load">刷新</el-button></header>
    <div class="health-cards" v-if="health">
      <div><span>总题量</span><strong>{{ health.overall.total }}</strong></div>
      <div><span>已发布</span><strong>{{ health.overall.published }}</strong></div>
      <div class="warn"><span>待审</span><strong>{{ health.overall.pending_review }}</strong></div>
      <div class="bad"><span>0 作答</span><strong>{{ health.overall.zero_attempts }}</strong></div>
      <div class="bad"><span>缺解析</span><strong>{{ health.overall.missing_explanations }}</strong></div>
      <div class="warn"><span>解析过短</span><strong>{{ health.overall.short_explanations }}</strong></div>
      <div><span>结构完整解析</span><strong>{{ health.overall.structured_explanations }}</strong></div>
    </div>
    <div class="table-card">
      <el-table :data="health?.knowledgePoints || []" v-loading="loading" empty-text="还没有知识点">
        <el-table-column prop="name" label="知识点" min-width="180" />
        <el-table-column prop="total" label="题量" width="90" />
        <el-table-column prop="published" label="已发布" width="90" />
        <el-table-column label="0 作答" width="100"><template #default="{ row }"><span :class="{ bad: row.zero_attempts > 0 }">{{ row.zero_attempts }}</span></template></el-table-column>
        <el-table-column label="待审" width="90"><template #default="{ row }">{{ row.pending_review }}</template></el-table-column>
        <el-table-column label="缺解析" width="90"><template #default="{ row }"><span :class="{ bad: row.missing_explanations > 0 }">{{ row.missing_explanations }}</span></template></el-table-column>
        <el-table-column label="解析过短" width="100"><template #default="{ row }">{{ row.short_explanations }}</template></el-table-column>
        <el-table-column label="结构完整" width="100"><template #default="{ row }"><span class="good">{{ row.structured_explanations }}</span></template></el-table-column>
        <el-table-column label="正确率" width="110"><template #default="{ row }">{{ row.accuracy }}%</template></el-table-column>
        <el-table-column label="状态" width="120"><template #default="{ row }"><el-tag v-if="row.total === 0" type="danger" size="small">无题目</el-tag><el-tag v-else-if="row.zero_attempts === row.published && row.published > 0" type="warning" size="small">待验证</el-tag><el-tag v-else type="success" size="small">有数据</el-tag></template></el-table-column>
      </el-table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getQuestionHealth, type QuestionHealth } from '@/api/admin';
const health = ref<QuestionHealth | null>(null); const loading = ref(false);
async function load() {
  loading.value = true;
  try { health.value = await getQuestionHealth(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载题库健康度失败'); }
  finally { loading.value = false; }
}
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; gap: 12px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.health-cards { display: grid; grid-template-columns: repeat(7, 1fr); gap: 9px; margin-bottom: 12px; }
.health-cards > div { background: #fff; border: 1px solid var(--line); border-radius: 13px; padding: 13px; box-shadow: var(--shadow-soft); }
.health-cards span { display: block; font-size: var(--fs-2xs); color: var(--muted); }
.health-cards strong { display: block; font-family: var(--mono); font-size: 24px; margin-top: 3px; }
.health-cards .warn strong { color: #b0831d; }
.health-cards .bad strong, .bad { color: #c04842; }
.health-cards .good strong, .good { color: var(--teal-text); }
.table-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-soft); }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .health-cards { grid-template-columns: 1fr 1fr; } }
</style>