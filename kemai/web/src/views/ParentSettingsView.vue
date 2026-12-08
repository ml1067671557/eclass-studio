<template>
  <section class="settings-page">
    <header class="page-head">
      <div><span class="kicker">家长空间 · 设置</span><h1>你的陪伴方式。</h1><p>绑定关系由管理员维护，通知频率可以自己调。</p></div>
    </header>
    <div class="settings-grid">
      <section class="card">
        <h2>孩子与绑定</h2>
        <div v-for="child in settings?.children || []" :key="child.id" class="child-row">
          <span class="avatar">{{ child.display_name.charAt(0) }}</span>
          <div><strong>{{ child.display_name }}</strong><small>{{ child.class_name || '未分班' }} · {{ relationText(child.relation) }}</small></div>
        </div>
        <el-empty v-if="settings && settings.children.length === 0" description="还没有绑定孩子" :image-size="60" />
      </section>
      <section class="card">
        <h2>通知偏好</h2>
        <div class="setting-row"><div><strong>每周简报</strong><span>每周生成周报时提醒我</span></div><el-switch v-model="notificationWeekly" /></div>
        <div class="setting-row"><div><strong>通知方式</strong><span>站内通知固定开启</span></div><el-select v-model="notificationChannel" style="width:130px"><el-option label="站内" value="IN_APP" /><el-option label="微信" value="WECHAT" /></el-select></div>
        <div class="setting-row"><div><strong>当前设备</strong><span>{{ deviceText }}</span></div></div>
        <el-button type="primary" :loading="saving" @click="save">保存设置</el-button>
      </section>
      <section class="card password-card">
        <h2>修改密码</h2>
        <el-input v-model="currentPassword" type="password" show-password placeholder="当前密码" />
        <el-input v-model="newPassword" type="password" show-password placeholder="新密码，至少 8 位" />
        <el-button :loading="changingPassword" @click="changePassword">更新密码</el-button>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { changeParentPassword, getParentSettings, updateParentSettings, type ParentSettings } from '@/api/parent';
const settings = ref<ParentSettings | null>(null);
const notificationWeekly = ref(true);
const notificationChannel = ref('WECHAT');
const saving = ref(false);
const currentPassword = ref('');
const newPassword = ref('');
const changingPassword = ref(false);
const deviceText = navigator.userAgent.includes('Mobile') ? '移动端浏览器' : '桌面浏览器';
function relationText(relation: string) { return { MOTHER: '妈妈', FATHER: '爸爸', GUARDIAN: '监护人' }[relation] || relation; }
async function save() {
  saving.value = true;
  try { await updateParentSettings({ notificationWeekly: notificationWeekly.value, notificationChannel: notificationChannel.value }); ElMessage.success('设置已保存'); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
async function changePassword() {
  if (!currentPassword.value || newPassword.value.length < 8) { ElMessage.warning('请填写当前密码和新密码（至少 8 位）'); return; }
  changingPassword.value = true;
  try { await changeParentPassword({ currentPassword: currentPassword.value, newPassword: newPassword.value }); ElMessage.success('密码已修改'); currentPassword.value = ''; newPassword.value = ''; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '修改密码失败'); }
  finally { changingPassword.value = false; }
}
onMounted(async () => {
  try {
    settings.value = await getParentSettings();
    notificationWeekly.value = settings.value.notificationWeekly;
    notificationChannel.value = settings.value.notificationChannel;
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载设置失败'); }
});
</script>

<style scoped>
.settings-page { max-width: 900px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .1em; }
.page-head h1 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: 11px; color: var(--muted); margin: 0; }
.settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 17px; box-shadow: var(--shadow-soft); }
.card h2 { font-size: 13px; margin: 0 0 12px; }
.child-row { display: flex; align-items: center; gap: 9px; padding: 9px 0; border-top: 1px solid var(--line); }
.avatar { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--teal-soft); color: var(--teal); font-weight: 700; }
.child-row strong { display: block; font-size: 11px; }
.child-row small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.setting-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid var(--line); }
.setting-row strong { display: block; font-size: 11px; }
.setting-row span { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.card .el-button { margin-top: 12px; }
.password-card { grid-column: 1 / -1; }
.password-card .el-input { margin-top: 8px; }
@media (max-width: 760px) { .settings-grid { grid-template-columns: 1fr; } }
</style>