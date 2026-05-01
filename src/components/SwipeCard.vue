<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDraggable } from '@vueuse/core';

const props = defineProps<{
  question: {
    id: number;
    text: string;
  };
  index: number;
  total: number;
}>();

const emit = defineEmits<{
  (e: 'swipeLeft'): void;
  (e: 'swipeRight'): void;
}>();

const cardRef = ref<HTMLElement | null>(null);
const currentX = ref(0);
const isDragging = ref(false);

const { x, y } = useDraggable(cardRef, {
  initialValue: { x: 0, y: 0 },
  onMove: (position) => {
    currentX.value = position.x;
    isDragging.value = true;
  },
  onEnd: (position) => {
    isDragging.value = false;

    const threshold = 140;

    if (position.x > threshold) {
      emit('swipeRight');
    } else if (position.x < -threshold) {
      emit('swipeLeft');
    }

    x.value = 0;
    y.value = 0;
    currentX.value = 0;
  },
});

const rotation = computed(() => currentX.value * 0.04);
const leftOverlayOpacity = computed(() => (currentX.value < 0 ? Math.min(Math.abs(currentX.value) / 120, 1) : 0));
const rightOverlayOpacity = computed(() => (currentX.value > 0 ? Math.min(currentX.value / 120, 1) : 0));
const progressRatio = computed(() => ((props.index + 1) / props.total) * 100);

function handleTrue() {
  emit('swipeRight');
}

function handleFalse() {
  emit('swipeLeft');
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    handleFalse();
  } else if (event.key === 'ArrowRight') {
    handleTrue();
  }
}
</script>

<template>
  <div class="w-full" tabindex="0" @keydown="handleKeydown">
    <div class="relative mx-auto min-h-[640px] max-w-4xl">
      <div class="pointer-events-none absolute inset-x-12 top-8 h-44 rounded-full bg-[radial-gradient(circle,_rgba(47,98,143,0.14),_transparent_65%)] blur-3xl"></div>

      <div
        ref="cardRef"
        class="relative z-10 flex min-h-[560px] flex-col overflow-hidden rounded-[38px] border border-[var(--line-soft)] bg-[rgba(255,255,255,0.96)] shadow-[0_28px_70px_rgba(21,43,71,0.14)] outline-none"
        :class="{ 'transition-transform duration-200 ease-out': !isDragging }"
        :style="{ transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)` }"
        style="touch-action: none;"
      >
        <div class="relative overflow-hidden bg-[linear-gradient(135deg,#16304a_0%,#2f628f_58%,#3d7a68_100%)] px-7 py-6 text-white sm:px-8">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.18),_transparent_34%)]"></div>
          <div class="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-white/72">Soru Akisi</p>
              <h2 class="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Soru {{ index + 1 }} / {{ total }}</h2>
            </div>
            <div class="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white/82">
              MMPI Envanteri
            </div>
          </div>

          <div class="relative mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              class="h-full rounded-full bg-[linear-gradient(90deg,#95dbff_0%,#f1f8ff_34%,#c8f2dd_100%)] transition-all duration-300"
              :style="{ width: `${progressRatio}%` }"
            ></div>
          </div>
        </div>

        <div class="flex flex-1 flex-col justify-between p-7 sm:p-8">
          <div class="rounded-[30px] border border-[var(--line-soft)] bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_100%)] p-6 sm:p-8">
            <p class="text-sm font-bold uppercase tracking-[0.22em] text-[var(--primary)]">Ifade</p>
            <p class="mt-5 text-[1.65rem] font-semibold leading-[1.58] tracking-[-0.02em] text-[var(--text-main)] sm:text-[2rem]">
              {{ question.text }}
            </p>
          </div>

          <div class="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div class="rounded-[24px] border border-[rgba(181,74,74,0.14)] bg-[rgba(252,230,230,0.78)] px-4 py-4">
              <p class="font-semibold text-[var(--danger)]">Sola kaydir veya kirmizi tusa bas</p>
              <p class="mt-1 leading-6 text-[var(--text-muted)]">Bu ifade sana uymuyorsa YANLIS sec.</p>
            </div>
            <div class="rounded-[24px] border border-[rgba(61,122,104,0.14)] bg-[rgba(217,236,229,0.78)] px-4 py-4">
              <p class="font-semibold text-[var(--secondary)]">Saga kaydir veya mavi tusa bas</p>
              <p class="mt-1 leading-6 text-[var(--text-muted)]">Bu ifade seni anlatiyorsa DOGRU sec.</p>
            </div>
          </div>
        </div>

        <div
          class="pointer-events-none absolute inset-0 flex items-center justify-center bg-[rgba(181,74,74,0.92)]"
          :style="{ opacity: leftOverlayOpacity }"
        >
          <span class="rounded-full border border-white/30 bg-white/15 px-8 py-4 text-4xl font-extrabold tracking-[0.24em] text-white backdrop-blur">
            YANLIS
          </span>
        </div>

        <div
          class="pointer-events-none absolute inset-0 flex items-center justify-center bg-[rgba(61,122,104,0.92)]"
          :style="{ opacity: rightOverlayOpacity }"
        >
          <span class="rounded-full border border-white/30 bg-white/15 px-8 py-4 text-4xl font-extrabold tracking-[0.24em] text-white backdrop-blur">
            DOGRU
          </span>
        </div>
      </div>
    </div>

    <div class="mx-auto mt-8 flex max-w-xl flex-col items-center justify-center gap-4 sm:flex-row">
      <button
        class="secondary-button flex w-full items-center justify-center gap-3 border-[rgba(181,74,74,0.16)] bg-[rgba(255,255,255,0.86)] px-6 py-4 text-base font-bold text-[var(--danger)] sm:min-w-[220px]"
        aria-label="Yanlis"
        @click="handleFalse"
      >
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(181,74,74,0.10)]">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </span>
        Yanlis
      </button>

      <button
        class="primary-button flex w-full items-center justify-center gap-3 px-6 py-4 text-base font-bold sm:min-w-[220px]"
        aria-label="Dogru"
        @click="handleTrue"
      >
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-white/12">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        Dogru
      </button>
    </div>
  </div>
</template>

<style scoped>
[tabindex='0']:focus-visible {
  outline: none;
}
</style>
