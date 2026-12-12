<template>
  <section class="bank-page">
    <header class="bank-head">
      <div>
        <span class="kicker">管理员 · 题库</span>
        <h2>题目不是导入完就<span class="nowrap">结束。</span></h2>
        <p>在这里逐题维护、审核、打标签，让它成为可持续积累的数据资产。</p>
      </div>
      <div class="head-actions">
        <label class="doc-upload">
          <input type="file" accept=".docx,.pdf" @change="onDocument" />
          从 Word/PDF 新建
        </label>
        <el-button @click="router.push('/admin/questions/import')">批量导入</el-button>
        <el-button @click="exportCsv">导出 CSV</el-button>
        <el-button @click="router.push('/admin/questions/health')">内容健康</el-button>
        <el-button @click="router.push('/admin/questions/material')">材料题组</el-button>
        <el-button type="primary" @click="openCreate">新增题目</el-button>
      </div>
    </header>

    <div class="bank-stats">
      <div><span>当前结果</span><strong>{{ total }}</strong></div>
      <div><span>已发布</span><strong>{{ publishedCount }}</strong></div>
      <div><span>知识点</span><strong>{{ knowledgePoints.length }}</strong></div>
      <div class="hint">建议：先维护题干/答案/知识点，再用导入做批量补量。</div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.q" clearable aria-label="搜索题干或来源" placeholder="搜索题干或来源" style="width:260px" @keyup.enter="load(1)" />
      <el-select v-model="filters.type" clearable aria-label="按题型筛选" placeholder="题型" style="width:130px">
        <el-option label="单选" value="SINGLE_CHOICE" /><el-option label="多选" value="MULTIPLE_CHOICE" />
        <el-option label="判断" value="TRUE_FALSE" /><el-option label="材料" value="MATERIAL" />
      </el-select>
      <el-select v-model="filters.status" clearable aria-label="按状态筛选" placeholder="状态" style="width:120px">
        <el-option label="草稿" value="DRAFT" /><el-option label="已发布" value="PUBLISHED" /><el-option label="已归档" value="ARCHIVED" />
      </el-select>
      <el-select v-model="filters.knowledgePointId" clearable filterable aria-label="按知识点筛选" placeholder="知识点" style="width:170px">
        <el-option v-for="kp in knowledgePoints" :key="kp.id" :label="kp.name" :value="kp.id" />
      </el-select>
      <el-button @click="load(1)">筛选</el-button>
      <el-button link @click="resetFilters">重置</el-button>
    </div>

    <AsyncState v-if="loadError" state="error" title="题库加载失败" :detail="loadError" retry-label="重新加载" @retry="load()" />

    <template v-else>
      <div class="table-card">
        <el-table :data="items" v-loading="loading" row-key="id">
          <el-table-column label="题目" min-width="420">
            <template #default="{ row }">
              <div class="stem-cell">
                <span class="type-dot" :class="row.type.toLowerCase()"></span>
                <div><strong>{{ row.stem }}</strong><small>{{ typeLabel(row.type) }} · {{ row.grade || '未设年级' }} · 难度 {{ row.difficulty }}</small></div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="知识点" min-width="170">
            <template #default="{ row }">
              <el-tag v-for="kp in row.knowledgePoints" :key="kp.id" size="small" effect="plain" class="kp-tag">{{ kp.name }}</el-tag>
              <span v-if="!row.knowledgePoints.length" class="muted">未关联</span>
            </template>
          </el-table-column>
          <el-table-column label="作答 / 正确率" width="140">
            <template #default="{ row }">
              <div class="stat-cell"><strong>{{ (row.correctRate * 100).toFixed(0) }}%</strong><small>{{ row.attemptCount }} 次 · 区分度 {{ row.discrimination == null ? '—' : row.discrimination.toFixed(2) }}</small></div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="115">
            <template #default="{ row }"><el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag><el-tag class="review-tag" size="small" effect="plain">{{ reviewLabel(row.reviewStatus) }}</el-tag></template>
          </el-table-column>
          <el-table-column label="操作" width="210" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button v-if="row.reviewStatus !== 'APPROVED'" link type="success" @click="review(row, 'APPROVE')">通过</el-button>
              <el-dropdown trigger="click" popper-class="row-more-menu" @command="handleCommand($event, row)">
                <el-button link class="more-trigger">更多</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="versions">版本记录</el-dropdown-item>
                    <el-dropdown-item v-if="row.reviewStatus !== 'REJECTED'" command="reject" class="menu-warn" divided>退回修改</el-dropdown-item>
                    <el-dropdown-item v-if="row.status !== 'ARCHIVED'" command="archive" class="menu-danger" divided>归档（学生端隐藏）</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
          <template #empty>
            <div class="table-empty">
              <p class="table-empty-title">{{ hasFilters ? '没有找到匹配的题目' : '还没有题目' }}</p>
              <p class="table-empty-hint">{{ hasFilters ? '换个关键词或清空筛选再试。' : '新增第一道题，或从 Word/PDF 导入。' }}</p>
              <el-button v-if="hasFilters" @click="resetFilters">清空筛选</el-button>
              <el-button v-else type="primary" @click="openCreate">新增题目</el-button>
            </div>
          </template>
        </el-table>
        <div class="pager desktop-pager"><span>共 {{ total }} 题</span><el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" @current-change="load" /></div>
      </div>

      <div class="mobile-q-list">
        <article v-for="row in items" :key="row.id" class="mobile-q-card">
          <div class="mobile-q-top">
            <span class="type-dot" :class="row.type.toLowerCase()"></span>
            <span class="mobile-type">{{ typeLabel(row.type) }} · 难度 {{ row.difficulty }}</span>
            <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
          </div>
          <strong>{{ row.stem }}</strong>
          <div class="mobile-kps">
            <el-tag v-for="kp in row.knowledgePoints" :key="kp.id" size="small" effect="plain">{{ kp.name }}</el-tag>
            <span v-if="!row.knowledgePoints.length" class="muted">未关联知识点</span>
          </div>
          <div class="mobile-stats">{{ (row.correctRate * 100).toFixed(0) }}% 正确率 · {{ row.attemptCount }} 次作答 · 区分度 {{ row.discrimination == null ? '—' : row.discrimination.toFixed(2) }} · {{ reviewLabel(row.reviewStatus) }}</div>
          <div class="mobile-q-actions">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-if="row.reviewStatus !== 'APPROVED'" link type="success" @click="review(row, 'APPROVE')">通过</el-button>
            <el-dropdown trigger="click" popper-class="row-more-menu" @command="handleCommand($event, row)">
              <el-button link class="more-trigger">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="versions">版本记录</el-dropdown-item>
                  <el-dropdown-item v-if="row.reviewStatus !== 'REJECTED'" command="reject" class="menu-warn" divided>退回修改</el-dropdown-item>
                  <el-dropdown-item v-if="row.status !== 'ARCHIVED'" command="archive" class="menu-danger" divided>归档（学生端隐藏）</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </article>
        <AsyncState v-if="!loading && items.length === 0" state="empty" :description="hasFilters ? '没有找到匹配的题目' : '还没有题目'">
          <template #actions>
            <el-button v-if="hasFilters" @click="resetFilters">清空筛选</el-button>
            <el-button v-else type="primary" @click="openCreate">新增题目</el-button>
          </template>
        </AsyncState>
        <div class="pager mobile-pager"><span>共 {{ total }} 题</span><el-pagination v-model:current-page="page" :page-size="size" :total="total" layout="prev, pager, next" small @current-change="load" /></div>
      </div>
    </template>

    <el-dialog v-model="versionsOpen" title="题目版本" width="480px">
      <el-table :data="versions" size="small" empty-text="还没有版本记录">
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column label="时间" min-width="180"><template #default="{ row }">{{ new Date(row.createdAt).toLocaleString('zh-CN') }}</template></el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="dialogOpen" :title="editingId ? '编辑题目' : '新增题目'" width="920px" destroy-on-close class="editor-dialog">
      <div class="editor-grid">
        <div class="editor-main">
          <div class="editor-section-title">题目内容</div>
          <el-form label-position="top">
            <el-form-item label="题型">
              <el-radio-group v-model="form.type" @change="typeChanged">
                <el-radio-button value="SINGLE_CHOICE">单选</el-radio-button>
                <el-radio-button value="MULTIPLE_CHOICE">多选</el-radio-button>
                <el-radio-button value="TRUE_FALSE">判断</el-radio-button>
                <el-radio-button value="MATERIAL">材料</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="题干"><el-input v-model="form.stem" type="textarea" :rows="3" placeholder="用一句话把问题问清楚，避免歧义" /></el-form-item>
            <el-form-item v-if="form.type !== 'MATERIAL'" label="选项与正确答案">
              <div class="options-editor">
                <div v-for="(opt, i) in optionRows" :key="i" class="option-row">
                  <span class="option-key">{{ opt.key }}</span>
                  <el-input v-model="opt.text" placeholder="选项内容" />
                  <el-checkbox v-if="form.type !== 'SINGLE_CHOICE'" :model-value="form.correctAnswers.includes(opt.key)" @change="toggleAnswer(opt.key)">正确</el-checkbox>
                  <el-radio v-else :model-value="form.correctAnswers[0]" :value="opt.key" @change="form.correctAnswers = [opt.key]">正确</el-radio>
                  <el-button v-if="optionRows.length > 2" link type="danger" @click="removeOption(i)">删</el-button>
                </div>
                <el-button link type="primary" @click="addOption">+ 增加选项</el-button>
              </div>
            </el-form-item>
            <el-form-item v-if="form.type === 'MATERIAL'" label="材料正文"><el-input v-model="form.material" type="textarea" :rows="4" placeholder="粘贴史料、图表说明或背景材料" /></el-form-item>
            <el-form-item label="解析"><el-input v-model="form.explanation" type="textarea" :rows="4" placeholder="说明正确答案依据，并解释错误选项为什么错" /></el-form-item>
          </el-form>
        </div>
        <aside class="editor-side">
          <div class="editor-section-title">分类与来源</div>
          <el-form label-position="top">
            <el-form-item label="知识点">
              <el-select v-model="form.knowledgePointIds" multiple filterable style="width:100%" placeholder="选择关联知识点">
                <el-option v-for="kp in knowledgePoints" :key="kp.id" :label="kp.name" :value="kp.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="年级"><el-input v-model="form.grade" placeholder="如 七年级" /></el-form-item>
            <el-form-item label="难度"><el-rate v-model="form.difficulty" :max="5" /></el-form-item>
            <el-form-item label="来源 / 出处"><el-input v-model="form.source" placeholder="如 《东京梦华录》" /></el-form-item>
            <el-form-item label="来源链接"><el-input v-model="sourceUrl" placeholder="https://... 可留空" /></el-form-item>
            <el-form-item label="来源站点"><el-input v-model="sourceSite" placeholder="如 国家博物馆" /></el-form-item>
            <el-form-item label="版权/授权备注"><el-input v-model="licenseNote" placeholder="如 自有 / 已授权 / 待确认" /></el-form-item>
            <div class="meta-row"><el-form-item label="考试年份"><el-input-number v-model="examYear" :min="2000" :max="2100" /></el-form-item><el-form-item label="考试地区"><el-input v-model="examRegion" placeholder="如 江西" /></el-form-item></div>
            <div class="meta-row"><el-form-item label="收录处数"><el-input-number v-model="duplicateCount" :min="1" :max="99" /></el-form-item><el-form-item label="知识拓展"><el-input v-model="knowledgeExtension" placeholder="可选，练习后展示" /></el-form-item></div>
            <el-form-item label="状态">
              <el-select v-model="status" style="width:100%"><el-option label="草稿" value="DRAFT" /><el-option label="已发布" value="PUBLISHED" /><el-option label="已归档" value="ARCHIVED" /></el-select>
            </el-form-item>
          </el-form>
          <p class="side-note">先存草稿，检查选项和答案后再发布。学生端只读取已发布题目。</p>
        </aside>
      </div>
      <template #footer>
        <el-button @click="dialogOpen = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存题目</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import {
  archiveAdminQuestion, createAdminQuestion, extractDocument, getAdminQuestion, listAdminKnowledgePoints,
  listAdminQuestions, listAdminQuestionVersions, reviewAdminQuestion, updateAdminQuestion,
  type AdminKnowledgePoint, type AdminQuestionRequest, type AdminQuestionView,
} from '@/api/admin';

