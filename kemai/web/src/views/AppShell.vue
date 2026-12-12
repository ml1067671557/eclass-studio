<template>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand-lockup">
        <span class="brand-mark">课</span>
        <span><strong>课脉</strong><small>KEMAI</small></span>
      </div>
      <div class="context">
        <span class="context-avatar">{{ roleLabel.charAt(0) }}</span>
        <span><strong>{{ roleLabel }}</strong><small>{{ auth.user?.displayName }}</small></span>
      </div>
      <nav class="nav">
        <router-link v-for="item in menu" :key="item.path" :to="item.path" class="nav-item">
          <span class="nav-dot"></span>{{ item.label }}
        </router-link>
      </nav>
      <div class="sidebar-foot">
        <span class="foot-label">当前角色</span>
        <strong>{{ roleLabel }}</strong>
        <button class="logout" @click="logout">退出登录</button>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>{{ pageTitle }}</h1>
          <span>让每一次学习，都有迹可循</span>
        </div>
        <div class="top-user">
          <button class="mobile-logout" @click="logout">退出</button>
          <span class="avatar">{{ auth.user?.displayName?.charAt(0) }}</span>
          <span>{{ auth.user?.displayName }}<small>{{ auth.user?.loginName }}</small></span>
        </div>
      </header>
      <router-view />
    </main>

    <nav v-if="!isFocusedEditor" class="mobile-tabbar">
      <router-link v-for="item in mobileMenu" :key="item.path" :to="item.path" class="mobile-tab" :class="{ active: route.path.startsWith(item.path) }">
        <span class="mobile-tab-icon">{{ tabIcon(item.path) }}</span>{{ item.label }}
      </router-link>
      <button ref="moreTrigger" class="mobile-tab" :class="{ active: mobileMoreOpen }" @click="openMore"><span class="mobile-tab-icon">⋯</span>更多</button>
    </nav>

    <div v-if="mobileMoreOpen" class="mobile-more" @click.self="closeMore">
      <div class="mobile-more-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-more-title">
        <div class="more-head"><strong id="mobile-more-title">全部功能</strong><button ref="moreClose" @click="closeMore">关闭</button></div>
        <router-link v-for="item in menu" :key="item.path" :to="item.path" class="more-link" @click="closeMore">{{ item.label }}</router-link>
        <button class="more-logout" @click="logout">退出登录</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const roleLabel = computed(() => {
  if (auth.user?.role === 'ADMIN') return '管理员';
  if (auth.user?.role === 'PARENT') return '家长';
  return '学生';
});

const menu = computed(() => {
  if (auth.user?.role === 'ADMIN') {
    return [
      { label: '待办', path: '/admin/today' },
      { label: '待整理', path: '/admin/triage' },
      { label: '用户管理', path: '/admin/users' },
      { label: '班级', path: '/admin/classes' },
      { label: '题库', path: '/admin/questions' },
      { label: '试卷', path: '/admin/papers' },
      { label: '审核', path: '/admin/review' },
      { label: '审计', path: '/admin/audit' },
      { label: '测验设置', path: '/admin/settings' },
      { label: '文件', path: '/admin/files' }
    ];
  }
  if (auth.user?.role === 'PARENT') {
    return [
      { label: '孩子', path: '/parent/home' },
      { label: '任务', path: '/parent/assignments' },
      { label: '通知', path: '/parent/notifications' },
      { label: '周报', path: '/parent/report' },
      { label: '设置', path: '/parent/settings' }
    ];
  }
  return [
    { label: '今日', path: '/student/today' },
    { label: '任务', path: '/student/assignments' },
    { label: '学情', path: '/student/report' },
    { label: '搜索', path: '/student/search' },
    { label: '知识点', path: '/student/knowledge' },
    { label: '时间轴', path: '/student/timeline' },
    { label: '测验', path: '/student/exam' },
    { label: '错题', path: '/student/review' },
    { label: '班级榜', path: '/student/leaderboard' }
  ];
});

const mobileMoreOpen = ref(false);
const moreTrigger = ref<HTMLButtonElement | null>(null);
const moreClose = ref<HTMLButtonElement | null>(null);
function openMore() { mobileMoreOpen.value = true; }
function closeMore() { mobileMoreOpen.value = false; }
function onMoreKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') { event.preventDefault(); closeMore(); }
}
watch(mobileMoreOpen, async (open) => {
  if (open) {
    await nextTick();
    moreClose.value?.focus();
    document.addEventListener('keydown', onMoreKeydown);
  } else {
    document.removeEventListener('keydown', onMoreKeydown);
    moreTrigger.value?.focus();
  }
});
onBeforeUnmount(() => document.removeEventListener('keydown', onMoreKeydown));
const mobileMenu = computed(() => {
  if (auth.user?.role === 'PARENT') return menu.value.slice(0, 4);
  if (auth.user?.role === 'ADMIN') return menu.value.slice(0, 4);
  return [menu.value[0], menu.value[1], menu.value[7], menu.value[2]];
});
const isFocusedEditor = computed(() => route.path.startsWith('/admin/papers/'));
const pageTitle = computed(() => (route.meta.title as string) || '工作台');
function tabIcon(path: string) {
  if (path.includes('today') || path.includes('home') || path.includes('users')) return '⌂';
  if (path.includes('assignments') || path.includes('classes')) return '☑';
  if (path.includes('review') || path.includes('questions')) return '✕';
  if (path.includes('report') || path.includes('today')) return '↗';
  if (path.includes('notifications')) return '◌';
  return '·';
}

