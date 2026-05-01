<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ResultsChart from '../components/ResultsChart.vue';
import { clinicalScales, scaleNames, validityScales } from '../data/mmpiQuestions';
import { useAuthStore } from '../stores/auth';
import { useTestStore } from '../stores/test';

const router = useRouter();
const authStore = useAuthStore();
const testStore = useTestStore();

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/');
    return;
  }

  if (authStore.user?.username) {
    testStore.restoreHistory(authStore.user.username);
  }

  if (!testStore.isComplete) {
    router.push('/test');
  }
});

const result = computed(() => testStore.result);
const user = computed(() => authStore.user);
const topClinicalScales = computed(() => {
  if (!result.value) return [];

  return clinicalScales
    .map((scale) => ({
      scale,
      name: scaleNames[scale] || scale,
      score: result.value?.tScores[scale] || 0,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
});

const miniAnalysis = computed(() => {
  if (!result.value) return [];

  const lines: string[] = [];

  if (topClinicalScales.value.length > 0) {
    lines.push(`En dikkat ceken olcekler ${topClinicalScales.value.map((item) => `${item.name} (${item.score})`).join(', ')} olarak gorunuyor.`);
  }

  if (result.value.validityValid) {
    lines.push('Gecerlilik olcekleri belirgin bir bozulma sinyali vermedigi icin profil dikkatli bicimde okunabilir.');
  } else {
    lines.push('Gecerlilik notlari nedeniyle bu profil, kesin sonuc gibi degil temkinli bir egilim ozeti gibi ele alinmali.');
  }

  if (topClinicalScales.value.some((item) => item.scale === 'D' || item.scale === 'Pt')) {
    lines.push('Kaygi, zihinsel gerilim veya duygusal yuk temalari one cikiyor olabilir; gunluk islevsellikte zorlanma varsa destekleyici profesyonel gorusme yararli olabilir.');
  }

  if (topClinicalScales.value.some((item) => item.scale === 'Si')) {
    lines.push('Sosyal geri cekilme veya kisilerarasi mesafe ihtiyaci hissediliyorsa bunu stresle iliskili bir korunma bicimi olarak degerlendirmek anlamli olabilir.');
  }

  if (topClinicalScales.value.some((item) => item.scale === 'Ma' || item.scale === 'Pd')) {
    lines.push('Enerji, durtusellik veya sinirlarla ilgili alanlarda dalgalanma varsa uyku, gunluk rutin ve davranis duzenleme stratejileri gozden gecirilebilir.');
  }

  lines.push('Bu sonuclar profesyonel bir psikolog veya psikiyatrist tarafindan, gorusme ve diger klinik bilgilerle birlikte incelenmelidir.');
  return lines;
});

const chartData = computed(() => {
  if (!result.value) {
    return { clinical: [], validity: [] };
  }

  return {
    clinical: clinicalScales.map((scale) => ({
      scale,
      name: scaleNames[scale] || scale,
      score: result.value?.tScores[scale] || 0,
    })),
    validity: validityScales.map((scale) => ({
      scale,
      name: scaleNames[scale] || scale,
      score: result.value?.tScores[scale] || 0,
    })),
  };
});

function retakeTest() {
  if (confirm('Yeni bir test baslatmak istediginize emin misiniz? Mevcut sonuc ozetiniz silinecek.')) {
    testStore.resetTest();
    router.push('/test');
  }
}

function goHome() {
  router.push('/');
}

function goProfile() {
  router.push('/profile');
}

function scoreTone(score: number) {
  if (score >= 75) return 'border-[rgba(181,74,74,0.16)] bg-[rgba(252,230,230,0.82)] text-[var(--danger)]';
  if (score >= 65) return 'border-[rgba(211,154,56,0.18)] bg-[rgba(255,242,216,0.82)] text-[var(--warning)]';
  if (score >= 45) return 'border-[rgba(61,122,104,0.16)] bg-[rgba(217,236,229,0.82)] text-[var(--secondary)]';
  return 'border-[rgba(47,98,143,0.14)] bg-[rgba(228,238,251,0.82)] text-[var(--primary)]';
}
</script>

<template>
  <div class="min-h-screen">
    <div class="app-shell">
      <header class="glass-panel rounded-[34px] p-5 sm:p-6">
        <div class="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary)] text-white shadow-[0_16px_32px_rgba(61,122,104,0.20)]">
              <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M9 17v-6m4 6V7m4 10V4M5 17v-3" />
              </svg>
            </div>
            <div>
              <p class="eyebrow">Sonuc Ozeti</p>
              <h1 class="section-title mt-3 text-[clamp(1.8rem,1.55rem+1vw,3rem)]">Profilini daha okunabilir bir raporda gor.</h1>
              <p class="body-copy mt-4 max-w-3xl">
                {{ user?.name }} icin uretilen bu ekran, L-F-K olceklerini, klinik olcek egilimlerini ve puanlama sinirlarini birlikte gosterir.
                Resmi bir klinik rapor degil, egitsel bir onizlemedir.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-3">
            <button class="secondary-button px-5 py-3 text-sm font-semibold" @click="goProfile">Profil ve gecmis</button>
            <button class="secondary-button px-5 py-3 text-sm font-semibold" @click="retakeTest">Testi yeniden al</button>
            <button class="primary-button px-5 py-3 text-sm font-semibold" @click="goHome">Ana sayfaya don</button>
          </div>
        </div>
      </header>

      <main class="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_380px]">
        <section class="space-y-6">
          <div
            v-if="result"
            class="glass-panel rounded-[34px] p-6"
          >
            <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p class="eyebrow">Gecerlilik Notu</p>
                <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">
                  {{ result.validityValid ? 'Belirgin bir uyarı sinyali yok' : 'Yorum oncesi dikkat gerektiren bulgular var' }}
                </h2>
                <p class="body-copy mt-3 max-w-2xl">
                  {{ result.methodologyNote }}
                </p>
              </div>

              <div
                :class="[
                  'status-pill',
                  result.validityValid
                    ? 'border border-[rgba(61,122,104,0.16)] bg-[rgba(217,236,229,0.78)] text-[var(--secondary)]'
                    : 'border border-[rgba(211,154,56,0.18)] bg-[rgba(255,242,216,0.84)] text-[var(--warning)]',
                ]"
              >
                <span class="h-2.5 w-2.5 rounded-full" :class="result.validityValid ? 'bg-[var(--secondary)]' : 'bg-[var(--warning)]'"></span>
                {{ result.validityValid ? 'Dikkatli ama acik profil' : 'Sinirli guven' }}
              </div>
            </div>

            <div
              v-if="result.validityWarnings.length > 0"
              class="mt-6 rounded-[28px] border border-[rgba(211,154,56,0.18)] bg-[rgba(255,242,216,0.86)] p-5"
            >
              <p class="text-sm font-bold text-[var(--warning)]">Yorum oncesi bakilmasi gereken notlar</p>
              <ul class="mt-3 space-y-2 text-sm leading-6 text-[var(--text-main)]">
                <li v-for="warning in result.validityWarnings" :key="warning">{{ warning }}</li>
              </ul>
            </div>
          </div>

          <div v-if="result" class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Mini Analiz</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Kisiye yonelik kisa degerlendirme</h2>

            <div class="mt-6 rounded-[28px] border border-[var(--line-soft)] bg-white/74 p-5">
              <div class="space-y-4">
                <p
                  v-for="line in miniAnalysis"
                  :key="line"
                  class="text-sm leading-7 text-[var(--text-main)]"
                >
                  {{ line }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="result" class="glass-panel rounded-[34px] p-6">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p class="eyebrow">Klinik Grafik</p>
                <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Yaklasik T puan dagilimi</h2>
              </div>
              <p class="text-sm text-[var(--text-muted)]">65+ dikkat cekici, 75+ belirgin yukseklik olarak isaretlenir.</p>
            </div>

            <div class="mt-6 rounded-[28px] bg-white/72 p-4 sm:p-5">
              <ResultsChart :data="chartData.clinical" />
            </div>
          </div>

          <div v-if="result" class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Klinik Olcekler</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Detayli profil kartlari</h2>

            <div class="mt-6 grid gap-4 md:grid-cols-2">
              <article
                v-for="item in chartData.clinical"
                :key="item.scale"
                class="rounded-[28px] border border-[var(--line-soft)] bg-white/74 p-5"
              >
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <p class="text-sm font-semibold text-[var(--text-muted)]">{{ item.scale }}</p>
                    <h3 class="mt-1 text-lg font-bold text-[var(--text-main)]">{{ item.name }}</h3>
                  </div>
                  <span class="rounded-full border px-4 py-2 text-sm font-extrabold" :class="scoreTone(item.score)">
                    {{ item.score }}
                  </span>
                </div>

                <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-[rgba(47,98,143,0.08)]">
                  <div
                    class="h-full rounded-full bg-[linear-gradient(90deg,#2f628f_0%,#4d81b4_45%,#3d7a68_100%)]"
                    :style="{ width: `${Math.min(item.score, 120) / 120 * 100}%` }"
                  ></div>
                </div>
              </article>
            </div>
          </div>

          <div v-if="result && result.interpretation.length > 0" class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Yorum Cizgisi</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Otomatik yorum ozeti</h2>

            <div class="mt-6 rounded-[28px] border border-[var(--line-soft)] bg-white/74 p-5">
              <div class="space-y-3">
                <p
                  v-for="(line, index) in result.interpretation"
                  :key="index"
                  class="text-sm leading-7 text-[var(--text-main)]"
                >
                  {{ line }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <aside class="space-y-6">
          <div v-if="result" class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Gecerlilik Olcekleri</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">L, F, K ozeti</h2>

            <div class="mt-6 space-y-3">
              <article
                v-for="item in chartData.validity"
                :key="item.scale"
                class="rounded-[24px] border border-[var(--line-soft)] bg-white/76 p-4"
              >
                <div class="flex items-center justify-between gap-4">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">{{ item.scale }}</p>
                    <h3 class="mt-1 text-base font-bold text-[var(--text-main)]">{{ item.name }}</h3>
                  </div>
                  <span class="rounded-full border px-4 py-2 text-sm font-extrabold" :class="scoreTone(item.score)">
                    {{ item.score }}
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Uzman Notu</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Bu ekran neyi yapar, neyi yapmaz?</h2>

            <div class="mt-5 space-y-4 text-sm leading-7 text-[var(--text-muted)]">
              <p>Bu uygulama soru-yanit akisini duzenler ve olcek bazli bir egilim ozeti sunar.</p>
              <p>Resmi MMPI/MMPI-2 uygulamalarinda norm tablolari, ek gecerlilik olcekleri ve uzman yorumu esastir.</p>
              <p>Tanisal kararlar veya klinik yonlendirme icin bu ekrana tek basina dayanilmamalidir.</p>
              <p>Bu sonuclar profesyonel bir gozle incelenmeli; gerekirse bir psikolog veya psikiyatrist ile ayrintili gorusme planlanmalidir.</p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  </div>
</template>
