<template>
  <section class="assign-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 任务</span>
        <h2>今天要做什么，先看一眼。</h2>
        <p>家长和老师布置的练习会出现在这里。</p>
      </div>
      <el-button @click="load">刷新</el-button>
    </div>

    <div class="notices" v-if="unread.length">
      <span class="kicker">新通知</span>
      <article v-for="n in unread" :key="n.id" class="notice" @click="read(n.id)">
        <strong>{{ n.title }}</strong><span>{{ n.body }}</span>
      </article>
    </div>

    <div v-loading="loading" class="assignment-list">
      <article v-for="a in assignments" :key="a.id" class="assignment">
        <div class="assignment-main">
          <span class="status">{{ statusText(a.status) }}</span>
          <h3>{{ a.title }}</h3>
          <p>{{ a.paperTitle ? '试卷：' + a.paperTitle + ' · ' : '' }}{{ a.questionCount }} 题 · {{ a.dueAt ? '截止 ' + formatTime(a.dueAt) : '不设截止' }}</p>
        </div>
        <el-button type="primary" plain @click="practice(a.id)">去练习</el-button>
      </article>
    </div>
    <el-empty v-if="!loading && assignments.length === 0" description="暂时没有任务" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getAssignments, getNotifications, readNotification, type NotificationView, type StudentAssignmentView } from '@/api/student';

const router = useRouter();
const assignments = ref<StudentAssignmentView[]>([]);
const notifications = ref<NotificationView[]>([]);
const loading = ref(false);
const unread = ref<NotificationView[]>([]);

async function load() {
  loading.value = true;
  try {
    const [a, n] = await Promise.all([getAssignments(), getNotifications()]);
    assignments.value = a;
    notifications.value = n;
    unread.value = n.filter(x => !x.readAt);
  } catch (e) { ElMessage.error(e instanceof Error ? e.message : '加载任务失败'); }
  finally { loading.value = false; }
}
async function read(id: number) {
  try { await readNotification(id); await load(); } catch { /* ignore */ }
}
function practice(assignmentId: number) { void router.push({ name: 'student-today', query: { assignmentId } }); }
function statusText(s: string) { return { ASSIGNED: '待开始', IN_PROGRESS: '进行中', COMPLETED: '已完成', EXPIRED: '已过期' }[s] || s; }
function formatTime(v: string) { return new Date(v).toLocaleString('zh-CN'); }
onMounted(load);
</script>

<style scoped>
.assign-page { max-width: 980px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.notices { background: var(--yellow-soft); border-radius: 14px; padding: 12px 14px; margin-bottom: 12px; }
.notice { display: flex; gap: 8px; padding: 6px 0; cursor: pointer; font-size: var(--fs-caption); border-top: 1px solid rgba(128,109,97,.12); }
.notice strong { color: var(--ink-2); white-space: nowrap; }
.notice span { color: var(--muted); }
.assignment-list { display: flex; flex-direction: column; gap: 8px; }
.assignment { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; box-shadow: var(--shadow-soft); }
.assignment h3 { font-size: 14px; margin: 4px 0; }
.assignment p { font-size: var(--fs-2xs); color: var(--muted); margin: 0; }
.status { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
</style>