const router = useRouter();
const items = ref<AdminQuestionView[]>([]);
const knowledgePoints = ref<AdminKnowledgePoint[]>([]);
const loading = ref(false);
const saving = ref(false);
const total = ref(0);
const page = ref(1);
const size = 20;
const dialogOpen = ref(false);
const editingId = ref<number | null>(null);
const filters = reactive({ q: '', type: '', status: '', knowledgePointId: undefined as number | undefined });
const form = reactive<AdminQuestionRequest>({
  type: 'SINGLE_CHOICE', stem: '', options: { A: '', B: '' }, correctAnswers: [],
  explanation: '', material: '', source: '', sourceUrl: '', sourceSite: '', licenseNote: '', examYear: null as number | null, examRegion: '', duplicateCount: 1, knowledgeExtension: '', difficulty: 3, grade: '七年级', status: 'DRAFT', knowledgePointIds: [],
});
const optionRows = ref([{ key: 'A', text: '' }, { key: 'B', text: '' }]);
const sourceUrl = ref('');
const sourceSite = ref('');
const licenseNote = ref('');
const examYear = ref<number | null>(null);
const examRegion = ref('');
const duplicateCount = ref(1);
const knowledgeExtension = ref('');
const status = ref('DRAFT');
const versionsOpen = ref(false);
const documentLoading = ref(false);
const versions = ref<{ id: number; version: number; editorId: number | null; createdAt: string }[]>([]);
const publishedCount = ref(0);
const loadError = ref('');
const hasFilters = computed(() => !!(filters.q.trim() || filters.type || filters.status || filters.knowledgePointId));

