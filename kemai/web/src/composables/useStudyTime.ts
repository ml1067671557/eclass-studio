import { onMounted, onUnmounted } from 'vue';
import { recordStudyTime } from '@/api/student';

export function useStudyTime(intervalMs = 30000) {
  let timer: number | undefined;
  let last = Date.now();
  function flush() {
    if (document.visibilityState !== 'visible') { last = Date.now(); return; }
    const seconds = Math.min(60, Math.round((Date.now() - last) / 1000));
    last = Date.now();
    if (seconds >= 5) void recordStudyTime(seconds).catch(() => undefined);
  }
  function onVisibility() {
    if (document.visibilityState !== 'visible') flush();
    last = Date.now();
  }
  onMounted(() => {
    last = Date.now();
    timer = window.setInterval(flush, intervalMs);
    document.addEventListener('visibilitychange', onVisibility);
  });
  onUnmounted(() => {
    flush();
    if (timer) window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisibility);
  });
}