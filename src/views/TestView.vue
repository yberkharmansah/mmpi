<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import SwipeCard from '../components/SwipeCard.vue';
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
});

const progressLabel = computed(() => `%${testStore.progress}`);
const currentStep = computed(() => testStore.currentIndex + 1);

function handleSwipeRight() {
  testStore.answerQuestion(true);
}

function handleSwipeLeft() {
  testStore.answerQuestion(false);
}

function viewResults() {
  router.push('/results');
}

function confirmReset() {
  if (confirm('Testi sifirlamak istediginize emin misiniz? Tum ilerlemeniz kaybolacaktir.')) {
    testStore.resetTest();
  }
}
</script>

<template>
  <div class="min-h-screen">
    <div class="app-shell flex min-h-screen flex-col">
      <header class="glass-panel rounded-[34px] p-5 sm:p-6">
        <div class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div class="flex items-start gap-4">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-[0_16px_32px_rgba(47,98,143,0.22)]">
              <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>

            <div>
              <p class="eyebrow">Canli Oturum</p>
              <h1 class="section-title mt-3 text-[clamp(1.8rem,1.55rem+1vw,3rem)]">Soru akisini sakin ve tek odakta surdur.</h1>
              <p class="body-copy mt-4 max-w-3xl">
                Hos geldin, <span class="font-semibold text-[var(--text-main)]">{{ authStore.user?.name }}</span>.
                Her ifade icin ilk ve en dogal yanitini vermeye calis. Uzun dusunmekten cok, seni ne kadar anlattigina odaklan.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-3 xl:justify-end">
            <button class="secondary-button px-5 py-3 text-sm font-semibold" @click="confirmReset">
              Testi sifirla
            </button>
          </div>
        </div>

        <div class="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_260px_260px]">
          <div class="rounded-[28px] bg-[linear-gradient(135deg,#17324d_0%,#294f75_55%,#3d7a68_100%)] p-5 text-white shadow-[0_18px_40px_rgba(21,43,71,0.18)]">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">Ilerleme</p>
                <p class="mt-2 text-2xl font-bold">{{ progressLabel }}</p>
              </div>
              <div class="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-right">
                <p class="text-xs text-white/70">Soru</p>
                <p class="text-lg font-semibold">{{ testStore.currentIndex }} / {{ testStore.totalCount }}</p>
              </div>
            </div>

            <div class="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                class="h-full rounded-full bg-[linear-gradient(90deg,#8ed8ff_0%,#e7f2ff_35%,#b7f0d5_100%)] transition-all duration-500"
                :style="{ width: `${testStore.progress}%` }"
              ></div>
            </div>

            <p class="mt-4 text-sm leading-6 text-white/78">
              Sorular tek tek ilerliyor. Her yanit otomatik olarak bu oturumda kaydediliyor.
            </p>
          </div>

          <div class="metric-card">
            <p class="text-sm font-semibold text-[var(--primary)]">Kisayol</p>
            <p class="mt-3 text-lg font-bold text-[var(--text-main)]">Yon tuslari aktif</p>
            <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Sol ok = Yanlis, sag ok = Dogru. Kart seciliyken klavyeden de ilerleyebilirsin.
            </p>
          </div>

          <div class="metric-card">
            <p class="text-sm font-semibold text-[var(--secondary)]">Odak notu</p>
            <p class="mt-3 text-lg font-bold text-[var(--text-main)]">Duraksamak normal</p>
            <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">
              Kararsiz kaldiginda ifadeyi seni en cok anlatan haliyle yanitlaman genelde daha tutarli olur.
            </p>
          </div>
        </div>
      </header>

      <main class="flex flex-1 items-center py-7">
        <section class="w-full">
          <div
            v-if="!testStore.isComplete && testStore.currentQuestion"
            class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
          >
            <SwipeCard
              :question="testStore.currentQuestion"
              :index="testStore.currentIndex"
              :total="testStore.totalCount"
              @swipe-right="handleSwipeRight"
              @swipe-left="handleSwipeLeft"
            />

            <aside class="glass-panel rounded-[32px] p-6">
              <p class="eyebrow">Mola ve Ritim</p>
              <h2 class="mt-4 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Harika gidiyorsun.</h2>
              <p class="body-copy mt-3">
                {{ currentStep }}. sorudasin. Cevaplarin hizli olmak zorunda degil; asil hedef tutarlilik ve dikkat.
              </p>

              <div class="mt-6 rounded-[28px] border border-[var(--line-soft)] bg-white/70 p-5 text-center">
                <div class="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-[rgba(47,98,143,0.10)] bg-[radial-gradient(circle_at_top,_rgba(47,98,143,0.16),_transparent_70%)]">
                  <div class="text-center">
                    <p class="text-3xl font-extrabold text-[var(--primary)]">{{ progressLabel }}</p>
                    <p class="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">Tamamlandi</p>
                  </div>
                </div>
                <p class="mt-5 text-sm leading-6 text-[var(--text-muted)]">
                  Gerekirse kisa bir nefes molasi ver, sonra ayni sekmede devam et.
                </p>
              </div>

              <div class="mt-6 space-y-3">
                <div class="rounded-[24px] border border-[rgba(61,122,104,0.16)] bg-[rgba(217,236,229,0.72)] p-4">
                  <p class="text-sm font-semibold text-[var(--secondary)]">Dogru</p>
                  <p class="mt-1 text-sm leading-6 text-[var(--text-muted)]">Ifade seni anlatiyorsa veya sana uyuyorsa sec.</p>
                </div>
                <div class="rounded-[24px] border border-[rgba(181,74,74,0.16)] bg-[rgba(252,230,230,0.72)] p-4">
                  <p class="text-sm font-semibold text-[var(--danger)]">Yanlis</p>
                  <p class="mt-1 text-sm leading-6 text-[var(--text-muted)]">Ifade senin icin uygun degilse bu secenegi kullan.</p>
                </div>
              </div>
            </aside>
          </div>

          <div
            v-else
            class="glass-panel mx-auto max-w-3xl rounded-[36px] p-8 text-center sm:p-12"
          >
            <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--secondary-soft)] text-[var(--secondary)]">
              <svg class="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p class="eyebrow mt-6">Oturum Tamamlandi</p>
            <h2 class="section-title mt-4 text-[clamp(2rem,1.7rem+1vw,3rem)]">Tum maddeleri yanitladin.</h2>
            <p class="body-copy mx-auto mt-5 max-w-2xl">
              Simdi olcek ozetine gecip yaklasik profil yorumunu gorebilirsin. Sonuc ekrani, bu uygulamadaki egitsel puanlamayi ve gecerlilik notlarini birlikte sunacak.
            </p>
            <button class="primary-button mt-8 px-7 py-4 text-base font-bold" @click="viewResults">
              Sonuclari goruntule
            </button>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>
