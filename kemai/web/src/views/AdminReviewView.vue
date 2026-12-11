<template>
  <section class="admin-page">
    <header class="page-head">
      <div><span class="kicker">管理员 · 审核</span><h1>待审题目</h1><p>通过后发布，退回时写清原因。</p></div>
      <el-button @click="load">刷新</el-button>
    </header>
    <div class="review-list" v-loading="loading">
      <article v-for="item in items" :key="item.id" class="review-card">
        <div class="review-top">
          <span class="type">{{ typeLabel(item.type) }} · {{ item.grade || '未设年级' }}</span>
          <el-tag type="warning" size="small">{{ reviewLabel(item.reviewStatus) }}</el-tag>
        </div>
        <h2>{{ item.stem }}</h2>
        <div class="review-meta">
          <span v-for="kp in item.knowledgePoints" :key="kp.id">{{ kp.name }}</span>
          <span v-if="item.source">{{ item.source }}</span>
          <span>正确率 {{ (item.correctRate * 100).toFixed(0) }}% · {{ item.attemptCount }} 次作答</span>
        </div>
        <p v-if="item.reviewComment" class="review-comment">{{ item.reviewComment }}</p>
        <div class="review-actions">
          <el-button type="success" plain @click="decide(item, 'APPROVE')">通过并发布</el-button>
          <el-button type="danger" plain @click="decide(item, 'REJECT')">退回修改</el-button>
          <el-button link @click="router.push('/admin/questions')">去题库看详情</el-button>
        </div>
      </article>
      <el-empty v-if="!loading && items.length === 0" description="没有待审题目" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { listAdminQuestions, reviewAdminQuestion, type AdminQuestionView } from '@/api/admin';
const router = useRouter();
const items = ref<AdminQuestionView[]>([]); const loading = ref(false);
async function load() {
  loading.value = true;
  try { items.value = (await listAdminQuestions({ reviewStatus: 'PENDING', size: 50 })).items; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载待审题目失败'); }
  finally { loading.value = false; }
}
async function decide(item: AdminQuestionView, decision: 'APPROVE' | 'REJECT') {
  try {
    let comment = '';
    if (decision === 'REJECT') {
      const result = await ElMessageBox.prompt('请写清退回原因。', '退回题目', { confirmButtonText: '退回', cancelButtonText: '取消' });
      comment = result.value;
    }
    await reviewAdminQuestion(item.id, decision, comment);
    ElMessage.success(decision === 'APPROVE' ? '已通过并发布' : '已退回');
    await load();
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e instanceof Error ? e.message : '操作失败'); }
}
function typeLabel(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type; }
function reviewLabel(status: string) { return { DRAFT: '待审', PENDING: '待审', REJECTED: '已退回', APPROVED: '已通过' }[status] || status; }
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 980px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; gap: 12px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h1 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.review-list { display: flex; flex-direction: column; gap: 10px; }
.review-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-soft); }
.review-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.type { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.review-card h2 { font-size: 15px; line-height: 1.6; margin: 8px 0; }
.review-meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: var(--fs-2xs); color: var(--muted); }
.review-meta span { background: var(--yellow-soft); border-radius: 6px; padding: 3px 6px; }
.review-comment { background: #fff5f2; color: #8b3f39; border-radius: 8px; padding: 8px; font-size: var(--fs-caption); }
.review-actions { display: flex; align-items: center; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .review-actions .el-button { margin-left: 0; } }
</style>