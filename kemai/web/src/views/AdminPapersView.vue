<template>
  <section class="admin-page">
    <header class="page-head">
      <div><span class="kicker">管理员 · 试卷资产</span><h1>周测卷，不再临时拼。</h1><p>一套卷就是一份可复用资产：题量、时长、满分、及格线固定下来。</p></div>
      <el-button type="primary" @click="openCreate">生成一套周测</el-button>
    </header>
    <div class="paper-grid" v-loading="loading">
      <article v-for="paper in papers" :key="paper.id" class="paper-card">
        <span class="paper-kicker">{{ paper.grade || '历史' }} · {{ paper.status }}</span>
        <h2>{{ paper.title }}</h2>
        <p>{{ paper.question_count }} 题 · {{ paper.duration_minutes }} 分钟 · 满分 {{ paper.total_score }} · 及格 {{ paper.pass_score }}</p>
        <el-button link type="primary" @click="router.push('/admin/papers/' + paper.id)">编辑选题</el-button>
      </article>
      <el-empty v-if="!loading && papers.length === 0" description="还没有试卷" />
    </div>
    <el-dialog v-model="createOpen" title="生成一套周测" width="460px">
      <el-form label-position="top">
        <el-form-item label="试卷标题"><el-input v-model="form.title" placeholder="例如：宋代城市生活 · 周测" /></el-form-item>
        <el-form-item label="时长（分钟）"><el-input-number v-model="form.durationMinutes" :min="5" :max="120" /></el-form-item>
        <p class="dialog-hint">系统会从已发布题目中自动选 10 题组卷，后续可再接入手动选题。</p>
      </el-form>
      <template #footer><el-button @click="createOpen = false">取消</el-button><el-button type="primary" :loading="saving" @click="save">生成并发布</el-button></template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createAdminPaper, listAdminPapers, type AdminPaper } from '@/api/admin';
const router = useRouter();
const papers = ref<AdminPaper[]>([]); const loading = ref(false); const createOpen = ref(false); const saving = ref(false);
const form = ref({ title: '', durationMinutes: 20, description: '按已发布题目自动组卷。' });
async function load() {
  loading.value = true;
  try { papers.value = await listAdminPapers(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载试卷失败'); }
  finally { loading.value = false; }
}
function openCreate() { form.value = { title: '', durationMinutes: 20, description: '按已发布题目自动组卷。' }; createOpen.value = true; }
async function save() {
  if (!form.value.title.trim()) { ElMessage.warning('请填写试卷标题'); return; }
  saving.value = true;
  try {
    const created = await createAdminPaper(form.value);
    ElMessage.success('试卷已生成，可以开始选题');
    createOpen.value = false;
    await load();
    await router.push('/admin/papers/' + created.id);
  }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '生成试卷失败'); }
  finally { saving.value = false; }
}
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 1060px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h1 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.paper-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
.paper-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px; box-shadow: var(--shadow-soft); }
.paper-kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--teal-text); }
.paper-card h2 { font-size: 17px; margin: 6px 0; }
.paper-card p { font-size: var(--fs-caption); color: var(--muted); margin: 0; }
.dialog-hint { font-size: var(--fs-caption); color: var(--muted); }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .paper-grid { grid-template-columns: 1fr; } }
</style>