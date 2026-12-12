<template>
  <section class="material-page">
    <header class="page-head">
      <div><span class="kicker">管理员 · 材料题组</span><h2>一段材料，几问连答。</h2><p>材料只录一次，子题各自选项和解析；学生练习时会看到同一段材料。</p></div>
      <div><el-button @click="router.push('/admin/questions')">返回题库</el-button><el-button type="primary" :loading="saving" @click="save">保存题组</el-button></div>
    </header>
    <el-form label-position="top" class="form-card">
      <el-form-item label="材料正文"><el-input v-model="form.material" type="textarea" :rows="5" placeholder="粘贴史料、图表说明或情境材料" /></el-form-item>
      <el-form-item label="题组标题"><el-input v-model="form.title" placeholder="例如：宋代城市生活材料组" /></el-form-item>
      <div class="meta-row"><el-form-item label="年级"><el-input v-model="form.grade" style="width:140px" /></el-form-item><el-form-item label="难度"><el-input-number v-model="form.difficulty" :min="1" :max="5" /></el-form-item></div>
    </el-form>
    <div class="child-head"><h2>子题</h2><el-button @click="addChild">加一问</el-button></div>
    <article v-for="(child, i) in form.children" :key="i" class="child-card">
      <div class="child-top"><strong>第 {{ i + 1 }} 问</strong><el-button link type="danger" :disabled="form.children.length === 1" @click="removeChild(i)">移除</el-button></div>
      <el-input v-model="child.stem" type="textarea" :rows="2" placeholder="这一问具体问什么" />
      <div class="options"><el-input v-for="key in keyOptions" :key="key" v-model="child.options[key]" :placeholder="key + ' 选项'" /></div>
      <div class="answer-row"><el-select v-model="child.correct" style="width:100px"><el-option v-for="key in keyOptions" :key="key" :label="key" :value="key" /></el-select><el-input v-model="child.explanation" placeholder="解析" /></div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { http } from '@/api/http';
const router = useRouter();
const saving = ref(false);
const keyOptions = ['A', 'B', 'C', 'D'] as const;
type ChildForm = { stem: string; options: Record<string, string>; correct: string; explanation: string };
const newChild = (): ChildForm => ({ stem: '', options: { A: '', B: '', C: '', D: '' }, correct: 'A', explanation: '' });
const form = reactive<{ material: string; title: string; grade: string; difficulty: number; children: ChildForm[] }>({
  material: '', title: '', grade: '七年级', difficulty: 3, children: [newChild()]
});
function addChild() { form.children.push(newChild()); }
function removeChild(i: number) { form.children.splice(i, 1); }
async function save() {
  if (form.material.trim().length < 10 || !form.title.trim()) { ElMessage.warning('请填写材料正文和题组标题'); return; }
  if (form.children.some(c => !c.stem.trim() || !c.options[c.correct]?.trim())) { ElMessage.warning('每问都要有题干和正确选项'); return; }
  saving.value = true;
  try {
    await http.post('/admin/questions/material-set', {
      material: form.material, title: form.title, grade: form.grade, difficulty: form.difficulty,
      children: form.children.map(c => ({ stem: c.stem, options: c.options, correctAnswers: [c.correct], explanation: c.explanation }))
    });
    ElMessage.success('材料题组已保存，进入审校队列');
    await router.push('/admin/questions');
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
</script>

<style scoped>
.material-page { max-width: 900px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.form-card, .child-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px; box-shadow: var(--shadow-soft); margin-bottom: 10px; }
.meta-row { display: flex; gap: 10px; }
.child-head { display: flex; justify-content: space-between; align-items: center; margin: 16px 0 8px; }
.child-head h2 { font-size: 14px; margin: 0; }
.child-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.options { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }
.answer-row { display: flex; gap: 8px; margin-top: 8px; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .options { grid-template-columns: 1fr; } }
</style>