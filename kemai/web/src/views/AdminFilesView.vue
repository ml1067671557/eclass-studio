<template>
  <section class="files-page">
    <div class="page-head">
      <div>
        <span class="kicker">管理员 · 文件</span>
        <h2>文件与素材</h2>
        <p>上传后写入元数据，预览使用 MinIO 签名 URL。</p>
      </div>
      <label class="upload">
        <input type="file" @change="onFile" />
        <span>上传文件</span>
      </label>
    </div>
    <el-table :data="files" v-loading="loading" empty-text="还没有文件">
      <el-table-column prop="originalName" label="文件名" min-width="200" />
      <el-table-column prop="contentType" label="类型" width="140" />
      <el-table-column label="大小" width="100">
        <template #default="{ row }">{{ formatSize(row.sizeBytes) }}</template>
      </el-table-column>
      <el-table-column label="上传时间" width="170">
        <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button v-if="row.url" link type="primary" @click="preview(row)">预览</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="previewOpen" :title="previewTitle" width="900px" class="doc-preview-dialog" @closed="clearPreview">
      <div class="preview-shell" v-loading="previewLoading">
        <div ref="previewHost" class="preview-host"></div>
        <el-empty v-if="previewError" :description="previewError" />
      </div>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { deleteFile, listFiles, uploadFile, type FileView } from '@/api/admin';

const files = ref<FileView[]>([]);
const loading = ref(false);
const previewOpen = ref(false);
const previewLoading = ref(false);
const previewError = ref('');
const previewTitle = ref('文件预览');
const previewHost = ref<HTMLDivElement | null>(null);

async function load() {
  loading.value = true;
  try { files.value = await listFiles(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载文件失败'); }
  finally { loading.value = false; }
}
async function onFile(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    await uploadFile(file);
    ElMessage.success('上传成功');
    input.value = '';
    await load();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '上传失败');
  }
}
function fileKind(row: FileView) {
  const name = row.originalName.toLowerCase();
  if (name.endsWith('.pdf') || row.contentType.includes('pdf')) return 'pdf';
  if (name.endsWith('.docx') || row.contentType.includes('wordprocessingml')) return 'docx';
  return 'other';
}
async function preview(row: FileView) {
  if (!row.url) return;
  const kind = fileKind(row);
  if (kind === 'other') { window.open(row.url, '_blank', 'noopener'); return; }
  previewTitle.value = row.originalName;
  previewError.value = '';
  previewOpen.value = true;
  previewLoading.value = true;
  await nextTick();
  const host = previewHost.value;
  if (!host) return;
  host.innerHTML = '';
  try {
    if (kind === 'pdf') await renderPdf(row.url, host);
    else await renderDocx(row.url, host);
  } catch (e) {
    previewError.value = e instanceof Error ? e.message : '预览失败，可下载原文件查看';
  } finally { previewLoading.value = false; }
}
async function renderPdf(url: string, host: HTMLDivElement) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = (worker as { default: string }).default;
  const data = await fetch(url).then(r => r.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const viewport = page.getViewport({ scale: 1.35 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width; canvas.height = viewport.height;
    canvas.className = 'pdf-page';
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    await page.render({ canvasContext: ctx, viewport }).promise;
    host.appendChild(canvas);
  }
}
async function renderDocx(url: string, host: HTMLDivElement) {
  const blob = await fetch(url).then(r => r.blob());
  const { renderAsync } = await import('docx-preview');
  await renderAsync(blob, host, undefined, { className: 'docx-preview', inWrapper: true, breakPages: true });
}
function clearPreview() {
  if (previewHost.value) previewHost.value.innerHTML = '';
  previewError.value = '';
}
async function remove(row: FileView) {
  try {
    await deleteFile(row.id);
    ElMessage.success('文件已删除');
    await load();
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '删除失败');
  }
}
function formatSize(bytes: number) { return bytes > 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB'; }
function formatTime(value: string) { return new Date(value).toLocaleString('zh-CN'); }
onMounted(load);
</script>

<style scoped>
.files-page { max-width: 1000px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.upload { position: relative; display: inline-flex; align-items: center; background: var(--coral-text); color: #fff; border-radius: 9px; padding: 9px 14px; font-size: var(--fs-helper); font-weight: 700; cursor: pointer; }
.upload input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.preview-shell { min-height: 320px; max-height: 68vh; overflow: auto; background: #faf8f5; border-radius: 10px; padding: 12px; }
.preview-host { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.preview-host :deep(canvas.pdf-page) { max-width: 100%; height: auto; box-shadow: 0 2px 12px rgba(0,0,0,.08); background: #fff; }
.preview-host :deep(.docx-preview) { background: #fff; padding: 18px; box-shadow: 0 2px 12px rgba(0,0,0,.08); max-width: 100%; }
:global(.doc-preview-dialog) { max-width: 94vw; }
@media (max-width: 760px) { .preview-shell { max-height: 72vh; padding: 6px; } }
</style>