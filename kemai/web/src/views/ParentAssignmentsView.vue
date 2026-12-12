<template>
  <section class="assign-page">
    <div class="page-head">
      <div>
        <span class="kicker">家长空间 · 任务</span>
        <h2>安排一组练习。</h2>
        <p>选一个孩子、一个题量，给今天加一条清楚的线。</p>
      </div>
      <el-button type="primary" @click="openCreate">布置任务</el-button>
    </div>

    <AsyncState v-if="loadError" state="error" title="任务加载失败" :detail="loadError" retry-label="重新加载" @retry="load" />

    <el-table v-else :data="assignments" v-loading="loading">
      <el-table-column prop="title" label="任务" min-width="180" />
      <el-table-column label="孩子" min-width="130">
        <template #default="{ row }">{{ row.targets.map((t: AssignmentTarget) => t.studentName).join('、') }}</template>
      </el-table-column>
      <el-table-column prop="questionCount" label="题量" width="80" />
      <el-table-column label="进度" width="130">
        <template #default="{ row }">{{ progressText(row) }}</template>
      </el-table-column>
      <el-table-column label="截止" width="150">
        <template #default="{ row }">{{ row.dueAt ? formatTime(row.dueAt) : '不设截止' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }"><el-tag type="info">{{ statusText(aggregateStatus(row)) }}</el-tag></template>
      </el-table-column>
      <template #empty>
        <div class="table-empty">
          <p>还没有布置任务</p>
          <el-button type="primary" @click="openCreate">布置第一组练习</el-button>
        </div>
      </template>
    </el-table>

    <el-dialog v-model="createOpen" title="布置练习" width="480px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="任务标题">
          <el-input v-model="form.title" placeholder="例如：今晚练 5 道城市与商业" />
        </el-form-item>
        <el-form-item label="孩子">
          <el-select v-model="form.studentIds" multiple style="width:100%" placeholder="选择孩子">
            <el-option v-for="c in children" :key="c.id" :label="c.displayName" :value="c.id" />
          </el-select>
          <el-select v-model="form.paperId" clearable style="width:100%;margin-top:8px" placeholder="可选：直接布置一套试卷">
            <el-option v-for="p in papers" :key="p.id" :label="p.title + ' · ' + p.questionCount + ' 题'" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="知识点范围（可选）">
          <el-select v-model="form.knowledgePointId" clearable filterable style="width:100%" placeholder="不选则按孩子年级范围出题">
            <el-option v-for="k in knowledgePoints" :key="k.id" :label="k.name + ' · ' + k.questionCount + ' 题'" :value="k.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="题量">
          <el-input-number v-model="form.questionCount" :min="1" :max="20" />
        </el-form-item>
        <el-form-item label="截止时间（可选）">
          <el-date-picker v-model="form.dueAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ssXXX" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" :disabled="form.studentIds.length === 0" @click="save">布置给 {{ form.studentIds.length }} 个孩子</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { createAssignment, listAssignments, listChildren, listParentKnowledgePoints, listParentPapers, type AssignmentTarget, type AssignmentView, type ChildView, type ParentKnowledgePoint, type ParentPaper } from '@/api/parent';

const assignments = ref<AssignmentView[]>([]);
const children = ref<ChildView[]>([]);
const papers = ref<ParentPaper[]>([]);
const knowledgePoints = ref<ParentKnowledgePoint[]>([]);
const loading = ref(false);
const loadError = ref('');
const saving = ref(false);
const createOpen = ref(false);
const form = reactive({ title: '', questionCount: 5, dueAt: '' as string | null, studentIds: [] as number[], paperId: null as number | null, knowledgePointId: null as number | null });

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const [a, c, p, k] = await Promise.all([listAssignments(), listChildren(), listParentPapers(), listParentKnowledgePoints()]);
    assignments.value = a;
    papers.value = p;
    children.value = c;
    knowledgePoints.value = k;
  } catch (e) {
    assignments.value = [];
    loadError.value = e instanceof Error ? e.message : '加载任务失败';
  }
  finally { loading.value = false; }
}
function openCreate() {
  form.title = '';
  form.questionCount = 5;
  form.dueAt = null;
  form.studentIds = [];
  form.paperId = null;
  form.knowledgePointId = null;
  createOpen.value = true;
}
async function save() {
  if (!form.title.trim() || form.studentIds.length === 0) {
    ElMessage.warning('请填写标题并选择孩子');
    return;
  }
  saving.value = true;
  try {
    await createAssignment({ title: form.title.trim(), questionCount: form.questionCount, dueAt: form.dueAt || null, studentIds: form.studentIds, paperId: form.paperId, knowledgePointId: form.knowledgePointId });
    ElMessage.success('任务已布置');
    createOpen.value = false;
    await load();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '布置失败'); }
  finally { saving.value = false; }
}
function statusText(status: string) { return { ASSIGNED: '待开始', IN_PROGRESS: '进行中', COMPLETED: '已完成', EXPIRED: '已过期' }[status] || status; }
function aggregateStatus(row: AssignmentView) {
  if (row.targets.some(t => t.status === 'IN_PROGRESS')) return 'IN_PROGRESS';
  if (row.targets.length && row.targets.every(t => t.status === 'COMPLETED')) return 'COMPLETED';
  if (row.targets.some(t => t.status === 'EXPIRED')) return 'EXPIRED';
  return row.status;
}
function progressText(row: AssignmentView) {
  const done = row.targets.filter(t => t.status === 'COMPLETED').length;
  const progress = row.targets.length ? Math.round(row.targets.reduce((sum, t) => sum + t.progress, 0) / row.targets.length) : 0;
  return row.targets.length ? done + '/' + row.targets.length + ' 完成 · ' + progress + '%' : '—';
}
function formatTime(v: string) { return new Date(v).toLocaleString('zh-CN'); }
onMounted(load);
</script>

<style scoped>
.assign-page { max-width: 1000px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
</style>