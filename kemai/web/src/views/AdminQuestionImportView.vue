<template>
  <section class="import-page">
    <div class="page-head">
      <div>
        <span class="kicker">管理员 · 题库</span>
        <h2>先预览，再入库。</h2>
        <p>模板、校验、错误报告和批次回滚，比直接粘贴 JSON 更稳。</p>
      </div>
      <el-button @click="router.push('/admin/questions')">返回题库</el-button>
    </div>

    <div class="format-card">
      <div class="format-head"><strong>导入格式要求</strong><span>建议先下载模板，再按模板填写；自由表头需做字段映射。</span></div>
      <div class="format-grid">
        <span><b>必填</b> type / stem / options / correctAnswers / explanation / source / grade / knowledgePointIds</span>
        <span><b>题型</b> SINGLE_CHOICE、MULTIPLE_CHOICE、TRUE_FALSE</span>
        <span><b>JSON</b> options 为对象，correctAnswers 为数组，例如 ["A"]</span>
        <span><b>解析</b> 至少 20 字；来源不得为空；知识点 ID 必须存在</span>
        <span><b>可选</b> material / sourceUrl / sourceSite / licenseNote / examYear / examRegion / duplicateCount / knowledgeExtension</span>
      </div>
      <div class="format-actions"><a class="template" href="/kemai/api/v1/admin/questions/template" target="_blank">下载 CSV 模板</a><a class="template" href="/kemai/api/v1/admin/questions/template.xlsx" target="_blank">下载 Excel 模板</a></div>
    </div>

    <div class="import-card">
      <p class="source-note">粘贴 JSON，或上传 CSV / Excel 文件预览。支持单选、多选、判断；材料题请用编辑器维护。</p>
      <el-input v-model="text" type="textarea" :rows="9" placeholder='[{"type":"SINGLE_CHOICE","stem":"...","options":{"A":"...","B":"..."},"correctAnswers":["A"],"knowledgePointIds":[1]}]' />
      <div class="foot">
        <span>字段：type / stem / options / correctAnswers / knowledgePointIds / source</span>
        <div class="foot-actions">
          <a class="template" href="/kemai/api/v1/admin/questions/template" target="_blank">下载 CSV 模板</a>
          <label class="upload"><input type="file" accept=".csv" @change="prepareMapping($event, 'csv')" />预览 CSV</label>
          <label class="upload"><input type="file" accept=".xlsx,.xls" @change="prepareMapping($event, 'excel')" />预览 Excel</label>
          <el-button type="primary" :loading="saving" @click="previewJson">预览 JSON</el-button>
        </div>
      </div>
    </div>

    <template v-if="preview">
      <div class="preview-stats">
        <div><span>总行数</span><strong>{{ preview.total }}</strong></div>
        <div class="ok"><span>有效</span><strong>{{ preview.valid }}</strong></div>
        <div class="bad"><span>错误</span><strong>{{ preview.invalid }}</strong></div>
        <div class="warn"><span>疑似重复</span><strong>{{ preview.duplicates }}</strong></div>
        <el-button type="primary" :disabled="preview.valid === 0" :loading="committing" class="commit" @click="commit">
          确认导入 {{ preview.valid }} 道
        </el-button>
      </div>

      <div v-if="preview.errors.length" class="error-panel">
        <strong>需要修正</strong>
        <div v-for="err in preview.errors" :key="err.rowNumber + err.message" class="error-line">
          第 {{ err.rowNumber }} 行：{{ err.message }}
        </div>
      </div>

      <div class="preview-table">
        <el-table :data="preview.rows" max-height="420" size="small">
          <el-table-column prop="rowNumber" label="#" width="55" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }"><el-tag size="small" :type="row.status === 'VALID' ? 'success' : row.status === 'DUPLICATE' ? 'warning' : 'danger'">{{ statusLabel(row.status) }}</el-tag></template>
          </el-table-column>
          <el-table-column label="题干" min-width="300"><template #default="{ row }">{{ row.data?.stem || '—' }}</template></el-table-column>
          <el-table-column label="题型" width="80"><template #default="{ row }">{{ typeLabel(row.data?.type) }}</template></el-table-column>
          <el-table-column label="提示" min-width="180"><template #default="{ row }">{{ row.message || '—' }}</template></el-table-column>
        </el-table>
      </div>
    </template>

    <el-dialog v-model="mapOpen" title="字段映射" width="560px" destroy-on-close>
      <p class="map-tip">把文件里的列对应到题目字段。未映射的列会被忽略。</p>
      <div class="map-grid">
        <div v-for="field in mappingFields" :key="field.key" class="map-row">
          <span>{{ field.label }}<b v-if="field.required">*</b></span>
          <el-select v-model="mapping[field.key]" clearable placeholder="忽略此字段" style="flex:1">
            <el-option v-for="h in headers" :key="h" :label="h" :value="h" />
          </el-select>
        </div>
      </div>
      <template #footer><el-button @click="mapOpen = false">取消</el-button><el-button type="primary" @click="confirmMapping">使用映射并预览</el-button></template>
    </el-dialog>

    <div class="history-head"><span>导入批次</span><el-button link @click="loadBatches">刷新</el-button></div>
    <AsyncState v-if="batchesError" state="error" title="导入批次加载失败" :detail="batchesError" retry-label="重新加载" @retry="loadBatches" />
    <template v-else>
      <div class="batch-table">
      <el-table :data="batches" v-loading="loadingBatches" size="small" empty-text="还没有导入批次">
        <el-table-column prop="fileName" label="文件" min-width="180" />
        <el-table-column prop="totalRows" label="总数" width="70" />
        <el-table-column prop="importedRows" label="入库" width="70" />
        <el-table-column prop="failedRows" label="失败" width="70" />
        <el-table-column label="状态" width="110"><template #default="{ row }"><el-tag size="small">{{ batchStatus(row.status) }}</el-tag></template></el-table-column>
        <el-table-column label="时间" width="170"><template #default="{ row }">{{ formatTime(row.createdAt) }}</template></el-table-column>
        <el-table-column label="操作" width="90"><template #default="{ row }"><el-button v-if="row.status === 'COMPLETED'" link type="danger" @click="rollback(row)">回滚</el-button></template></el-table-column>
      </el-table>
      </div>
      <div class="mobile-batches">
        <article v-for="row in batches" :key="row.id" class="batch-card">
          <div class="batch-top"><strong>{{ row.fileName }}</strong><el-tag size="small">{{ batchStatus(row.status) }}</el-tag></div>
          <span>总数 {{ row.totalRows }} · 入库 {{ row.importedRows }} · 失败 {{ row.failedRows }}</span>
          <small>{{ formatTime(row.createdAt) }}</small>
          <el-button v-if="row.status === 'COMPLETED'" link type="danger" @click="rollback(row)">回滚</el-button>
        </article>
        <el-empty v-if="!loadingBatches && batches.length === 0" description="还没有导入批次" />
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import {
  commitImport, getCsvHeaders, getExcelHeaders, listImportBatches, previewQuestions, previewQuestionsCsv, previewQuestionsExcel,
  rollbackImportBatch, type ImportBatch, type ImportPreview, type QuestionImportRow,
} from '@/api/admin';

