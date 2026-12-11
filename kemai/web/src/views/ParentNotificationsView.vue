<template>
  <section class="notify-page">
    <header class="page-head">
      <div><span class="kicker">家长空间 · 通知</span><h1>需要你知道的。</h1><p>任务、周报和到期提醒都会留在这里。</p></div>
      <el-button @click="load">刷新</el-button>
    </header>
    <div class="notice-list" v-loading="loading">
      <article v-for="n in items" :key="n.id" class="notice" :class="{ unread: !n.readAt }" @click="read(n)">
        <div class="notice-dot"></div>
        <div class="notice-body">
          <strong>{{ n.title }}</strong>
          <p>{{ n.body }}</p>
          <small>{{ format(n.createdAt) }}</small>
        </div>
        <span v-if="!n.readAt" class="unread-label">未读</span>
      </article>
      <el-empty v-if="!loading && items.length === 0" description="暂时没有通知" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { listParentNotifications, readParentNotification, type ParentNotification } from '@/api/parent';
const items = ref<ParentNotification[]>([]); const loading = ref(false);
async function load() {
  loading.value = true;
  try { items.value = await listParentNotifications(); }
  catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载通知失败'); }
  finally { loading.value = false; }
}
async function read(n: ParentNotification) {
  if (n.readAt) return;
  try { await readParentNotification(n.id); await load(); }
  catch { /* keep silent */ }
}
function format(v: string) { return new Date(v).toLocaleString('zh-CN'); }
onMounted(load);
</script>

<style scoped>
.notify-page { max-width: 900px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; gap: 12px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h1 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.notice-list { display: flex; flex-direction: column; gap: 8px; }
.notice { display: flex; gap: 10px; align-items: flex-start; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 13px 14px; cursor: pointer; box-shadow: var(--shadow-soft); }
.notice.unread { border-color: rgba(242,107,77,.35); background: #fffaf6; }
.notice-dot { width: 7px; height: 7px; border-radius: 50%; background: #d8d1c8; margin-top: 5px; flex-shrink: 0; }
.notice.unread .notice-dot { background: var(--coral); }
.notice-body { flex: 1; }
.notice-body strong { display: block; font-size: var(--fs-helper); }
.notice-body p { font-size: var(--fs-caption); color: var(--muted); line-height: 1.6; margin: 4px 0; }
.notice-body small { font-size: var(--fs-2xs); color: var(--muted-2); }
.unread-label { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); flex-shrink: 0; }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } }
</style>