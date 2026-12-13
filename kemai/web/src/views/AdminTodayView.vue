<template>
  <section class="admin-page">
    <header class="page-head"><div><span class="kicker">管理员 · 今日待办</span><h2>先处理这几件。</h2><p>待审、未绑定、到期任务和停用账号，集中在一个清单里。</p></div><el-button @click="load">刷新</el-button></header>
    <AsyncState v-if="loadError" state="error" title="待办加载失败" :detail="loadError" retry-label="重新加载" @retry="load" />
    <div v-else class="todo-grid" v-loading="loading">
      <button
        v-for="item in items"
        :key="item.key"
        class="todo-card"
        :class="[item.severity, { muted: item.count === 0 }]"
        :disabled="item.count === 0"
        @click="router.push(item.route)"
      >
        <span>{{ item.label }}</span><strong>{{ item.count }}</strong><em>{{ item.count === 0 ? '暂无' : '去处理 →' }}</em>
      </button>
      <el-empty v-if="!loading && items.length === 0" description="今天没有待办" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import { getAdminToday, type AdminTodo } from '@/api/admin';
const router = useRouter();
const items = ref<AdminTodo[]>([]); const loading = ref(false); const loadError = ref('');
async function load() {
  loading.value = true;
  loadError.value = '';
  try { items.value = (await getAdminToday()).items; }
  catch (e) {
    items.value = [];
    loadError.value = e instanceof Error ? e.message : '加载待办失败';
  }
  finally { loading.value = false; }
}
onMounted(load);
</script>

<style scoped>
.admin-page { max-width: 980px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 40px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; padding: 18px 0 22px; gap: 12px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.06em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.todo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; }
.todo-card { text-align: left; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 17px; box-shadow: var(--shadow-soft); cursor: pointer; font: inherit; color: var(--ink); transition: transform .2s, border-color .2s; }
.todo-card:hover { transform: translateY(-2px); border-color: var(--coral); }
.todo-card:disabled { cursor: default; opacity: .55; }
.todo-card:disabled:hover { transform: none; border-color: var(--line); }
.todo-card span { display: block; font-size: var(--fs-caption); color: var(--muted); }
.todo-card strong { display: block; font-family: var(--mono); font-size: 36px; margin: 4px 0; }
.todo-card em { font-style: normal; font-size: var(--fs-2xs); color: var(--teal-text); }
.todo-card.coral strong { color: var(--coral-text); }
.todo-card.amber strong { color: #b0831d; }
.todo-card.red strong { color: #c04842; }
.todo-card.muted strong { color: var(--muted); }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .todo-grid { grid-template-columns: 1fr; } }
</style>