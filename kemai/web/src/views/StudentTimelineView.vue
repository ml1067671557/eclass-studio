<template>
  <section class="timeline-page">
    <div class="page-head">
      <div>
        <span class="kicker">学生空间 · 时间轴</span>
        <h2>把今天学的，放回时间里。</h2>
        <p>从夏到三国，先看一条线，再读一个朝代。</p>
      </div>
      <div class="rail-actions">
        <el-button :disabled="index === 0" @click="index--">上一段</el-button>
        <span class="rail-count">{{ index + 1 }} / {{ periods.length }}</span>
        <el-button :disabled="index >= periods.length - 1" @click="index++">下一段</el-button>
        <el-button @click="router.push({ name: 'student-maps' })">地图图集</el-button>
      </div>
    </div>

    <AsyncState
      v-if="loadError"
      state="error"
      title="时间轴加载失败"
      :detail="loadError"
      retry-label="重新加载"
      @retry="load"
    />

    <div v-else v-loading="loading" class="timeline-wrap">
      <div v-if="periods.length" class="rail">
        <button
          v-for="(p, i) in periods"
          :key="p.id"
          :class="['rail-item', { active: i === index, done: i < index }]"
          @click="index = i"
        >
          <span class="rail-dot"></span>
          <strong>{{ p.name }}</strong>
          <small>{{ p.startLabel }}</small>
        </button>
      </div>

      <article v-if="current" class="period-card">
        <div class="period-top">
          <div>
            <span class="kicker">{{ current.startLabel }} — {{ current.endLabel }}</span>
            <h3>{{ current.name }}</h3>
          </div>
          <span class="order">第 {{ index + 1 }} 段</span>
        </div>
        <p class="summary">{{ current.summary }}</p>
        <div class="capital">
          <span>都城</span>
          <strong>{{ current.capital || '待补充' }}</strong>
          <el-button v-if="current.mapId" link type="primary" class="map-link" @click="openMap">查看历史地图</el-button>
        </div>
        <div class="period-grid">
          <div>
            <h4>关键事件</h4>
            <ul><li v-for="event in current.events" :key="event">{{ event }}</li></ul>
          </div>
          <div>
            <h4>重要人物</h4>
            <div class="people"><span v-for="person in current.people" :key="person">{{ person }}</span></div>
          </div>
        </div>
        <div class="influence"><span>影响与线索</span><p>{{ current.influence }}</p></div>
        <div v-if="current.sources?.length" class="sources">
          <span>史料来源</span>
          <p v-for="source in current.sources" :key="source">{{ source }}</p>
        </div>
      </article>
      <AsyncState v-if="!loading && periods.length === 0" state="empty" description="这一课还没有时间轴内容。" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AsyncState from '@/components/AsyncState.vue';
import { getTimeline, type TimelinePeriodView } from '@/api/student';
import { useStudyTime } from '@/composables/useStudyTime';
useStudyTime();

const router = useRouter();
const periods = ref<TimelinePeriodView[]>([]);
const index = ref(0);
const loading = ref(false);
const loadError = ref('');
const current = computed(() => periods.value[index.value] || null);

function openMap() {
  if (current.value?.mapId) void router.push({ name: 'student-map', params: { id: current.value.mapId } });
}

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    periods.value = await getTimeline();
    index.value = 0;
  } catch (e) {
    periods.value = [];
    loadError.value = e instanceof Error ? e.message : '加载时间轴失败';
  } finally {
    loading.value = false;
  }
}
onMounted(load);
</script>

<style scoped>
.timeline-page { max-width: 1080px; margin: 0 auto; padding: 10px clamp(20px, 3vw, 36px) 70px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; padding: 18px 0 22px; }
.kicker { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); letter-spacing: .1em; }
.page-head h2 { font-size: clamp(28px, 3.4vw, 42px); letter-spacing: -.05em; margin: 8px 0 7px; }
.page-head p { font-size: var(--fs-helper); color: var(--muted); margin: 0; }
.rail-actions { display: flex; align-items: center; gap: 8px; }
.rail-count { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); }
.timeline-wrap { border-top: 1px solid var(--line); padding-top: 14px; }
.rail { display: flex; gap: 2px; overflow-x: auto; padding: 4px 0 12px; }
.rail-item { position: relative; min-width: 88px; min-height: 44px; padding: 10px 8px; border: 0; background: none; color: var(--muted); display: flex; flex-direction: column; align-items: flex-start; gap: 2px; border-radius: 10px; }
.rail-item:hover { background: #fff; }
.rail-item.active { color: var(--ink); background: #fff; box-shadow: var(--shadow-soft); }
.rail-item.done { color: var(--teal-text); }
.rail-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin-bottom: 4px; }
.rail-item strong { font-size: var(--fs-helper); }
.rail-item small { font-family: var(--mono); font-size: var(--fs-2xs); opacity: .7; }
.period-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: clamp(18px, 3vw, 28px); box-shadow: var(--shadow-soft); }
.period-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.period-top h3 { font-size: clamp(28px, 4vw, 46px); letter-spacing: -.06em; margin: 6px 0 0; }
.order { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--muted); padding-top: 4px; }
.summary { max-width: 45em; font-size: var(--fs-body); line-height: 1.8; color: var(--ink-2); margin: 14px 0; }
.capital { display: flex; align-items: center; gap: 8px; background: var(--bg); border-radius: 10px; padding: 8px 11px; font-size: var(--fs-caption); color: var(--muted); }
.capital strong { color: var(--ink-2); font-weight: 600; }
.map-link { margin-left: auto; padding: 0; }
.period-grid { display: grid; grid-template-columns: 1.15fr .85fr; gap: 18px; margin-top: 18px; }
.period-grid h4 { font-size: var(--fs-helper); color: var(--muted); margin: 0 0 7px; }
.period-grid ul { margin: 0; padding-left: 16px; color: var(--muted); font-size: var(--fs-helper); line-height: 1.8; }
.people { display: flex; flex-wrap: wrap; gap: 5px; }
.people span { font-size: var(--fs-2xs); color: var(--teal-text); background: var(--teal-soft, #e7f1ee); border-radius: 99px; padding: 4px 8px; }
.influence { margin-top: 18px; border-left: 2px solid var(--coral); padding: 1px 0 1px 12px; }
.influence span { font-family: var(--mono); font-size: var(--fs-2xs); color: var(--coral-text); }
.influence p { font-size: var(--fs-helper); line-height: 1.7; color: #6d5f57; margin: 4px 0 0; }
.sources { margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap; align-items: baseline; font-size: var(--fs-2xs); color: var(--muted); }
.sources span { font-family: var(--mono); color: var(--coral-text); }
.sources p { margin: 0; }
@media (max-width: 760px) {
  .page-head { align-items: flex-start; flex-direction: column; }
  .period-grid { grid-template-columns: 1fr; }
  .rail-actions { align-self: flex-end; }
}
</style>