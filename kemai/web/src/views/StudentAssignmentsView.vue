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

    <AsyncState
      v-if="assignmentError"
      state="error"
      title="任务加载失败"
      :detail="assignmentError"
      retry-label="重新加载"
      @retry="load"
    />
    <template v-else>
      <div class="notice-error" v-if="notificationError">
        <span>通知加载失败：{{ notificationError }}</span>
        <el-button link type="primary" @click="loadNotifications">重试通知</el-button>
      </div>
      <div class="notices" v-else-if="unread.length">
        <span class="kicker">新通知</span>
        <button v-for="n in unread" :key="n.id" type="button" class="notice" @click="read(n.id)">
          <strong>{{ n.title }}</strong><span>{{ n.body }}</span>
        </button>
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
      <AsyncState v-if="!loading && assignments.length === 0" state="empty" description="暂时没有任务。家长或老师布置后会出现在这里。">
        <template #actions>
          <el-button type="primary" @click="router.push('/student/today')">去今日练习</el-button>
        </template>
      </AsyncState>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import { getAssignments, getNotifications, readNotification, type NotificationView, type StudentAssignmentView } from '@/api/student';

const router = useRouter();
const assignments = ref<StudentAssignmentView[]>([]);
const notifications = ref<NotificationView[]>([]);
const loading = ref(false);
const assignmentError = ref('');
const notificationError = ref('');
const unread = ref<NotificationView[]>([]);

async function load() {
  loading.value = true;
  await Promise.all([loadAssignments(), loadNotifications()]);
  loading.value = false;
}
async function loadAssignments() {
  assignmentError.value = '';
  try { assignments.value = await getAssignments(); }
  catch (e) {
    assignments.value = [];
    assignmentError.value = e instanceof Error ? e.message : '加载任务失败';
  }
}
async function loadNotifications() {
  notificationError.value = '';
  try {
    const n = await getNotifications();
    notifications.value = n;
    unread.value = n.filter(x => !x.readAt);
  } catch (e) {
    notifications.value = [];
    unread.value = [];
    notificationError.value = e instanceof Error ? e.message : '加载通知失败';
  }
}
async function read(id: number) {
  try { await readNotification(id); await loadNotifications(); } catch { /* ignore */ }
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
.notice-error { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: #fff7f4; border: 1px solid #f0c6bd; border-radius: 12px; padding: 10px 12px; margin-bottom: 12px; font-size: var(--fs-caption); color: #8b3f39; }
.notice { display: flex; gap: 8px; width: 100%; text-align: left; font: inherit; color: var(--ink); padding: 8px 0; cursor: pointer; font-size: var(--fs-caption); border: 0; border-top: 1px solid rgba(128,109,97,.12); background: transparent; }
.notice strong { color: var(--ink-2); white-space: nowrap; }
.notice span { color: var(--muted); }
.assignment-list { display: flex; flex-direction: column; gap: 8px; }
.assignment { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; box-shadow: var(--shadow-soft); }
.assignment h3 { font-size: 14px; margin: 4px 0; }
.assignment p { font-size: var(--fs-2xs); color: var(--muted); margin: 0; }
.status { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
</style>
