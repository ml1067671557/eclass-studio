<template>
  <section class="settings-page">
    <div class="page-head">
      <div>
        <span class="kicker">管理员 · 测验设置</span>
        <h2>阶段测验规则</h2>
        <p>题量、时长和及格线会影响下一次测验。</p>
      </div>
    </div>
    <div class="settings-card">
      <el-form label-position="top">
        <el-form-item label="题量">
          <el-input-number v-model="form.questionCount" :min="1" :max="20" />
        </el-form-item>
        <el-form-item label="时长（分钟）">
          <el-input-number v-model="form.durationMinutes" :min="1" :max="120" />
        </el-form-item>
        <el-form-item label="及格线（%）">
          <el-input-number v-model="form.passScore" :min="0" :max="100" />
        </el-form-item>
      </el-form>
      <el-button type="primary" :loading="saving" @click="save">保存设置</el-button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getExamSettings, updateExamSettings, type ExamSettings } from '@/api/admin';

const form = reactive<ExamSettings>({ questionCount: 5, durationMinutes: 20, passScore: 60 });
const saving = ref(false);

async function save() {
  saving.value = true;
  try {
    Object.assign(form, await updateExamSettings(form));
    ElMessage.success('测验设置已保存');
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '保存失败');
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    Object.assign(form, await getExamSettings());
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载设置失败');
  }
});
</script>

<style scoped>
.settings-page { max-width: 840px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.settings-card { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 22px; box-shadow: var(--shadow-soft); }
.settings-card .el-form-item { max-width: 260px; }
</style>