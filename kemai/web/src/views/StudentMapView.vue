<template>
  <section class="map-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 历史地图</span>
        <h2>{{ map?.name || '历史地图' }}</h2>
        <p>{{ map?.period }} · {{ map?.description }}</p>
      </div>
      <el-button @click="back">回到时间轴</el-button>
    </div>

    <div v-if="map" class="map-layout">
      <div class="map-canvas" :style="{ transform: 'scale(' + zoom + ')' }">
        <img v-if="map.imageFileId" class="map-image" :src="fileUrl(map.imageFileId)" alt="历史地图" />
        <div class="map-zoom"><button @click="zoom = Math.max(1, zoom - 0.25)">−</button><span>{{ Math.round(zoom * 100) }}%</span><button @click="zoom = Math.min(2, zoom + 0.25)">＋</button><button @click="zoom = 1">复位</button></div>
        <div class="map-river"></div>
        <button
          v-for="node in map.nodes"
          :key="node.id"
          :class="['node', { active: selected?.id === node.id }]"
          :style="{ left: node.x + '%', top: node.y + '%' }"
          @click="selected = node"
        >
          <span></span>{{ node.name }}
        </button>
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
    <el-empty v-else-if="!loading" description="地图不存在" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getMap, type MapNode, type MapView } from '@/api/student';
import { useStudyTime } from '@/composables/useStudyTime';
useStudyTime();

const route = useRoute();
const router = useRouter();
const map = ref<MapView | null>(null);
const selected = ref<MapNode | null>(null);
const loading = ref(false);
const zoom = ref(1);
function fileUrl(id: number) { return '/kemai/api/v1/files/public/' + id; }

function back() { void router.push({ name: 'student-timeline' }); }
function practiceNode() {
  if (!selected.value?.questionId) {
    ElMessage.info('这个节点还没有关联题目');
    return;
  }
  void router.push({ name: 'student-practice', query: { questionId: selected.value.questionId } });
}

onMounted(async () => {
  loading.value = true;
  try {
    map.value = await getMap(Number(route.params.id));
    selected.value = map.value.nodes[0] || null;
  } catch (e) {
    ElMessage.error(e instanceof Error ? e.message : '加载地图失败');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.map-page { max-width: 1080px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.4vw, 42px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: 11px; color: var(--muted); margin: 0; }
.map-layout { display: grid; grid-template-columns: 1.35fr .65fr; gap: 12px; }
.map-canvas { transform-origin: center center; transition: transform .2s ease; position: relative; min-height: 500px; background: #f1e7d8; border: 1px solid #e3d3bf; border-radius: 20px; overflow: hidden; }
.map-canvas::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(126,99,70,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(126,99,70,.08) 1px, transparent 1px); background-size: 44px 44px; }
.map-river { position: absolute; left: -10%; top: 55%; width: 120%; height: 70px; border-top: 2px solid #b9d5d1; border-radius: 50%; transform: rotate(-8deg); opacity: .8; }
.node { position: absolute; transform: translate(-50%, -50%); border: 0; background: none; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #6b5a48; font-size: var(--fs-2xs); }
.node > span { width: 11px; height: 11px; border-radius: 50%; background: var(--coral); border: 2px solid #fff; box-shadow: 0 0 0 3px rgba(242,107,77,.18); }
.node.active > span { background: var(--ink); box-shadow: 0 0 0 4px rgba(37,45,55,.16); }
.map-zoom { position: absolute; right: 8px; top: 8px; z-index: 3; display: flex; align-items: center; gap: 3px; background: rgba(255,255,255,.9); border: 1px solid var(--line); border-radius: 8px; padding: 3px; }
.map-zoom button { border: 0; background: transparent; font-size: var(--fs-2xs); padding: 3px 5px; color: var(--ink); }
.map-zoom span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); }
.map-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #f1e7d8; }
.map-caption a { color: var(--coral); margin-left: 10px; }
.map-caption { position: absolute; left: 14px; bottom: 12px; font-family: var(--mono); font-size: var(--fs-2xs); color: #8a7763; }
.node-panel { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 18px; box-shadow: var(--shadow-soft); }
.node-panel h3 { font-size: 24px; letter-spacing: -.04em; margin: 8px 0; }
.node-panel p { font-size: 10px; line-height: 1.8; color: var(--muted); margin: 0 0 12px; }
.source { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted-2); margin-bottom: 14px; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .map-layout { grid-template-columns: 1fr; }
  .map-canvas { min-height: 360px; }
}
</style>