async function load(nextPage = page.value) {
  page.value = nextPage;
  loading.value = true;
  loadError.value = '';
  try {
    const result = await listAdminQuestions({
      q: filters.q || undefined, type: filters.type || undefined, status: filters.status || undefined,
      knowledgePointId: filters.knowledgePointId, page: page.value, size,
    });
    items.value = result.items;
    total.value = result.total;
    publishedCount.value = result.published;
  } catch (e) {
    items.value = [];
    loadError.value = e instanceof Error ? e.message : '加载题库失败';
  }
  finally { loading.value = false; }
}
function resetFilters() { filters.q = ''; filters.type = ''; filters.status = ''; filters.knowledgePointId = undefined; void load(1); }

function openCreate() {
  editingId.value = null;
  Object.assign(form, { type: 'SINGLE_CHOICE', stem: '', options: {}, correctAnswers: [], explanation: '', material: '', source: '', sourceUrl: '', sourceSite: '', licenseNote: '', examYear: null, examRegion: '', duplicateCount: 1, knowledgeExtension: '', difficulty: 3, grade: '七年级', status: 'DRAFT', knowledgePointIds: [] });
  optionRows.value = [{ key: 'A', text: '' }, { key: 'B', text: '' }];
  sourceUrl.value = ''; sourceSite.value = ''; licenseNote.value = '';
  examYear.value = null; examRegion.value = ''; duplicateCount.value = 1; knowledgeExtension.value = ''; status.value = 'DRAFT';
  dialogOpen.value = true;
}
async function openEdit(row: AdminQuestionView) {
  try {
    const data = await getAdminQuestion(row.id);
    editingId.value = data.id;
    Object.assign(form, {
      type: data.type, stem: data.stem, options: data.options, correctAnswers: [...data.correctAnswers],
      explanation: data.explanation || '', material: data.material || '', source: data.source || '',
      sourceUrl: (data as any).sourceUrl || '', sourceSite: (data as any).sourceSite || '', licenseNote: (data as any).licenseNote || '',
      examYear: (data as any).examYear ?? null, examRegion: (data as any).examRegion || '', duplicateCount: (data as any).duplicateCount ?? 1, knowledgeExtension: (data as any).knowledgeExtension || '',
      difficulty: data.difficulty, grade: data.grade, status: data.status, knowledgePointIds: data.knowledgePoints.map(k => k.id),
    });
    optionRows.value = Object.entries(data.options || {}).map(([key, text]) => ({ key, text }));
    if (optionRows.value.length < 2) optionRows.value = [{ key: 'A', text: '' }, { key: 'B', text: '' }];
    sourceUrl.value = data.sourceUrl || ''; sourceSite.value = data.sourceSite || ''; licenseNote.value = data.licenseNote || '';
    examYear.value = data.examYear ?? null; examRegion.value = data.examRegion || ''; duplicateCount.value = data.duplicateCount ?? 1; knowledgeExtension.value = data.knowledgeExtension || ''; status.value = data.status;
    dialogOpen.value = true;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载题目失败'); }
}
function typeChanged() {
  if (form.type === 'TRUE_FALSE') {
    optionRows.value = [{ key: 'T', text: '正确' }, { key: 'F', text: '错误' }];
    form.correctAnswers = [];
  } else if (form.type === 'MATERIAL') {
    optionRows.value = []; form.correctAnswers = []; form.material = form.material || '';
  } else if (optionRows.value.length < 2) {
    optionRows.value = [{ key: 'A', text: '' }, { key: 'B', text: '' }];
  }
}
function addOption() {
  const next = String.fromCharCode(65 + optionRows.value.length);
  if (optionRows.value.length >= 8) return;
  optionRows.value.push({ key: next, text: '' });
}
function removeOption(index: number) {
  const removed = optionRows.value[index].key;
  optionRows.value.splice(index, 1);
  form.correctAnswers = form.correctAnswers.filter(a => a !== removed);
}
function toggleAnswer(key: string) {
  form.correctAnswers = form.correctAnswers.includes(key)
    ? form.correctAnswers.filter(a => a !== key)
    : [...form.correctAnswers, key];
}
async function save() {
  if (!form.stem.trim()) { ElMessage.warning('请填写题干'); return; }
  if (form.type !== 'MATERIAL' && form.correctAnswers.length === 0) { ElMessage.warning('请选择正确答案'); return; }
  saving.value = true;
  try {
    const payload: AdminQuestionRequest = {
      ...form,
      options: Object.fromEntries(optionRows.value.map(o => [o.key, o.text])),
      stem: form.stem.trim(), grade: form.grade?.trim(),
      sourceUrl: sourceUrl.value || null, sourceSite: sourceSite.value || null, licenseNote: licenseNote.value || null,
      examYear: examYear.value, examRegion: examRegion.value || null, duplicateCount: duplicateCount.value || 1, knowledgeExtension: knowledgeExtension.value || null, status: status.value,
    };
    if (editingId.value) await updateAdminQuestion(editingId.value, payload);
    else await createAdminQuestion(payload);
    ElMessage.success(editingId.value ? '题目已更新' : '题目已创建');
    dialogOpen.value = false;
    await load();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
function exportCsv() { window.open('/kemai/api/v1/admin/export/questions.csv', '_blank', 'noopener'); }
async function onDocument(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  documentLoading.value = true;
  try {
    const result = await extractDocument(file);
    openCreate();
    form.material = result.text;
    ElMessage.success('已提取文档，请人工确认题干和答案后保存');
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '文档解析失败'); }
  finally { documentLoading.value = false; input.value = ''; }
}
async function showVersions(row: AdminQuestionView) {
  try {
    versions.value = await listAdminQuestionVersions(row.id);
    versionsOpen.value = true;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载版本失败'); }
}
async function review(row: AdminQuestionView, decision: 'APPROVE' | 'REJECT' | 'PENDING') {
  let comment = '';
  try {
    if (decision === 'APPROVE') {
      await ElMessageBox.confirm('通过后学生端立即可见，确认发布这道题？', '通过并发布', {
        confirmButtonText: '通过并发布', cancelButtonText: '取消', type: 'warning'
      });
    } else if (decision === 'REJECT') {
      const result = await ElMessageBox.prompt('请填写退回原因，便于修改。', '退回题目', { confirmButtonText: '退回', cancelButtonText: '取消' });
      comment = result.value;
    }
    await reviewAdminQuestion(row.id, decision, comment);
    ElMessage.success(decision === 'APPROVE' ? '已通过并发布' : '已退回');
    await load();
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e instanceof Error ? e.message : '审核失败'); }
}
function handleCommand(command: string, row: AdminQuestionView) {
  if (command === 'versions') void showVersions(row);
  else if (command === 'reject') void review(row, 'REJECT');
  else if (command === 'archive') void archive(row);
}
async function archive(row: AdminQuestionView) {
  try {
    await ElMessageBox.confirm('归档后学生端不再出现这道题，历史记录保留。', '归档题目');
    await archiveAdminQuestion(row.id);
    ElMessage.success('已归档');
    await load();
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e instanceof Error ? e.message : '归档失败'); }
}
function typeLabel(type: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type] || type; }
function statusLabel(status: string) { return { DRAFT: '草稿', PUBLISHED: '已发布', ARCHIVED: '已归档' }[status] || status; }
function reviewLabel(status: string) { return { DRAFT: '待审', PENDING: '待审', APPROVED: '已通过', REJECTED: '已退回', ARCHIVED: '已归档' }[status] || status; }
function statusType(status: string) { return status === 'PUBLISHED' ? 'success' : status === 'ARCHIVED' ? 'info' : 'warning'; }
onMounted(async () => {
  try { knowledgePoints.value = await listAdminKnowledgePoints(); } catch { /* ignore */ }
  await load(1);
});
</script>

