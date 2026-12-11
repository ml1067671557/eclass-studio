<template>
  <div v-if="state !== 'ready'" :class="['async-state', state]" role="status" aria-live="polite">
    <div v-if="state === 'loading'" class="async-card">
      <span class="async-spinner" aria-hidden="true"></span>
      <strong>{{ title || '正在加载…' }}</strong>
      <p v-if="description" class="async-copy">{{ description }}</p>
    </div>

    <div v-else-if="state === 'error'" class="async-card error">
      <span class="async-badge" aria-hidden="true">!</span>
      <strong>{{ title || '加载失败' }}</strong>
      <p class="async-copy">{{ detail || '网络或服务暂时不可用，请稍后再试。' }}</p>
      <div v-if="showRetry || backLabel" class="async-actions">
        <el-button v-if="showRetry" type="primary" @click="$emit('retry')">{{ retryLabel }}</el-button>
        <el-button v-if="backLabel" @click="$emit('back')">{{ backLabel }}</el-button>
      </div>
    </div>

    <el-empty v-else class="async-empty" :description="description || '暂无内容'" :image-size="imageSize">
      <slot name="actions" />
    </el-empty>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
type AsyncStateName = 'loading' | 'error' | 'empty' | 'ready';

withDefaults(defineProps<{
  state: AsyncStateName;
  title?: string;
  description?: string;
  detail?: string;
  retryLabel?: string;
  backLabel?: string;
  showRetry?: boolean;
  imageSize?: number;
}>(), {
  title: '',
  description: '',
  detail: '',
  retryLabel: '重新加载',
  backLabel: '',
  showRetry: true,
  imageSize: 60
});

defineEmits<{ (e: 'retry'): void; (e: 'back'): void }>();
</script>

<style scoped>
.async-state { width: 100%; }
.async-card { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 30px 20px; border: 1px solid var(--line); border-radius: 14px; background: #fff; text-align: center; }
.async-card strong { font-size: var(--fs-body); }
.async-copy { margin: 0; max-width: 46em; font-size: var(--fs-helper); line-height: 1.7; color: var(--muted); }
.async-card.error { border-color: #f0c6bd; background: #fff7f4; }
.async-badge { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; background: #fde3dc; color: var(--coral-dark); font-weight: 800; }
.async-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 4px; }
.async-spinner { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line); border-top-color: var(--coral-text); animation: async-spin .8s linear infinite; }
.async-empty { padding: 10px 0; }
@keyframes async-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .async-spinner { animation: none; } }
</style>
