<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

const props = defineProps<{
  data: Array<{
    scale: string;
    name: string;
    score: number;
  }>;
}>();

const chartRef = ref<HTMLCanvasElement | null>(null);

function getBarColor(score: number) {
  if (score >= 75) return '#b54a4a';
  if (score >= 65) return '#d39a38';
  if (score >= 45) return '#3d7a68';
  return '#2f628f';
}

function getSoftBarColor(score: number) {
  if (score >= 75) return 'rgba(181, 74, 74, 0.24)';
  if (score >= 65) return 'rgba(211, 154, 56, 0.24)';
  if (score >= 45) return 'rgba(61, 122, 104, 0.24)';
  return 'rgba(47, 98, 143, 0.24)';
}

function drawReferenceLine(
  ctx: CanvasRenderingContext2D,
  yValue: number,
  color: string,
  label: string,
  width: number,
  chartHeight: number,
  padding: { top: number; right: number; bottom: number; left: number },
) {
  const y = padding.top + chartHeight - (yValue / 120) * chartHeight;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(padding.left, y);
  ctx.lineTo(width - padding.right, y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = color;
  ctx.font = '11px Manrope, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, width - padding.right + 8, y + 4);
}

function createChart() {
  if (!chartRef.value) return;

  const canvas = chartRef.value;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  const padding = { top: 24, right: 52, bottom: 58, left: 36 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const segmentWidth = chartWidth / Math.max(props.data.length, 1);
  const barWidth = Math.min(42, segmentWidth * 0.56);

  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(93, 107, 125, 0.12)';
  ctx.lineWidth = 1;

  for (let i = 0; i <= 6; i += 1) {
    const y = padding.top + (chartHeight / 6) * i;
    const value = 120 - (120 / 6) * i;

    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    ctx.fillStyle = '#7a8797';
    ctx.font = '11px Manrope, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.round(value)), padding.left - 8, y + 4);
  }

  drawReferenceLine(ctx, 75, '#b54a4a', 'Belirgin', width, chartHeight, padding);
  drawReferenceLine(ctx, 65, '#d39a38', 'Dikkat', width, chartHeight, padding);
  drawReferenceLine(ctx, 45, '#3d7a68', 'Tipik', width, chartHeight, padding);

  props.data.forEach((item, index) => {
    const score = item.score ?? 0;
    const x = padding.left + segmentWidth * index + (segmentWidth - barWidth) / 2;
    const barHeight = (Math.min(score, 120) / 120) * chartHeight;
    const y = padding.top + chartHeight - barHeight;

    ctx.fillStyle = getSoftBarColor(score);
    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, barHeight, 14);
    ctx.fill();

    ctx.fillStyle = getBarColor(score);
    ctx.beginPath();
    ctx.roundRect(x, y + 8, barWidth, Math.max(barHeight - 8, 12), 14);
    ctx.fill();

    ctx.fillStyle = '#132238';
    ctx.font = '700 11px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(score), x + barWidth / 2, Math.max(y - 10, 14));

    ctx.fillStyle = '#5d6b7d';
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText(item.scale, x + barWidth / 2, height - 18);
  });
}

onMounted(() => {
  createChart();

  const resizeObserver = new ResizeObserver(() => {
    createChart();
  });

  if (chartRef.value?.parentElement) {
    resizeObserver.observe(chartRef.value.parentElement);
  }
});

watch(
  () => props.data,
  () => {
    createChart();
  },
  { deep: true },
);
</script>

<template>
  <div class="w-full" style="height: 360px;">
    <canvas ref="chartRef" class="h-full w-full rounded-[24px]"></canvas>
  </div>

  <div class="mt-5 flex flex-wrap justify-center gap-3">
    <div class="rounded-full bg-[rgba(181,74,74,0.12)] px-4 py-2 text-xs font-semibold text-[var(--danger)]">75+ belirgin yukseklik</div>
    <div class="rounded-full bg-[rgba(211,154,56,0.12)] px-4 py-2 text-xs font-semibold text-[var(--warning)]">65-74 dikkat cekici</div>
    <div class="rounded-full bg-[rgba(61,122,104,0.12)] px-4 py-2 text-xs font-semibold text-[var(--secondary)]">45-64 tipik veya hafif yukseklik</div>
    <div class="rounded-full bg-[rgba(47,98,143,0.12)] px-4 py-2 text-xs font-semibold text-[var(--primary)]">45 alti dusuk aralik</div>
  </div>
</template>
