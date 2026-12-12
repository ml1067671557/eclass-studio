import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true }
    },
    {
      path: '/',
      component: () => import('@/views/AppShell.vue'),
      children: [
        { path: '', name: 'home', component: () => import('@/views/WorkspaceView.vue') },
        { path: 'student/today', name: 'student-today', component: () => import('@/views/StudentTodayView.vue'), meta: { roles: ['STUDENT'], title: '今日' } },
        { path: 'student/practice', name: 'student-practice', component: () => import('@/views/StudentTodayView.vue'), meta: { roles: ['STUDENT'], title: '专项练习' } },
        { path: 'student/timeline', name: 'student-timeline', component: () => import('@/views/StudentTimelineView.vue'), meta: { roles: ['STUDENT'], title: '时间轴' } },
        { path: 'student/knowledge', name: 'student-knowledge', component: () => import('@/views/StudentKnowledgeView.vue'), meta: { roles: ['STUDENT'], title: '知识点' } },
        { path: 'student/maps', name: 'student-maps', component: () => import('@/views/StudentMapGalleryView.vue'), meta: { roles: ['STUDENT'], title: '历史地图' } },
        { path: 'student/map/:id', name: 'student-map', component: () => import('@/views/StudentMapView.vue'), meta: { roles: ['STUDENT'], title: '历史地图' } },
        { path: 'student/review', name: 'student-review', component: () => import('@/views/StudentWrongItemsView.vue'), meta: { roles: ['STUDENT'], title: '错题' } },
        { path: 'student/exam', name: 'student-exam', component: () => import('@/views/StudentExamView.vue'), meta: { roles: ['STUDENT'], title: '测验' } },
        { path: 'student/assignments', name: 'student-assignments', component: () => import('@/views/StudentAssignmentsView.vue'), meta: { roles: ['STUDENT'], title: '任务' } },
        { path: 'student/history', name: 'student-history', component: () => import('@/views/StudentHistoryView.vue'), meta: { roles: ['STUDENT'], title: '历史' } },
        { path: 'student/report', name: 'student-report', component: () => import('@/views/StudentReportView.vue'), meta: { roles: ['STUDENT'], title: '学情' } },
        { path: 'student/search', name: 'student-search', component: () => import('@/views/StudentSearchView.vue'), meta: { roles: ['STUDENT'], title: '搜索' } },
        { path: 'student/records', name: 'student-records', component: () => import('@/views/StudentRecordsView.vue'), meta: { roles: ['STUDENT'], title: '学习记录' } },
        { path: 'student/leaderboard', name: 'student-leaderboard', component: () => import('@/views/StudentLeaderboardView.vue'), meta: { roles: ['STUDENT'], title: '班级榜' } },
        { path: 'parent/home', name: 'parent-home', component: () => import('@/views/ParentHomeView.vue'), meta: { roles: ['PARENT'], title: '孩子' } },
        { path: 'parent/assignments', name: 'parent-assignments', component: () => import('@/views/ParentAssignmentsView.vue'), meta: { roles: ['PARENT'], title: '任务' } },
        { path: 'parent/notifications', name: 'parent-notifications', component: () => import('@/views/ParentNotificationsView.vue'), meta: { roles: ['PARENT'], title: '通知' } },
        { path: 'parent/settings', name: 'parent-settings', component: () => import('@/views/ParentSettingsView.vue'), meta: { roles: ['PARENT'], title: '设置' } },
        { path: 'parent/worksheet', name: 'parent-worksheet', component: () => import('@/views/ParentWorksheetView.vue'), meta: { roles: ['PARENT'], title: '练习单' } },
        { path: 'parent/report', name: 'parent-report', component: () => import('@/views/ParentReportView.vue'), meta: { roles: ['PARENT'], title: '周报' } },
        { path: 'admin/today', name: 'admin-today', component: () => import('@/views/AdminTodayView.vue'), meta: { roles: ['ADMIN'], title: '今日待办' } },
        { path: 'admin/users', name: 'admin-users', component: () => import('@/views/AdminUsersView.vue'), meta: { roles: ['ADMIN'], title: '用户管理' } },
        { path: 'admin/classes', name: 'admin-classes', component: () => import('@/views/AdminClassesView.vue'), meta: { roles: ['ADMIN'], title: '班级' } },
        { path: 'admin/review', name: 'admin-review', component: () => import('@/views/AdminReviewView.vue'), meta: { roles: ['ADMIN'], title: '审核' } },
        { path: 'admin/audit', name: 'admin-audit', component: () => import('@/views/AdminAuditView.vue'), meta: { roles: ['ADMIN'], title: '审计' } },
        { path: 'admin/settings', name: 'admin-settings', component: () => import('@/views/AdminExamSettingsView.vue'), meta: { roles: ['ADMIN'], title: '测验设置' } },
        { path: 'admin/files', name: 'admin-files', component: () => import('@/views/AdminFilesView.vue'), meta: { roles: ['ADMIN'], title: '文件' } },
        { path: 'admin/questions', name: 'admin-questions', component: () => import('@/views/AdminQuestionsView.vue'), meta: { roles: ['ADMIN'], title: '题库' } },
        { path: 'admin/triage', name: 'admin-triage', component: () => import('@/views/AdminTriageView.vue'), meta: { roles: ['ADMIN'], title: '待整理' } },
        { path: 'admin/questions/import', name: 'admin-question-import', component: () => import('@/views/AdminQuestionImportView.vue'), meta: { roles: ['ADMIN'], title: '题库导入' } },
        { path: 'admin/questions/health', name: 'admin-question-health', component: () => import('@/views/AdminQuestionHealthView.vue'), meta: { roles: ['ADMIN'], title: '题库健康' } },
        { path: 'admin/questions/material', name: 'admin-material-set', component: () => import('@/views/AdminMaterialSetView.vue'), meta: { roles: ['ADMIN'], title: '材料题组' } },
        { path: 'admin/papers', name: 'admin-papers', component: () => import('@/views/AdminPapersView.vue'), meta: { roles: ['ADMIN'], title: '试卷' } },
        { path: 'admin/papers/:id', name: 'admin-paper-editor', component: () => import('@/views/AdminPaperEditorView.vue'), meta: { roles: ['ADMIN'], title: '编辑试卷' } }
      ]
    },
    { path: '/share/report/:token', name: 'shared-report', component: () => import('@/views/SharedReportView.vue'), meta: { public: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (to.meta.public) {
    if (auth.user && to.name === 'login') return auth.homePath;
    return true;
  }

  await auth.fetchMe();
  if (!auth.user) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  const roles = to.meta.roles as string[] | undefined;
  if (roles && !roles.includes(auth.user.role)) {
    return auth.homePath;
  }
  if (to.path === '/') {
    return auth.homePath;
  }
  return true;
});

router.afterEach((to) => {
  const title = to.meta.title as string | undefined;
  document.title = title ? title + ' · 课脉 KEMAI' : '课脉 KEMAI';
});

if (typeof window !== 'undefined') {
  window.addEventListener('kemai:unauthorized', () => {
    const auth = useAuthStore();
    auth.user = null;
    if (router.currentRoute.value.name !== 'login') {
      void router.push({ name: 'login' });
    }
  });
}

export default router;