<template>
  <section class="settings-page">
    <header class="page-head">
      <div><span class="kicker">家长空间 · 设置</span><h2>你的陪伴方式。</h2><p>绑定关系由管理员维护，通知频率可以自己调。</p></div>
    </header>

    <AsyncState
      :state="pageState"
      :title="pageState === 'error' ? '设置加载失败' : '正在加载设置…'"
      :detail="loadError"
      retry-label="重新加载"
      @retry="load"
    >
      <div v-if="settings" class="settings-grid">
        <section class="card">
          <h2>孩子与绑定</h2>
          <div v-for="child in settings.children" :key="child.id" class="child-row">
            <span class="avatar">{{ child.display_name.charAt(0) }}</span>
            <div><strong>{{ child.display_name }}</strong><small>{{ child.class_name || '未分班' }} · {{ relationText(child.relation) }}</small></div>
          </div>
          <el-empty v-if="settings.children.length === 0" description="还没有绑定孩子，绑定关系由管理员维护" :image-size="60" />
        </section>
        <section class="card">
          <h2>通知偏好</h2>
          <div class="setting-row"><div><strong>每周简报</strong><span>每周生成周报时提醒我</span></div><el-switch v-model="notificationWeekly" aria-label="每周简报提醒" /></div>
          <div class="setting-row"><div><strong>站内通知</strong><span>用于接收任务、周报等提醒，固定开启</span></div><el-tag type="success" size="small" effect="plain">固定开启</el-tag></div>
          <div class="setting-row"><div><strong>额外通知渠道</strong><span>在站内通知之外，是否再加一个渠道提醒我</span></div><el-select v-model="notificationChannel" aria-label="额外通知渠道" style="width:150px"><el-option label="仅站内（默认）" value="IN_APP" /><el-option label="再加微信提醒" value="WECHAT" /></el-select></div>
          <div class="setting-row"><div><strong>当前设备</strong><span>{{ deviceText }}</span></div></div>
          <el-button type="primary" :loading="saving" @click="save">保存设置</el-button>
        </section>
        <section class="card password-card">
          <h2>修改密码</h2>
          <el-input v-model="currentPassword" type="password" show-password aria-label="当前密码" placeholder="当前密码" autocomplete="current-password" />
          <el-input v-model="newPassword" type="password" show-password aria-label="新密码" placeholder="新密码，至少 8 位" autocomplete="new-password" @input="clearPasswordError" />
          <el-input v-model="confirmPassword" type="password" show-password aria-label="确认新密码" placeholder="再次输入新密码" autocomplete="new-password" @input="clearPasswordError" @keyup.enter="changePassword" />
          <p class="pwd-hint">至少 8 位；两次输入需一致。</p>
          <p v-if="pwdError" class="pwd-error" role="alert">{{ pwdError }}</p>
          <el-button :loading="changingPassword" @click="changePassword">更新密码</el-button>
        </section>
      </div>
    </AsyncState>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { changeParentPassword, getParentSettings, updateParentSettings, type ParentSettings } from '@/api/parent';
const settings = ref<ParentSettings | null>(null);
const notificationWeekly = ref(true);
const notificationChannel = ref('WECHAT');
const loading = ref(false);
const loadError = ref('');
const saving = ref(false);
const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const pwdError = ref('');
const changingPassword = ref(false);
const deviceText = navigator.userAgent.includes('Mobile') ? '移动端浏览器' : '桌面浏览器';
const pageState = computed<'loading' | 'error' | 'empty' | 'ready'>(() => {
  if (loadError.value) return 'error';
  if (loading.value) return 'loading';
  return settings.value ? 'ready' : 'empty';
});
function relationText(relation: string) { return { MOTHER: '妈妈', FATHER: '爸爸', GUARDIAN: '监护人' }[relation] || relation; }
function clearPasswordError() { pwdError.value = ''; }

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    settings.value = await getParentSettings();
    notificationWeekly.value = settings.value.notificationWeekly;
    notificationChannel.value = settings.value.notificationChannel;
  } catch (e) {
    settings.value = null;
    loadError.value = e instanceof Error ? e.message : '加载设置失败';
  } finally {
    loading.value = false;
  }
}
async function save() {
  if (!settings.value) return;
  saving.value = true;
  try { await updateParentSettings({ notificationWeekly: notificationWeekly.value, notificationChannel: notificationChannel.value }); ElMessage.success('设置已保存'); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '保存失败'); }
  finally { saving.value = false; }
}
async function changePassword() {
  if (!currentPassword.value) { pwdError.value = '请先输入当前密码'; return; }
  if (newPassword.value.length < 8) { pwdError.value = '新密码至少 8 位'; return; }
  if (newPassword.value !== confirmPassword.value) { pwdError.value = '两次输入的新密码不一致'; return; }
  pwdError.value = '';
  changingPassword.value = true;
  try { await changeParentPassword({ currentPassword: currentPassword.value, newPassword: newPassword.value }); ElMessage.success('密码已修改'); currentPassword.value = ''; newPassword.value = ''; confirmPassword.value = ''; }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '修改密码失败'); }
  finally { changingPassword.value = false; }
}
onMounted(load);
</script>

<style scoped>
.settings-page { max-width: 900px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 17px; box-shadow: var(--shadow-soft); }
.card h2 { font-size: var(--fs-body); margin: 0 0 12px; }
.child-row { display: flex; align-items: center; gap: 9px; padding: 9px 0; border-top: 1px solid var(--line); }
.avatar { width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center; background: var(--teal-soft); color: var(--teal-text); font-weight: 700; }
.child-row strong { display: block; font-size: var(--fs-helper); }
.child-row small { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.setting-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid var(--line); }
.setting-row strong { display: block; font-size: var(--fs-helper); }
.setting-row span { display: block; font-size: var(--fs-2xs); color: var(--muted); margin-top: 2px; }
.card .el-button { margin-top: 12px; }
.password-card { grid-column: 1 / -1; }
.password-card .el-input { margin-top: 8px; }
.pwd-hint { margin: 8px 0 0; font-size: var(--fs-2xs); color: var(--muted); }
.pwd-error { margin: 6px 0 0; font-size: var(--fs-helper); color: #a4261d; }
@media (max-width: 760px) { .settings-grid { grid-template-columns: 1fr; } }
</style>
