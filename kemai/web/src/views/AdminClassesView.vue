<template>
  <section class="admin-page">
    <header class="page-head">
      <div><span class="kicker">管理员 · 班级</span><h2>班级概览</h2><p>看每个班的人数、本周活跃和整体正确率。</p></div>
      <div class="head-actions"><el-button @click="exportCsv">导出 CSV</el-button><el-button type="primary" @click="openCreate">新建班级</el-button></div>
    </header>
    <AsyncState v-if="loadError" state="error" title="班级加载失败" :detail="loadError" retry-label="重新加载" @retry="load" />
    <div v-else class="class-grid" v-loading="loading">
      <article v-for="c in classes" :key="c.id" class="class-card">
        <span class="class-grade">{{ c.grade || '未设年级' }}</span>
        <h2>{{ c.name }}</h2>
        <div class="class-metrics">
          <div><strong>{{ c.studentCount }}</strong><span>学生</span></div>
          <div><strong>{{ c.activeStudents }}</strong><span>本周活跃</span></div>
          <div><strong>{{ c.mastery }}%</strong><span>平均掌握</span></div>
        </div>
        <div class="class-bar"><i :style="{ width: c.mastery + '%' }"></i></div>
        <div class="class-actions"><el-button link type="primary" @click="openAssign(c)">调整学生</el-button><el-button link type="danger" @click="graduate(c)">标记毕业</el-button></div>
      </article>
      <AsyncState v-if="!loading && classes.length === 0" state="empty" description="还没有班级">
        <template #actions><el-button type="primary" @click="openCreate">新建第一个班级</el-button></template>
      </AsyncState>
    </div>

    <el-dialog v-model="createOpen" title="新建班级" width="420px">
      <el-form label-position="top"><el-form-item label="班级名称"><el-input v-model="newName" placeholder="如 七年级（3）班" /></el-form-item><el-form-item label="年级"><el-input v-model="newGrade" placeholder="如 七年级" /></el-form-item></el-form>
      <template #footer><el-button @click="createOpen = false">取消</el-button><el-button type="primary" :loading="saving" @click="saveClass">创建</el-button></template>
    </el-dialog>

    <el-dialog v-model="assignOpen" :title="'调整「' + (selectedClass?.name || '') + '」的学生'" width="520px">
      <el-select v-model="selectedIds" multiple filterable style="width:100%" aria-label="选择学生" placeholder="选择学生">
        <el-option v-for="s in students" :key="s.id" :label="s.displayName + ' · ' + (s.className || '未分班')" :value="s.id" />
      </el-select>
      <template #footer><el-button @click="assignOpen = false">取消</el-button><el-button type="primary" :loading="saving" @click="saveAssign">保存</el-button></template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { assignClassStudents, createClass, graduateClass, listClassOverview, listUsers, type ClassOverview, type UserView } from '@/api/admin';
const classes = ref<ClassOverview[]>([]);
const loading = ref(false);
const loadError = ref('');
const createOpen = ref(false);
const assignOpen = ref(false);
const saving = ref(false);
const newName = ref('');
const newGrade = ref('');
const selectedClass = ref<ClassOverview | null>(null);
const selectedIds = ref<number[]>([]);
const students = ref<UserView[]>([]);
async function load() {
  loading.value = true;
  loadError.value = '';
  try { classes.value = await listClassOverview(); }
  catch (e) { classes.value = []; loadError.value = e instanceof Error ? e.message : '加载班级失败'; }
  finally { loading.value = false; }
}
function exportCsv() { window.open('/kemai/api/v1/admin/export/classes.csv', '_blank', 'noopener'); }
function openCreate() { newName.value = ''; newGrade.value = ''; createOpen.value = true; }
async function saveClass() {
  if (!newName.value.trim()) { ElMessage.warning('请填写班级名称'); return; }
  saving.value = true;
  try { await createClass({ name: newName.value.trim(), grade: newGrade.value.trim() }); ElMessage.success('班级已创建'); createOpen.value = false; await load(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '创建班级失败'); }
  finally { saving.value = false; }
}
async function openAssign(c: ClassOverview) {
  selectedClass.value = c;
  try { students.value = (await listUsers({ role: 'STUDENT', page: 1, pageSize: 200 })).records; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载学生失败'); return; }
  selectedIds.value = students.value.filter(s => s.className === c.name).map(s => s.id);
  assignOpen.value = true;
}
async function saveAssign() {
  if (!selectedClass.value) return;
  saving.value = true;
  try { await assignClassStudents(selectedClass.value.id, selectedIds.value); ElMessage.success('学生已调整'); assignOpen.value = false; await load(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '调整失败'); }
  finally { saving.value = false; }
}
async function graduate(c: ClassOverview) {
  try { await ElMessageBox.confirm('标记毕业后，班级会保留历史，但不再作为当前班级使用。', '标记毕业'); } catch { return; }
  try { await graduateClass(c.id); ElMessage.success('班级已标记毕业'); await load(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '操作失败'); }
}
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 1100px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.head-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.class-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.class-grid > .class-card:last-child:nth-child(odd) { grid-column: 1 / -1; }
.class-grid > .async-state { grid-column: 1 / -1; }
.class-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 17px; box-shadow: var(--shadow-soft); }
.class-grade { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.class-card h2 { font-size: 20px; letter-spacing: -.04em; margin: 7px 0 14px; }
.class-metrics { display: flex; gap: 22px; }
.class-metrics div { display: flex; flex-direction: column; gap: 2px; }
.class-metrics strong { font-family: var(--mono); font-size: 18px; }
.class-metrics span { font-size: var(--fs-2xs); color: var(--muted); }
.class-bar { height: 5px; background: #f1ece5; border-radius: 99px; margin-top: 14px; overflow: hidden; }
.class-bar i { display: block; height: 100%; background: var(--teal); border-radius: 99px; }
.class-actions { display: flex; justify-content: flex-end; gap: 2px; border-top: 1px dashed var(--line); margin-top: 12px; padding-top: 7px; }
.class-actions .el-button { margin-left: 0; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .class-grid { grid-template-columns: 1fr; } .class-grid > .class-card:last-child:nth-child(odd) { grid-column: auto; } }
</style>