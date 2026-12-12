<template>
  <div class="login-page">
    <aside class="login-art">
      <div class="brand-lockup">
        <span class="brand-mark">课</span>
        <span><strong>课脉</strong><small>KEMAI</small></span>
      </div>
      <div class="art-copy">
        <span class="art-kicker">历史学习 · 学生 / 家长 / 管理员</span>
        <h1>让每一次学习，<br /><span>都有迹可循。</span></h1>
        <p>一条今天可走的路线，一本会回来的错题，一页家长读得完的周报。</p>
      </div>
      <div class="art-orbit">
        <span class="orbit-chip">今日路线</span>
        <span class="orbit-chip teal">错题复习</span>
        <span class="orbit-chip yellow">本周简报</span>
      </div>
    </aside>

    <main class="login-panel">
      <div class="login-box">
        <span class="login-kicker">课脉 · 登录</span>
        <h2>回到你的学习现场</h2>
        <p class="login-sub">账号由管理员开通，支持手机号、用户名或姓名。</p>

        <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon class="login-alert" />

        <el-form class="login-form" @submit.prevent="submit">
          <el-form-item label="登录账号" :error="fieldErrors.loginName">
            <el-input ref="loginInput" v-model="form.loginName" size="large" aria-label="登录账号" placeholder="手机号 / 用户名 / 姓名" autocomplete="username" @input="clearFieldError('loginName')" @keyup.enter="submit" />
          </el-form-item>
          <el-form-item label="密码" :error="fieldErrors.password">
            <el-input ref="passwordInput" v-model="form.password" size="large" aria-label="密码" type="password" show-password placeholder="请输入密码" autocomplete="current-password" @input="clearFieldError('password')" @keyup.enter="submit" />
          </el-form-item>
          <el-button type="primary" size="large" class="login-submit" :loading="auth.loading" @click="submit">
            进入课脉
          </el-button>
        </el-form>

        <div class="login-foot">
          <span>账号由管理员开通</span>
          <span>历史学习 · 学生 / 家长 / 管理员</span>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const error = ref('');
const form = reactive({ loginName: '', password: '' });
const fieldErrors = reactive({ loginName: '', password: '' });
const loginInput = ref<{ focus?: () => void } | null>(null);
const passwordInput = ref<{ focus?: () => void } | null>(null);

function clearFieldError(field: 'loginName' | 'password') {
  fieldErrors[field] = '';
  error.value = '';
}

async function submit() {
  error.value = '';
  fieldErrors.loginName = form.loginName.trim() ? '' : '请输入登录账号';
  fieldErrors.password = form.password ? '' : '请输入密码';
  if (fieldErrors.loginName) { loginInput.value?.focus?.(); return; }
  if (fieldErrors.password) { passwordInput.value?.focus?.(); return; }
  try {
    const user = await auth.login(form.loginName.trim(), form.password);
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '';
    const fallback = user.role === 'ADMIN' ? '/admin/users' : user.role === 'PARENT' ? '/parent/home' : '/student/today';
    await router.replace(redirect || fallback);
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败';
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  background: var(--bg);
}
.login-art {
  position: relative;
  overflow: hidden;
  padding: clamp(32px, 5vw, 72px);
  background:
    radial-gradient(700px 460px at 18% 8%, rgba(242, 107, 77, 0.18), transparent 64%),
    radial-gradient(700px 520px at 92% 96%, rgba(47, 143, 134, 0.17), transparent 64%),
    #f6f3ee;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.login-art::after {
  content: "";
  position: absolute;
  right: -18%;
  bottom: -22%;
  width: 62%;
  aspect-ratio: 1;
  border: 1px solid rgba(36, 39, 51, 0.12);
  border-radius: 50%;
  box-shadow: 0 0 0 34px rgba(242, 107, 77, 0.05), 0 0 0 68px rgba(47, 143, 134, 0.04);
}
.brand-lockup { display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }
.brand-mark {
  width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center;
  background: var(--coral); color: #fff; font-weight: 800; font-size: 22px;
  box-shadow: 0 10px 22px rgba(242, 107, 77, 0.26);
}
.brand-lockup > span:last-child { display: flex; flex-direction: column; line-height: 1; }
.brand-lockup strong { font-size: 22px; letter-spacing: -0.04em; }
.brand-lockup small { font-family: var(--mono); font-size: var(--fs-2xs); letter-spacing: 0.25em; color: var(--muted); margin-top: 5px; }
.art-copy { position: relative; z-index: 1; max-width: 560px; }
.art-kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-dark); letter-spacing: 0.08em; }
.art-copy h1 { font-size: clamp(42px, 5vw, 76px); line-height: 1.08; letter-spacing: -0.06em; font-weight: 800; margin: 18px 0 16px; }
.art-copy h1 span { color: var(--coral-display); }
.art-copy p { max-width: 30em; font-size: 15px; line-height: 1.8; color: var(--muted); }
.art-orbit { display: flex; gap: 8px; flex-wrap: wrap; position: relative; z-index: 1; }
.orbit-chip { padding: 8px 13px; border-radius: 99px; background: rgba(255,255,255,.7); border: 1px solid var(--line); font-size: var(--fs-helper); color: var(--ink-2); }
.orbit-chip.teal { background: var(--teal-soft); border-color: transparent; color: var(--teal-text); }
.orbit-chip.yellow { background: var(--yellow-soft); border-color: transparent; color: #8a610b; }
.login-panel { display: grid; place-items: center; padding: clamp(24px, 5vw, 64px); background: rgba(255,255,255,.5); }
.login-box { width: min(100%, 400px); }
.login-kicker { font-family: var(--mono); font-size: var(--fs-2xs); letter-spacing: 0.12em; color: var(--coral-text); }
.login-box h2 { font-size: clamp(26px, 3vw, 34px); letter-spacing: -0.04em; margin: 10px 0 6px; }
.login-sub { font-size: var(--fs-helper); line-height: 1.7; color: var(--muted); margin: 0 0 22px; }
.login-alert { margin-bottom: 14px; }
.login-form :deep(.el-form-item__label) { font-size: var(--fs-caption); color: var(--ink-2); padding-bottom: 4px; }
.login-form :deep(.el-input__wrapper) { border-radius: 11px; box-shadow: 0 0 0 1px var(--line) inset; background: #fff; }
.login-form :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1px var(--coral) inset; }
.login-submit { width: 100%; margin-top: 6px; height: 46px; border-radius: 11px; background: var(--coral-text); border-color: var(--coral-text); font-weight: 700; }
.login-submit:hover, .login-submit:focus { background: var(--coral-dark); border-color: var(--coral-dark); }
.login-foot { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 22px; padding-top: 14px; border-top: 1px solid var(--line); font-size: var(--fs-2xs); color: var(--muted-2); }
@media (max-width: 880px) {
  .login-page { grid-template-columns: 1fr; }
  .login-art { min-height: 42vh; padding: 30px 24px; }
  .art-copy h1 { font-size: clamp(36px, 9vw, 56px); }
  .art-copy p { font-size: 13px; }
  .art-orbit { margin-top: 20px; }
  .login-panel { padding: 30px 22px 48px; }
}
</style>