const router = useRouter();
const text = ref('');
const saving = ref(false);
const committing = ref(false);
const loadingBatches = ref(false);
const batchesError = ref('');
const preview = ref<ImportPreview | null>(null);
const batches = ref<ImportBatch[]>([]);
const fileName = ref('json-paste');
const mapOpen = ref(false);
const headers = ref<string[]>([]);
const mapping = ref<Record<string, string>>({});
const pendingFile = ref<File | null>(null);
const pendingKind = ref<'csv' | 'excel'>('csv');
const mappingFields = [
  { key: 'type', label: '题型', required: true },
  { key: 'stem', label: '题干', required: true },
  { key: 'options', label: '选项 JSON', required: true },
  { key: 'correctAnswers', label: '答案 JSON', required: true },
  { key: 'explanation', label: '解析', required: true },
  { key: 'material', label: '材料', required: false },
  { key: 'source', label: '来源', required: true },
  { key: 'difficulty', label: '难度', required: false },
  { key: 'grade', label: '年级', required: true },
  { key: 'knowledgePointIds', label: '知识点 ID', required: true },
  { key: 'sourceUrl', label: '来源链接', required: false },
  { key: 'sourceSite', label: '来源站点', required: false },
  { key: 'licenseNote', label: '版权备注', required: false },
  { key: 'examYear', label: '考试年份', required: false },
  { key: 'examRegion', label: '考试地区', required: false },
  { key: 'duplicateCount', label: '收录处数', required: false },
  { key: 'knowledgeExtension', label: '知识拓展', required: false },
];

