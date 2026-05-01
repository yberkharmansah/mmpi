import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<{ username: string; name: string } | null>(null);

  const isAuthenticated = computed(() => user.value !== null);

  function login(username: string, password: string) {
    // Demo amaçlı basit giriş - gerçek uygulamada API çağrısı yapılmalı
    if (username && password) {
      user.value = {
        username,
        name: username.charAt(0).toUpperCase() + username.slice(1)
      };
      localStorage.setItem('mmpi_user', JSON.stringify(user.value));
      return true;
    }
    return false;
  }

  function logout() {
    user.value = null;
    localStorage.removeItem('mmpi_user');
  }

  function restoreSession() {
    const saved = localStorage.getItem('mmpi_user');
    if (saved) {
      try {
        user.value = JSON.parse(saved);
      } catch (e) {
        user.value = null;
      }
    }
  }

  return { user, isAuthenticated, login, logout, restoreSession };
});