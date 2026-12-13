<template>
  <section class="maps-page">
    <header class="page-head"><div><span class="kicker">学生空间 · 历史地图</span><h2>把历史，放回地图上。</h2><p>按时期查看地图，再点节点做对应题目。</p></div><el-button @click="router.push({ name: 'student-timeline' })">回到时间轴</el-button></header>
    <div class="periods"><button v-for="p in periods" :key="p" :class="{ active: period === p }" @click="period = p">{{ p }}</button></div>
    <AsyncState
      v-if="loadError"
      state="error"
      title="历史地图加载失败"
      :detail="loadError"
      retry-label="重新加载"
      @retry="load"
    />
    <div v-else class="map-grid" v-loading="loading">
      <button v-for="m in filtered" :key="m.id" type="button" class="map-card" @click="open(m)">
        <img v-if="m.imageFileId" class="map-thumb" :src="fileUrl(m.imageFileId)" alt="历史地图" loading="lazy" />
        <span class="period">{{ m.period }}</span><h3>{{ m.name }}</h3><p>{{ m.description }}</p><em>{{ m.nodeCount ? m.nodeCount + ' 个节点 · ' : '' }}查看地图 →</em>
      </button>
      <AsyncState v-if="!loading && filtered.length === 0" state="empty" :description="emptyText" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import { getMaps, type MapGalleryItem } from '@/api/student';
const router = useRouter();
const maps = ref<MapGalleryItem[]>([]); const loading = ref(false); const loadError = ref(''); const period = ref('全部');
const PERIOD_ORDER = ['全部', '秦', '西汉', '隋唐', '宋', '元', '明', '世界近代', '世界现代'];
const periods = computed(() => {
  const present = new Set(maps.value.map(m => m.period).filter(Boolean));
  const known = PERIOD_ORDER.filter(p => p === '全部' || present.has(p));
  const extra = [...present].filter(p => !PERIOD_ORDER.includes(p));
  return [...known, ...extra];
});
const filtered = computed(() => period.value === '全部' ? maps.value : maps.value.filter(m => m.period === period.value));
const emptyText = computed(() => maps.value.length === 0 ? '还没有历史地图' : '这个时期还没有地图');
function fileUrl(id: number) { return '/kemai/api/v1/files/public/' + id; }
function open(m: MapGalleryItem) { void router.push({ name: 'student-map', params: { id: m.id } }); }
async function load() {
  loading.value = true;
  loadError.value = '';
  try { maps.value = await getMaps(); }
  catch (e) { maps.value = []; loadError.value = e instanceof Error ? e.message : '加载地图失败'; }
  finally { loading.value = false; }
}
onMounted(load);
</script>

<style scoped>
.maps-page { max-width: 1000px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; padding: 18px 0 20px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.page-head h2 { font-size: clamp(28px, 3.3vw, 40px); letter-spacing: -.05em; margin: 8px 0 5px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.periods { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 8px; }
.periods button { flex-shrink: 0; border: 1px solid var(--line); background: #fff; border-radius: 99px; padding: 8px 12px; font: inherit; font-size: var(--fs-2xs); color: var(--muted); }
.periods button.active { color: var(--coral-text); border-color: var(--coral); background: var(--coral-soft); }
.map-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; margin-top: 8px; }
.map-grid > .async-state { grid-column: 1 / -1; }
.map-thumb { width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 8px; background: #f1e7d8; }
.map-card { display: block; width: 100%; text-align: left; font: inherit; color: var(--ink); background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 13px; cursor: pointer; box-shadow: var(--shadow-soft); }
.map-card:hover { border-color: var(--coral); }
.period { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--teal-text); }
.map-card h3 { font-size: 16px; margin: 5px 0; }
.map-card p { font-size: var(--fs-caption); color: var(--muted); line-height: 1.6; margin: 0 0 7px; }
.map-card em { font-style: normal; font-size: var(--fs-2xs); color: var(--coral-text); }
@media (max-width: 760px) { .page-head { flex-direction: column; align-items: flex-start; } .map-grid { grid-template-columns: 1fr; } .periods button { min-width: 44px; min-height: 44px; padding: 10px 14px; } }
</style>
