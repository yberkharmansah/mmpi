<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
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

const historyEntries = computed(() => testStore.history);
const latestEntry = computed(() => testStore.latestHistoryEntry);

function startNewTest() {
  testStore.resetTest();
  router.push('/test');
}

function openLatestResult() {
  if (latestEntry.value) {
    testStore.loadHistoryEntry(latestEntry.value.id);
  }
  router.push('/results');
}

function openHistoryResult(id: string) {
  testStore.loadHistoryEntry(id);
  router.push('/results');
}

function logout() {
  authStore.logout();
  testStore.resetTest();
  router.push('/');
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function topScaleLabel(entry: NonNullable<typeof latestEntry.value>) {
  const scores = Object.entries(entry.result.tScores).sort((a, b) => b[1] - a[1]);
  const topScale = scores[0];
  return topScale ? `${topScale[0]} - ${topScale[1]}` : 'Veri yok';
}
</script>

<template>
  <div class="min-h-screen">
    <div class="app-shell">
      <header class="glass-panel rounded-[34px] p-5 sm:p-6">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p class="eyebrow">Profil ve Gecmis</p>
            <h1 class="section-title mt-3 text-[clamp(1.8rem,1.55rem+1vw,3rem)]">Daha onceki oturumlarini tek yerden gor.</h1>
            <p class="body-copy mt-4 max-w-3xl">
              {{ authStore.user?.name }} icin kaydedilen test ozetleri burada listelenir. Yeni bir oturum baslatabilir ya da son profiline yeniden bakabilirsin.
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <button class="secondary-button px-5 py-3 text-sm font-semibold" @click="logout">Cikis yap</button>
            <button class="primary-button px-5 py-3 text-sm font-semibold" @click="startNewTest">Yeni test baslat</button>
          </div>
        </div>
      </header>

      <main class="mt-6 grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside class="space-y-6">
          <div class="glass-panel rounded-[34px] p-6">
            <p class="eyebrow">Kullanici</p>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">{{ authStore.user?.name }}</h2>
            <p class="mt-2 text-sm text-[var(--text-muted)]">{{ authStore.user?.username }}</p>

            <div class="mt-6 space-y-3">
              <div class="metric-card">
                <p class="text-sm font-semibold text-[var(--primary)]">Toplam kayit</p>
                <p class="mt-2 text-3xl font-extrabold text-[var(--text-main)]">{{ historyEntries.length }}</p>
              </div>

              <div class="metric-card">
                <p class="text-sm font-semibold text-[var(--secondary)]">Son oturum</p>
                <p class="mt-2 text-sm font-bold text-[var(--text-main)]">{{ latestEntry ? formatDate(latestEntry.completedAt) : 'Henuz test yok' }}</p>
                <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                  En yuksek gorunen olcek: {{ latestEntry ? topScaleLabel(latestEntry) : 'Veri yok' }}
                </p>
              </div>
            </div>

            <button
              v-if="latestEntry"
              class="secondary-button mt-6 w-full px-5 py-3 text-sm font-semibold"
              @click="openLatestResult"
            >
              Son sonucu ac
            </button>
          </div>
        </aside>

        <section class="glass-panel rounded-[34px] p-6">
          <p class="eyebrow">Test Gecmisi</p>
          <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-[var(--text-main)]">Kaydedilen oturumlar</h2>

          <div v-if="historyEntries.length === 0" class="mt-6 rounded-[28px] border border-[var(--line-soft)] bg-white/74 p-6">
            <p class="text-base font-semibold text-[var(--text-main)]">Henuz kayitli test bulunmuyor.</p>
            <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">
              Ilk testi tamamladiginda sonuclar otomatik olarak bu ekranda gorunecek.
            </p>
          </div>

          <div v-else class="mt-6 space-y-4">
            <article
              v-for="entry in historyEntries"
              :key="entry.id"
              class="rounded-[28px] border border-[var(--line-soft)] bg-white/76 p-5"
            >
              <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">Tamamlanma</p>
                  <h3 class="mt-2 text-lg font-bold text-[var(--text-main)]">{{ formatDate(entry.completedAt) }}</h3>
                  <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">
                    {{ entry.answeredCount }} soru yanitlandi. Gecerlilik durumu:
                    <span class="font-semibold text-[var(--text-main)]">{{ entry.result.validityValid ? 'temkinli yorumlanabilir' : 'uyarili profil' }}</span>
                  </p>
                </div>

                <div class="grid gap-2 sm:grid-cols-3">
                  <div class="rounded-[20px] bg-[rgba(228,238,251,0.72)] px-4 py-3 text-center">
                    <p class="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">HS</p>
                    <p class="mt-2 text-lg font-extrabold text-[var(--text-main)]">{{ entry.result.tScores.HS || 0 }}</p>
                  </div>
                  <div class="rounded-[20px] bg-[rgba(255,242,216,0.72)] px-4 py-3 text-center">
                    <p class="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--warning)]">D</p>
                    <p class="mt-2 text-lg font-extrabold text-[var(--text-main)]">{{ entry.result.tScores.D || 0 }}</p>
                  </div>
                  <div class="rounded-[20px] bg-[rgba(217,236,229,0.72)] px-4 py-3 text-center">
                    <p class="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--secondary)]">Sc</p>
                    <p class="mt-2 text-lg font-extrabold text-[var(--text-main)]">{{ entry.result.tScores.Sc || 0 }}</p>
                  </div>
                </div>
              </div>

              <button
                class="secondary-button mt-5 px-4 py-3 text-sm font-semibold"
                @click="openHistoryResult(entry.id)"
              >
                Bu sonucu incele
              </button>
            </article>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>
