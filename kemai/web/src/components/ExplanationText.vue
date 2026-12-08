<template>
  <div class="explanation-text">
    <section v-for="(section, i) in sections" :key="i">
      <h4 v-if="section.title">{{ section.title }}</h4>
      <p v-for="(line, j) in section.lines" :key="j">{{ line }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ text?: string | null }>();
const sections = computed(() => {
  const raw = (props.text || '').trim();
  if (!raw) return [];
  const marker = /【(分析|解答|点评|答案)】/g;
  const hits = [...raw.matchAll(marker)];
  if (!hits.length) return [{ title: '', lines: raw.split(/\n+/).filter(Boolean) }];
  const result: { title: string; lines: string[] }[] = [];
  for (let i = 0; i < hits.length; i++) {
    const start = (hits[i].index || 0) + hits[i][0].length;
    const end = i + 1 < hits.length ? hits[i + 1].index || raw.length : raw.length;
    const body = raw.slice(start, end).trim();
    result.push({ title: hits[i][1], lines: body.split(/\n+/).filter(Boolean) });
  }
  return result;
});
</script>

<style scoped>
.explanation-text section { margin-top: 6px; }
.explanation-text h4 { font-size: var(--fs-2xs); color: var(--teal); margin: 6px 0 2px; }
.explanation-text p { margin: 0 0 4px; line-height: 1.75; white-space: pre-wrap; }
</style>