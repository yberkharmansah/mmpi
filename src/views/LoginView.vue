<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useTestStore } from '../stores/test';

const router = useRouter();
const authStore = useAuthStore();
const testStore = useTestStore();

const username = ref('');
const password = ref('');
const error = ref('');

function handleSubmit() {
  if (!username.value || !password.value) {
    error.value = 'Lutfen kullanici adi ve sifre girin.';
    return;
  }

  const success = authStore.login(username.value, password.value);

  if (!success) {
    error.value = 'Giris basarisiz. Bilgileri kontrol edip tekrar deneyin.';
    return;
  }

  testStore.restoreHistory(username.value);
  router.push('/test');
}
</script>

<template>
  <div class="min-h-screen">
    <div class="app-shell flex min-h-screen items-center">
      <div class="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section class="glass-panel relative overflow-hidden rounded-[36px] p-6 sm:p-8 lg:p-10">
          <div class="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top_left,_rgba(47,98,143,0.18),_transparent_58%)]"></div>
          <div class="relative">
            <p class="eyebrow">Klinik Arayuz</p>
            <h1 class="section-title mt-4">MMPI envanterini sakin, guvenli ve anlasilir bir deneyimle uygulayin.</h1>
            <p class="body-copy mt-5 max-w-2xl">
              Bu uygulama, uzun sureli bir kisilik envanterini dijital ortamda daha duzenli sunmak icin tasarlandi.
              Oturum acildiktan sonra sorular tek tek, odak dagitmadan ilerler.
            </p>

            <div class="mt-8 grid gap-4 sm:grid-cols-3">
              <article class="metric-card">
                <p class="text-sm font-semibold text-[var(--primary)]">Madde yapisi</p>
                <p class="mt-2 text-2xl font-extrabold text-[var(--text-main)]">566</p>
                <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">Yerel soru seti, dogru-yanlis akisinda sunuluyor.</p>
              </article>

              <article class="metric-card">
                <p class="text-sm font-semibold text-[var(--secondary)]">Tahmini sure</p>
                <p class="mt-2 text-2xl font-extrabold text-[var(--text-main)]">45-60 dk</p>
                <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">Istersen mola verip kaldigin yerden devam edebilirsin.</p>
              </article>

              <article class="metric-card">
                <p class="text-sm font-semibold text-[#7b5ea7]">Kullanim notu</p>
                <p class="mt-2 text-2xl font-extrabold text-[var(--text-main)]">Egitimsel</p>
                <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">Uzman yorumunun yerini alan resmi bir rapor sunmaz.</p>
              </article>
            </div>

            <div class="mt-8 rounded-[30px] border border-[var(--line-soft)] bg-white/70 p-5 sm:p-6">
              <div class="flex items-start gap-4">
                <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--secondary-soft)] text-[var(--secondary)]">
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M12 6v6l4 2m5-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 class="text-lg font-bold text-[var(--text-main)]">Baslamadan once</h2>
                  <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">
                    Sessiz bir ortam secmen, sorulari icinden ilk gectigi haliyle yanitlaman ve tum akisi tek oturumda tamamlamaya calisman daha tutarli bir profil verir.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="glass-panel rounded-[36px] p-6 sm:p-8 lg:p-10">
          <div class="mx-auto max-w-md">
            <div class="flex items-center gap-4">
              <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] text-white shadow-[0_16px_32px_rgba(47,98,143,0.22)]">
                <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <p class="eyebrow">Oturum</p>
                <h2 class="mt-2 text-3xl font-extrabold tracking-tight text-[var(--text-main)]">Teste giris yap</h2>
              </div>
            </div>

            <p class="body-copy mt-5">
              Su anki giris akisi demodur. Kullanici adin ve sifren ile oturum acip testi baslatabilirsin.
            </p>

            <form class="mt-8 space-y-5" @submit.prevent="handleSubmit">
              <div>
                <label class="mb-2 block text-sm font-semibold text-[var(--text-main)]" for="username">Kullanici adi veya e-posta</label>
                <input
                  id="username"
                  v-model="username"
                  type="text"
                  class="w-full rounded-[22px] border border-[var(--line-soft)] bg-white px-5 py-4 text-[var(--text-main)] shadow-sm outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[rgba(47,98,143,0.08)]"
                  placeholder="ornek@alan.com"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold text-[var(--text-main)]" for="password">Sifre</label>
                <input
                  id="password"
                  v-model="password"
                  type="password"
                  class="w-full rounded-[22px] border border-[var(--line-soft)] bg-white px-5 py-4 text-[var(--text-main)] shadow-sm outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[rgba(47,98,143,0.08)]"
                  placeholder="Sifrenizi girin"
                />
              </div>

              <div v-if="error" class="rounded-[22px] border border-[rgba(181,74,74,0.18)] bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]">
                {{ error }}
              </div>

              <button class="primary-button w-full px-6 py-4 text-base font-bold" type="submit">
                Teste basla
              </button>
            </form>

            <div class="mt-8 rounded-[26px] bg-[var(--surface-soft)] p-5">
              <p class="text-sm font-semibold text-[var(--text-main)]">Bilgilendirme</p>
              <ul class="mt-3 space-y-2 text-sm leading-6 text-[var(--text-muted)]">
                <li>Yanitlar tarayici oturumunda saklanir.</li>
                <li>Resmi MMPI-2 raporu yerine egitsel bir profil ozeti uretilir.</li>
                <li>Sonuc yorumu icin uzman gorusu gereklidir.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