<style scoped>
.bank-page { max-width: 1180px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.bank-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; padding: 18px 0 20px; }
.bank-head > div:first-child { flex: 1; min-width: 0; }
.kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-text); letter-spacing: .1em; }
.bank-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 8px; text-wrap: balance; }
.nowrap { white-space: nowrap; }
.bank-head p { margin: 0; font-size: var(--fs-helper); color: var(--muted); max-width: 620px; }
.head-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; flex-shrink: 0; }
.doc-upload { position: relative; display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 9px; padding: 8px 12px; font-size: var(--fs-caption); color: var(--teal-text); font-weight: 700; cursor: pointer; background: #fff; }
.doc-upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.bank-stats { display: flex; align-items: center; gap: 26px; background: var(--yellow-soft); border: 1px solid rgba(242,107,77,.14); border-radius: 16px; padding: 13px 18px; margin-bottom: 12px; }
.bank-stats div { display: flex; flex-direction: column; gap: 2px; }
.bank-stats span { font-size: var(--fs-2xs); color: var(--muted); letter-spacing: .06em; }
.bank-stats strong { font-family: var(--mono); font-size: 18px; }
.bank-stats .hint { margin-left: auto; font-size: var(--fs-2xs); color: var(--muted); max-width: 250px; line-height: 1.5; }
.filter-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 10px; }
.table-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-soft); }
.table-empty { padding: 22px 10px; text-align: center; }
.table-empty-title { margin: 0; font-size: var(--fs-body); color: var(--ink-2); }
.table-empty-hint { margin: 4px 0 12px; font-size: var(--fs-helper); color: var(--muted); }
.mobile-q-list { display: none; }
:global(.editor-dialog) { max-width: 94vw; margin-top: 5vh; }
:global(.editor-dialog .el-dialog__body) { max-height: 68vh; overflow-y: auto; padding-top: 4px; }
:global(.editor-dialog .el-dialog__footer) { border-top: 1px solid var(--line); padding-top: 12px; }
:global(.editor-dialog .el-dialog__header) { padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 4px; }
.stem-cell { display: flex; gap: 9px; align-items: flex-start; }
.stem-cell strong { display: block; font-size: var(--fs-body); font-weight: 600; line-height: 1.45; }
.stem-cell small { display: block; margin-top: 3px; font-size: var(--fs-2xs); color: var(--muted); }
.type-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 5px; background: var(--teal); flex-shrink: 0; }
.type-dot.multiple_choice { background: var(--coral); }
.type-dot.true_false { background: #c9a227; }
.type-dot.material { background: #7d6aa8; }
.kp-tag { margin: 2px 3px 2px 0; }
.stat-cell strong { display: block; font-family: var(--mono); font-size: var(--fs-helper); }
.stat-cell small { display: block; margin-top: 2px; font-size: var(--fs-2xs); color: var(--muted); }
.review-tag { margin-left: 3px; }
.mobile-stats { font-size: var(--fs-2xs); color: var(--muted); margin-bottom: 5px; }
.muted { color: var(--muted); font-size: var(--fs-2xs); }
.pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; border-top: 1px solid var(--line); font-size: var(--fs-2xs); color: var(--muted); }
.mobile-pager { display: none; }
.more-trigger { padding: 4px 6px; }
.editor-grid { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 26px; align-items: start; }
.editor-dialog :deep(.el-dialog__body) { max-height: 70vh; overflow-y: auto; padding-top: 4px; }
.editor-dialog :deep(.el-dialog__footer) { border-top: 1px solid var(--line); padding-top: 12px; }
.editor-section-title { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .08em; margin: 2px 0 12px; padding-bottom: 7px; border-bottom: 1px solid var(--line); }
.editor-main :deep(.el-form-item), .editor-side :deep(.el-form-item) { margin-bottom: 14px; }
.editor-main :deep(.el-textarea__inner) { line-height: 1.7; }
.editor-side { border-left: 1px solid var(--line); padding-left: 20px; }
.meta-row { display: grid; grid-template-columns: 1fr; gap: 0; }
.editor-side :deep(.el-input-number) { width: 100%; }
.side-note { font-size: var(--fs-2xs); line-height: 1.6; color: var(--muted); border-top: 1px dashed var(--line); padding-top: 10px; }
.options-editor { display: flex; flex-direction: column; gap: 7px; width: 100%; }
.option-row { display: flex; align-items: center; gap: 8px; }
.option-key { width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; background: var(--yellow-soft); font-family: var(--mono); font-size: var(--fs-2xs); color: var(--ink-2); flex-shrink: 0; }
.option-row .el-input { flex: 1; }
@media (max-width: 760px) {
  .bank-head { flex-direction: column; align-items: flex-start; }
  .bank-stats { flex-wrap: wrap; gap: 14px; }
  .bank-stats .hint { margin-left: 0; }
  .filter-bar { display: grid; grid-template-columns: 1fr 1fr; }
  .filter-bar .el-input, .filter-bar .el-select { width: 100% !important; }
  .filter-bar .el-button:first-of-type { grid-column: span 2; }
  .filter-bar .el-button:last-of-type { justify-self: start; }
  .table-card { display: none; }
  .mobile-q-list { display: flex; flex-direction: column; gap: 9px; }
  .mobile-pager { display: flex; margin-top: 2px; border: 1px solid var(--line); border-radius: 12px; background: #fff; }
  .mobile-q-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 13px; box-shadow: var(--shadow-soft); }
  .mobile-q-top { display: flex; align-items: center; gap: 7px; margin-bottom: 7px; }
  .mobile-type { flex: 1; font-size: var(--fs-2xs); color: var(--muted); }
  .mobile-q-card strong { display: block; font-size: var(--fs-helper); line-height: 1.55; }
  .mobile-kps { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0; }
  .mobile-q-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 2px; border-top: 1px dashed var(--line); padding-top: 7px; }
  .editor-grid { grid-template-columns: 1fr; }
  .editor-side { border-left: 0; border-top: 1px solid var(--line); padding: 14px 0 0; }
  .editor-dialog :deep(.el-dialog__body) { max-height: 72vh; }
}
</style>