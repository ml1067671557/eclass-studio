<template>
  <section class="workspace">
    <div class="welcome">
      <div>
        <span class="kicker">{{ kicker }}</span>
        <h2>{{ greeting }}，{{ auth.user?.displayName }}</h2>
        <p>{{ subtitle }}</p>
      </div>
      <el-button type="primary" size="large" @click="checkApi">检查后端连接</el-button>
    </div>

    <div class="card-grid">
      <article v-for="card in cards" :key="card.title" class="card">
        <span class="card-index">{{ card.index }}</span>
        <h3>{{ card.title }}</h3>
        <p>{{ card.copy }}</p>
        <span class="card-tag">{{ card.tag }}</span>
      </article>
    </div>

    <section class="status-card">
      <div class="status-copy">
        <span class="kicker">工程骨架</span>
        <h3>先跑通，再写业务</h3>
        <p>当前已经接入 Spring Boot 4.1.3、Sa-Token、MyBatis-Plus、Flyway、Knife4j、Element Plus。登录成功说明前后端、Cookie 与数据库已经连通。</p>
      </div>
      <div class="status-list">
        <span><i></i> Vue 3 + TypeScript + Element Plus</span>
        <span><i></i> Sa-Token 登录 + 角色路由</span>
        <span><i></i> PostgreSQL + Flyway 初始 schema</span>
        <span><i></i> 后端 /actuator/health</span>
      </div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ElMessage } from 'element-plus';
import { apiGet } from '@/api/http';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const kicker = computed(() => auth.user?.role === 'ADMIN' ? '管理员 · 系统管理' : auth.user?.role === 'PARENT' ? '家长空间 · 已绑定' : '学生空间 · 今日');
const greeting = computed(() => auth.user?.role === 'ADMIN' ? '下午好' : '早上好');
const subtitle = computed(() => auth.user?.role === 'ADMIN'
  ? '账号、班级、题库都在这里，但先把骨架跑稳。'
  : auth.user?.role === 'PARENT'
    ? '先看孩子，再看周报；下一步再接多孩子切换。'
    : '今天只有一条路线：把历史放回时间里。');

const cards = computed(() => {
  if (auth.user?.role === 'ADMIN') {
    return [
      { index: '01', title: '用户管理', copy: '开学生/家长账号、绑定关系、归档。', tag: '下一步' },
      { index: '02', title: '班级与题库', copy: '班级归属、题目资产和导入入口。', tag: '骨架' },
      { index: '03', title: '操作审计', copy: '所有管理员操作留痕，可追溯。', tag: '下一步' }
    ];
  }
  if (auth.user?.role === 'PARENT') {
    return [
      { index: '01', title: '孩子', copy: '已绑定孩子的本周状态和目标。', tag: '下一步' },
      { index: '02', title: '周报', copy: '一页纸读完本周，不用看大盘。', tag: '骨架' },
      { index: '03', title: '任务', copy: '安排练习、看完成情况。', tag: '下一步' }
    ];
  }
  return [
    { index: '01', title: '今日路线', copy: '一条 5 题路线，3 个史料，约 10 分钟。', tag: '下一步' },
    { index: '02', title: '练习与错题', copy: '提交、解析、错因、复习队列。', tag: '骨架' },
    { index: '03', title: '时空与报告', copy: '把今天学的放回时间轴，再给下一步。', tag: '后续' }
  ];
});

async function checkApi() {
  try {
    const health = await apiGet<{ status: string; app: string }>('/auth/health');
    ElMessage.success('后端在线：' + health.app);
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '后端未连接');
  }
}
</script>

<style scoped>
.workspace { max-width: 1180px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.welcome { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; padding: 18px 0 24px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); letter-spacing: 0.1em; color: var(--coral-text); }
.welcome h2 { font-size: clamp(30px, 4vw, 46px); line-height: 1.1; letter-spacing: -0.05em; margin: 8px 0 8px; }
.welcome p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.card-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 20px; box-shadow: var(--shadow-soft); }
.card-index { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.card h3 { font-size: 16px; margin: 14px 0 6px; letter-spacing: -0.02em; }
.card p { font-size: var(--fs-caption); line-height: 1.7; color: var(--muted); min-height: 36px; }
.card-tag { display: inline-flex; margin-top: 12px; padding: 3px 7px; border-radius: 99px; background: var(--surface-2); border: 1px solid var(--line); font-size: var(--fs-2xs); color: var(--muted); }
.status-card { margin-top: 16px; padding: 22px; border-radius: 22px; background: var(--ink); color: #fff; display: grid; grid-template-columns: 1.2fr .8fr; gap: 22px; }
.status-copy .kicker { color: var(--yellow); }
.status-copy h3 { font-size: 20px; margin: 7px 0; letter-spacing: -0.03em; }
.status-copy p { font-size: var(--fs-caption); line-height: 1.8; color: #c7c9d1; margin: 0; max-width: 56ch; }
.status-list { display: flex; flex-direction: column; gap: 10px; justify-content: center; font-size: var(--fs-caption); color: #d8dae1; }
.status-list span { display: flex; align-items: center; gap: 8px; }
.status-list i { width: 6px; height: 6px; border-radius: 50%; background: var(--teal); }
@media (max-width: 760px) {
  .welcome { align-items: flex-start; flex-direction: column; }
  .card-grid, .status-card { grid-template-columns: 1fr; }
}
</style>