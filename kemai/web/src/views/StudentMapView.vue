<template>
  <section class="map-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 历史地图</span>
        <h2>{{ map?.name || '历史地图' }}</h2>
        <p v-if="map">{{ map.period }} · {{ map.description }}</p>
      </div>
      <el-button @click="back">回到时间轴</el-button>
    </div>

    <AsyncState
      :state="pageState"
      :title="pageState === 'error' ? '地图加载失败' : '正在加载地图…'"
      :detail="loadError"
      description="这张地图不存在或已经下线。"
      retry-label="重新加载"
      back-label="回到时间轴"
      @retry="load"
      @back="back"
    >
      <div v-if="map" class="map-layout">
        <div class="map-canvas">
          <div class="map-stage" :style="{ transform: 'scale(' + zoom + ')' }">
            <img v-if="map.imageFileId" class="map-image" :src="fileUrl(map.imageFileId)" alt="历史地图" />
            <div class="map-river"></div>
          </div>
          <button
            v-for="node in map.nodes"
            :key="node.id"
            :class="['node', { active: selected?.id === node.id }]"
            :style="nodeStyle(node)"
            @click="selected = node"
          >
            <span></span>{{ node.name }}
          </button>
          <div class="map-zoom" role="group" aria-label="地图缩放">
            <button aria-label="缩小地图" :disabled="zoom <= 0.5" @click="zoomOut">−</button>
            <span>{{ Math.round(zoom * 100) }}%</span>
            <button aria-label="放大地图" :disabled="zoom >= 2" @click="zoomIn">＋</button>
            <button aria-label="恢复原始比例" @click="zoom = 1">复位</button>
          </div>
          <div class="map-caption">
            <span v-if="map.imageFileId">历史地图 · {{ map.period }}</span>
            <a v-if="map.sourceFileId || map.sourceUrl" :href="map.sourceFileId ? fileUrl(map.sourceFileId) + (map.sourcePage ? '#page=' + map.sourcePage : '') : (map.sourceUrl || '') + (map.sourcePage ? '#page=' + map.sourcePage : '')" target="_blank" rel="noopener noreferrer">查看原 PDF 页面 ↗</a>
          </div>
        </div>
        <aside v-if="selected" class="node-panel">
          <span class="kicker">地图节点</span>
          <h3>{{ selected.name }}</h3>
          <p>{{ selected.description }}</p>
          <div class="source">来源 · {{ selected.source }}</div>
          <el-button type="primary" plain @click="practiceNode">练这个节点的题</el-button>
        </aside>
      </div>
    </AsyncState>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import AsyncState from '@/components/AsyncState.vue';
import { getMap, type MapNode, type MapView } from '@/api/student';
import { useStudyTime } from '@/composables/useStudyTime';
useStudyTime();

const route = useRoute();
const router = useRouter();
const map = ref<MapView | null>(null);
const selected = ref<MapNode | null>(null);
const loading = ref(false);
const loadError = ref('');
const zoom = ref(1);
const pageState = computed<'loading' | 'error' | 'empty' | 'ready'>(() => {
  if (loadError.value) return 'error';
  if (loading.value) return 'loading';
  return map.value ? 'ready' : 'empty';
});
function fileUrl(id: number) { return '/kemai/api/v1/files/public/' + id; }
function nodeStyle(node: MapNode) {
  return { left: (50 + (node.x - 50) * zoom.value) + '%', top: (50 + (node.y - 50) * zoom.value) + '%' };
}

function back() { void router.push({ name: 'student-timeline' }); }
function zoomOut() { zoom.value = Math.max(0.5, Math.round((zoom.value - 0.25) * 100) / 100); }
function zoomIn() { zoom.value = Math.min(2, Math.round((zoom.value + 0.25) * 100) / 100); }
function practiceNode() {
  if (!selected.value?.questionId) {
    ElMessage.info('这个节点还没有关联题目');
    return;
  }
  void router.push({ name: 'student-practice', query: { questionId: selected.value.questionId } });
}

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    map.value = await getMap(Number(route.params.id));
    selected.value = map.value.nodes?.[0] || null;
  } catch (e) {
    map.value = null;
    selected.value = null;
    loadError.value = e instanceof Error ? e.message : '加载地图失败';
  } finally {
    loading.value = false;
  }
}
onMounted(load);
</script>

<style scoped>
.map-page { max-width: 1080px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-caption); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.4vw, 42px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.map-layout { display: grid; grid-template-columns: 1.35fr .65fr; gap: 12px; }
.map-canvas { position: relative; min-height: 500px; background: #f1e7d8; border: 1px solid #e3d3bf; border-radius: 20px; overflow: hidden; }
.map-canvas::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(126,99,70,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(126,99,70,.08) 1px, transparent 1px); background-size: 44px 44px; }
.map-stage { position: absolute; inset: 0; transform-origin: center center; transition: transform .2s ease; }
.map-river { position: absolute; left: -10%; top: 55%; width: 120%; height: 70px; border-top: 2px solid #b9d5d1; border-radius: 50%; transform: rotate(-8deg); opacity: .8; }
.node { position: absolute; transform: translate(-50%, -50%); border: 0; background: rgba(255,255,255,.55); border-radius: 8px; padding: 4px 7px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #4f3f2f; font-size: var(--fs-caption); cursor: pointer; }
.node > span { width: 11px; height: 11px; border-radius: 50%; background: var(--coral); border: 2px solid #fff; box-shadow: 0 0 0 3px rgba(242,107,77,.18); }
.node.active { background: #fff; color: var(--ink); font-weight: 700; }
.node.active > span { background: var(--ink); box-shadow: 0 0 0 4px rgba(37,45,55,.16); }
.map-zoom { position: absolute; right: 8px; top: 8px; z-index: 3; display: flex; align-items: center; gap: 3px; background: rgba(255,255,255,.92); border: 1px solid var(--line); border-radius: 8px; padding: 3px; }
.map-zoom button { border: 0; background: transparent; font-size: var(--fs-caption); min-width: 30px; min-height: 30px; padding: 3px 5px; color: var(--ink); cursor: pointer; }
.map-zoom button:disabled { color: var(--muted-2); cursor: default; }
.map-zoom span { font-family: var(--mono); font-size: var(--fs-caption); color: var(--ink-2); min-width: 44px; text-align: center; }
.map-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #f1e7d8; }
.map-caption a { color: var(--coral-text); margin-left: 10px; }
.map-caption { position: absolute; left: 14px; bottom: 12px; z-index: 3; display: flex; flex-wrap: wrap; gap: 4px 0; padding: 3px 7px; border-radius: 8px; background: rgba(255,255,255,.9); font-family: var(--mono); font-size: var(--fs-caption); color: #5c4a37; }
.node-panel { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 18px; box-shadow: var(--shadow-soft); align-self: start; }
.node-panel h3 { font-size: 24px; letter-spacing: -.04em; margin: 8px 0; }
.node-panel p { font-size: var(--fs-body); line-height: 1.8; color: var(--muted); margin: 0 0 12px; }
.source { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); margin-bottom: 14px; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .map-layout { grid-template-columns: 1fr; }
  .map-canvas { min-height: 360px; }
  .map-zoom button { min-width: 40px; min-height: 40px; }
  .node { min-width: 40px; min-height: 36px; justify-content: center; }
}
</style>