async function logout() {
  await auth.logout();
  await router.replace('/login');
}
</script>

<style scoped>
.shell { min-height: 100vh; display: flex; background: var(--bg); }
.sidebar { width: 236px; padding: 22px 16px 16px; border-right: 1px solid var(--line); display: flex; flex-direction: column; background: #fbf8f3; }
.brand-lockup { display: flex; align-items: center; gap: 11px; padding: 0 8px; margin-bottom: 20px; }
.brand-mark { width: 40px; height: 40px; border-radius: 13px; display: grid; place-items: center; background: var(--coral); color: #fff; font-weight: 800; font-size: 20px; }
.brand-lockup > span:last-child { display: flex; flex-direction: column; line-height: 1; }
.brand-lockup strong { font-size: 20px; letter-spacing: -0.04em; }
.brand-lockup small { font-family: var(--mono); font-size: var(--fs-2xs); letter-spacing: 0.24em; color: var(--muted); margin-top: 5px; }
.context { display: flex; align-items: center; gap: 9px; padding: 9px; border: 1px solid var(--line); border-radius: 14px; background: #fff; margin-bottom: 22px; }
.context-avatar { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; background: var(--teal-soft); color: var(--teal-text); font-weight: 800; }
.context > span:last-child { display: flex; flex-direction: column; line-height: 1.35; }
.context strong { font-size: 12px; }
.context small { font-size: var(--fs-caption); color: var(--muted); }
.nav { display: flex; flex-direction: column; gap: 4px; }
.nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; color: #5d606b; font-size: 13px; }
.nav-item:hover { background: #fff; color: var(--ink); }
.nav-item.router-link-active { background: var(--coral-soft); color: var(--coral-dark); font-weight: 700; }
.nav-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; opacity: .55; }
.sidebar-foot { margin-top: auto; padding: 14px 10px 0; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 4px; }
.foot-label { font-size: var(--fs-2xs); color: var(--muted-2); }
.sidebar-foot strong { font-size: 12px; }
.logout { margin-top: 10px; align-self: flex-start; padding: 0; border: 0; background: none; color: var(--coral-dark); font-size: var(--fs-caption); font-weight: 700; }
.main { flex: 1; min-width: 0; }
.mobile-logout { display: none; border: 1px solid var(--line); background: #fff; border-radius: 8px; padding: 4px 8px; font-size: var(--fs-2xs); color: var(--coral-dark); }
.topbar { height: 74px; padding: 0 clamp(20px, 3vw, 36px); display: flex; align-items: center; justify-content: space-between; gap: 20px; border-bottom: 1px solid transparent; }
.topbar h1 { font-size: 17px; margin: 0; letter-spacing: -0.02em; }
.topbar > div:first-child span { display: block; margin-top: 3px; font-size: var(--fs-caption); color: var(--muted); }
.top-user { display: flex; align-items: center; gap: 8px; font-size: var(--fs-helper); }
.top-user > span:last-child { display: flex; flex-direction: column; line-height: 1.3; }
.top-user small { font-size: var(--fs-2xs); color: var(--muted); }
.avatar { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--coral-soft); color: var(--coral-dark); font-weight: 800; }
.mobile-tabbar, .mobile-more { display: none; }
@media (max-width: 760px) {
  .shell { display: block; }
  .sidebar { width: auto; border-right: 0; border-bottom: 1px solid var(--line); padding: 10px 14px; }
  .brand-lockup { margin-bottom: 0; }
  .context, .nav, .sidebar-foot { display: none; }
  .main { padding-bottom: 128px; }
  .topbar { height: 56px; }
  .mobile-logout { display: none; }
  .top-user .avatar { display: grid; }
  .mobile-tabbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 60; display: flex; justify-content: space-around; background: rgba(251,248,243,.96); border-top: 1px solid var(--line); padding: 6px 8px calc(6px + env(safe-area-inset-bottom)); backdrop-filter: blur(12px); }
  .mobile-tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-width: 56px; min-height: 44px; border: 0; background: transparent; color: var(--muted); font: inherit; font-size: var(--fs-caption); text-decoration: none; }
  .mobile-tab-icon { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 6px; font-size: 16px; line-height: 1; }
  .mobile-tab.active { color: var(--coral-text); font-weight: 700; }
  .mobile-tab.active .mobile-tab-icon { background: var(--coral-soft); }
  .mobile-more { position: fixed; inset: 0; z-index: 80; display: flex; align-items: flex-end; background: rgba(36,39,51,.35); }
  .mobile-more-sheet { width: 100%; background: #fbf8f3; border-radius: 20px 20px 0 0; padding: 16px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 4px; max-height: 80vh; overflow: auto; }
  .more-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .more-head strong { font-size: 16px; }
  .more-head button { border: 0; background: transparent; color: var(--muted); font: inherit; font-size: var(--fs-helper); min-height: 44px; padding: 0 8px; }
  .more-link { display: flex; align-items: center; min-height: 44px; padding: 11px 4px; border-bottom: 1px solid var(--line); font-size: var(--fs-helper); }
  .more-logout { margin-top: 12px; border: 0; background: transparent; color: var(--coral-dark); text-align: left; font: inherit; font-size: var(--fs-helper); padding: 12px 4px; min-height: 44px; }
}
</style>