async function previewJson() {
  try {
    const rows = JSON.parse(text.value) as QuestionImportRow[];
    if (!Array.isArray(rows) || rows.length === 0) throw new Error('请输入题目数组');
    saving.value = true;
    fileName.value = 'json-paste';
    preview.value = await previewQuestions(rows);
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '预览失败'); }
  finally { saving.value = false; }
}
async function prepareMapping(event: Event, kind: 'csv' | 'excel') {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  saving.value = true;
  try {
    headers.value = kind === 'csv' ? await getCsvHeaders(file) : await getExcelHeaders(file);
    if (!headers.value.length) throw new Error('没有读取到表头');
    pendingFile.value = file;
    pendingKind.value = kind;
    fileName.value = file.name;
    mapping.value = autoMapping(headers.value);
    mapOpen.value = true;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '读取表头失败'); }
  finally { saving.value = false; input.value = ''; }
}
function autoMapping(cols: string[]) {
  const result: Record<string, string> = {};
  for (const field of mappingFields) {
    const exact = cols.find(h => h.toLowerCase() === field.key.toLowerCase() || h === field.label);
    if (exact) result[field.key] = exact;
  }
  return result;
}
async function confirmMapping() {
  if (!pendingFile.value) return;
  if (!mapping.value.type || !mapping.value.stem || !mapping.value.options || !mapping.value.correctAnswers
      || !mapping.value.explanation || !mapping.value.source || !mapping.value.grade || !mapping.value.knowledgePointIds) {
    ElMessage.warning('请映射题型、题干、选项、答案、解析、来源、年级和知识点');
    return;
  }
  saving.value = true;
  mapOpen.value = false;
  try {
    preview.value = pendingKind.value === 'csv'
      ? await previewQuestionsCsv(pendingFile.value, mapping.value)
      : await previewQuestionsExcel(pendingFile.value, mapping.value);
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '预览失败'); }
  finally { saving.value = false; }
}
async function commit() {
  if (!preview.value || preview.value.valid === 0) return;
  committing.value = true;
  try {
    const rows = preview.value.rows.map(r => r.data);
    const result = await commitImport(fileName.value, rows);
    ElMessage.success('已导入 ' + result.imported + ' 道题，批次 #' + result.batchId);
    preview.value = null;
    text.value = '';
    await loadBatches();
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '导入失败'); }
  finally { committing.value = false; }
}
async function loadBatches() {
  loadingBatches.value = true;
  batchesError.value = '';
  try { batches.value = await listImportBatches(); }
  catch (e) {
    batches.value = [];
    batchesError.value = e instanceof Error ? e.message : '加载批次失败';
  }
  finally { loadingBatches.value = false; }
}
async function rollback(row: ImportBatch) {
  try {
    await ElMessageBox.confirm('回滚会将这个批次导入的题目归档，历史数据保留。', '回滚批次');
    const result = await rollbackImportBatch(row.id);
    ElMessage.success('已归档 ' + result.archived + ' 道题');
    await loadBatches();
  } catch (e) { if (e !== 'cancel' && e !== 'close') ElMessage.error(e instanceof Error ? e.message : '回滚失败'); }
}
function statusLabel(status: string) { return { VALID: '有效', INVALID: '错误', DUPLICATE: '重复' }[status] || status; }
function typeLabel(type?: string) { return { SINGLE_CHOICE: '单选', MULTIPLE_CHOICE: '多选', TRUE_FALSE: '判断', MATERIAL: '材料' }[type || ''] || '—'; }
function batchStatus(status: string) { return { IMPORTING: '导入中', COMPLETED: '已完成', FAILED: '失败', ROLLED_BACK: '已回滚' }[status] || status; }
function formatTime(v: string) { return new Date(v).toLocaleString('zh-CN'); }
onMounted(loadBatches);
onBeforeRouteLeave(async () => {
  if (!text.value.trim()) return true;
  try {
    await ElMessageBox.confirm('粘贴的内容还没有导入，离开后会丢失。', '离开导入页', {
      confirmButtonText: '确认离开', cancelButtonText: '继续编辑', type: 'warning'
    });
    return true;
  } catch {
    return false;
  }
});
</script>

<style scoped>
.import-page { max-width: 1080px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.format-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; margin-bottom: 10px; box-shadow: var(--shadow-soft); }
.format-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
.format-head strong { font-size: 13px; }
.format-head span { font-size: var(--fs-2xs); color: var(--muted); }
.format-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 16px; font-size: var(--fs-2xs); color: var(--muted); line-height: 1.6; }
.format-grid b { color: var(--coral-text); margin-right: 4px; }
.format-actions { display: flex; gap: 14px; margin-top: 10px; }
.import-card { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px; box-shadow: var(--shadow-soft); }
.source-note { margin: 0 0 10px; font-size: var(--fs-2xs); color: var(--muted); }
.foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 10px; font-size: var(--fs-2xs); color: var(--muted); }
.foot-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.template { color: var(--coral-text); font-weight: 700; }
.upload { position: relative; color: var(--teal-text); font-weight: 700; cursor: pointer; }
.upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.preview-stats { display: flex; align-items: center; gap: 24px; background: var(--yellow-soft); border: 1px solid rgba(242,107,77,.14); border-radius: 14px; padding: 12px 16px; margin-top: 12px; }
.preview-stats div { display: flex; flex-direction: column; gap: 2px; }
.preview-stats span { font-size: var(--fs-2xs); color: var(--muted); }
.preview-stats strong { font-family: var(--mono); font-size: 18px; }
.preview-stats .ok strong { color: var(--teal-text); }
.preview-stats .bad strong { color: #c04842; }
.preview-stats .warn strong { color: #b0831d; }
.preview-stats .commit { margin-left: auto; }
.error-panel { background: #fff5f2; border: 1px solid rgba(192,72,66,.2); border-radius: 12px; padding: 10px 12px; margin-top: 10px; font-size: var(--fs-caption); color: #8b3f39; }
.error-line { margin-top: 4px; }
.preview-table { margin-top: 10px; background: #fff; border: 1px solid var(--line); border-radius: 14px; overflow-x: auto; }
.preview-table :deep(.el-table) { min-width: 620px; }
.batch-table { overflow-x: auto; }
.batch-table :deep(.el-table) { min-width: 620px; }
.mobile-batches { display: none; }
.history-head { display: flex; justify-content: space-between; align-items: center; margin: 22px 0 8px; font-family: var(--mono); font-size: var(--fs-caption); color: var(--muted); }
.map-tip { font-size: var(--fs-caption); color: var(--muted); margin: 0 0 12px; }
.map-grid { display: flex; flex-direction: column; gap: 8px; }
.map-row { display: flex; align-items: center; gap: 12px; font-size: var(--fs-helper); }
.map-row span { width: 92px; flex-shrink: 0; color: var(--ink-2); }
.map-row b { color: var(--coral-text); margin-left: 2px; }
:global(.el-dialog) { max-width: 94vw; }
@media (max-width: 760px) {
  .page-head { flex-direction: column; align-items: flex-start; gap: 8px; }
  .format-grid { grid-template-columns: 1fr; }
  .format-head { flex-direction: column; gap: 4px; }
  .format-actions { flex-wrap: wrap; gap: 8px; }
  .format-actions .template { flex: 1 1 auto; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 10px; border: 1px solid var(--line); border-radius: 8px; }
  .preview-stats { flex-wrap: wrap; gap: 14px; }
  .preview-stats .commit { margin-left: 0; width: 100%; }
  .foot { flex-direction: column; align-items: flex-start; }
  .foot-actions { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .foot-actions .template, .foot-actions .upload { display: flex; align-items: center; justify-content: center; min-height: 44px; text-align: center; border: 1px solid var(--line); border-radius: 8px; padding: 7px 4px; color: var(--ink-2); }
  .foot-actions .template { color: var(--coral-text); }
  .foot-actions .upload { color: var(--teal-text); }
  .foot-actions .el-button { grid-column: span 2; width: 100%; margin-left: 0; }
  .batch-table { display: none; }
  .mobile-batches { display: flex; flex-direction: column; gap: 8px; }
  .batch-card { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 11px 13px; box-shadow: var(--shadow-soft); }
  .batch-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .batch-card strong { font-size: var(--fs-helper); font-weight: 600; }
  .batch-card span, .batch-card small { display: block; margin-top: 4px; font-size: var(--fs-2xs); color: var(--muted); }
  .batch-card .el-button { margin-top: 4px; padding: 0; }
}
</style>