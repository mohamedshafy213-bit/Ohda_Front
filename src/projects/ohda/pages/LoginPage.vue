<template>
  <div class="relative flex min-h-screen bg-[#F4F6F8] text-[#0F172A]" :dir="isRtl ? 'rtl' : 'ltr'">
    <!-- Language switcher -->
    <button
      type="button"
      class="absolute top-4 z-50 flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:text-[#175786]"
      :class="isRtl ? 'left-4' : 'right-4'"
      @click="toggleLanguage"
    >
      <Languages class="h-4 w-4" />
      <span>{{ isRtl ? "English" : "العربية" }}</span>
    </button>

    <!-- Brand panel -->
    <aside class="relative hidden overflow-hidden bg-[#0F172A] p-12 text-white lg:flex lg:w-1/2 lg:items-center lg:justify-center xl:p-16">
      <div class="pointer-events-none absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-[#247DB6]/10 blur-[120px]" />
      <div class="pointer-events-none absolute -bottom-32 -left-32 h-[400px] w-[400px] rounded-full bg-[#1D6A9E]/10 blur-[100px]" />

      <div class="relative z-10 w-full max-w-md space-y-8">
        <div class="flex items-center gap-4">
          <ShaghalLogo class="h-16 w-16 shrink-0" />
          <div>
            <div class="flex items-center gap-2">
              <span class="text-2xl font-black leading-none">{{ $t("ohda.brand.name") }}</span>
              <span dir="ltr" class="rounded-full border border-[#247DB6]/30 bg-[#247DB6]/20 px-2 py-0.5 text-[10px] font-bold text-[#8AC7E7]">v2.5</span>
            </div>
            <p class="mt-1.5 text-sm font-medium text-slate-300">{{ $t("ohda.brand.subtitle") }}</p>
          </div>
        </div>

        <div class="space-y-4">
          <span class="inline-flex items-center gap-2.5 rounded-full border border-[#247DB6]/30 bg-[#163D68]/60 px-3.5 py-1.5 text-xs font-semibold text-[#8AC7E7]">
            <span class="h-2 w-2 rounded-full bg-[#247DB6]" />
            {{ $t("ohda.brand.platform") }}
          </span>
          <h2 class="text-3xl font-extrabold leading-[1.45] xl:text-4xl xl:leading-[1.45]">
            <span class="block">{{ $t("ohda.brand.hero") }}</span>
            <span class="block bg-gradient-to-l from-[#247DB6] via-[#8AC7E7] to-[#D7EDF6] bg-clip-text pb-1 text-transparent">
              {{ $t("ohda.brand.heroHighlight") }}
            </span>
          </h2>
          <p class="text-sm leading-relaxed text-slate-300">{{ $t("ohda.brand.description") }}</p>
        </div>

        <ul class="space-y-2.5">
          <li
            v-for="key in ['jobs', 'stock', 'branches']"
            :key="key"
            class="flex items-start gap-3 rounded-xl border border-[#163D68] bg-[#163D68]/50 p-3.5"
          >
            <span class="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#247DB6]" />
            <div class="min-w-0">
              <p class="text-sm font-bold leading-6 text-[#8AC7E7]">{{ $t(`ohda.brand.features.${key}Title`) }}</p>
              <p class="text-[11px] leading-5 text-slate-400">{{ $t(`ohda.brand.features.${key}Desc`) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </aside>

    <!-- Login form -->
    <main class="flex w-full items-center justify-center p-6 sm:p-12 lg:w-1/2">
      <div class="w-full max-w-md space-y-8">
        <div class="text-center">
          <div class="mx-auto mb-3 h-20 w-20 rounded-xl border border-slate-100 bg-white p-1.5 shadow-sm">
            <img src="/logo.svg" alt="Shaghal" class="h-full w-full object-contain">
          </div>
          <div class="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#BCE0F3] bg-[#F0F7FC] px-3 py-1 text-xs font-bold text-[#175786]">
            {{ $t("ohda.brand.subtitle") }}
          </div>
          <h1 class="text-2xl font-black tracking-tight sm:text-3xl">
            {{ $t("ohda.auth.loginBtn") }}
          </h1>
          <p class="mt-1.5 text-xs text-slate-500 sm:text-sm">{{ $t("ohda.auth.subTitle") }}</p>
        </div>

        <form class="space-y-4" @submit.prevent="handleLogin">
          <div>
            <label for="login-username" class="mb-1.5 block text-xs font-bold text-slate-700">{{ $t("ohda.auth.username") }}</label>
            <div class="relative">
              <input
                id="login-username"
                v-model="form.username"
                name="username"
                type="text"
                autocomplete="username"
                required
                :placeholder="$t('ohda.auth.usernamePlaceholder')"
                class="login-input"
              >
              <User class="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div>
            <label for="login-password" class="mb-1.5 block text-xs font-bold text-slate-700">{{ $t("ohda.auth.password") }}</label>
            <div class="relative">
              <input
                id="login-password"
                v-model="form.password"
                name="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                :placeholder="$t('ohda.auth.passwordPlaceholder')"
                class="login-input"
              >
              <Lock class="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <button
                type="button"
                class="absolute end-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-slate-700"
                :aria-label="$t(showPassword ? 'ohda.brand.hidePassword' : 'ohda.brand.showPassword')"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" class="h-4 w-4" />
                <Eye v-else class="h-4 w-4" />
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between pt-1">
            <label class="flex cursor-pointer select-none items-center gap-2 text-xs font-bold text-slate-700">
              <input v-model="rememberMe" type="checkbox" class="h-4 w-4 cursor-pointer accent-[#247DB6]">
              <span>{{ $t("ohda.brand.rememberMe") }}</span>
            </label>
            <button type="button" class="cursor-pointer text-xs font-bold text-[#175786] hover:underline" @click="showForgotHelp = !showForgotHelp">
              {{ $t("ohda.brand.forgotPassword") }}
            </button>
          </div>
          <p v-if="showForgotHelp" role="status" class="rounded-xl border border-[#BCE0F3] bg-[#F0F7FC] p-3 text-xs font-semibold leading-5 text-[#175786]">
            {{ $t("ohda.brand.forgotPasswordHelp") }}
          </p>

          <button
            type="submit"
            :disabled="authStore.loading"
            class="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#247DB6] py-3.5 text-sm font-black text-white shadow-lg shadow-[#247DB6]/25 transition-all hover:bg-[#1D6A9E] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Loader2 v-if="authStore.loading" class="h-4 w-4 animate-spin" />
            <span v-else>{{ $t("ohda.brand.enter") }}</span>
          </button>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { Languages, User, Lock, Eye, EyeOff, Loader2 } from "lucide-vue-next";
import { setLocale, getCurrentLocale } from "@/i18n";
import { useOhdaAuthStore } from "../stores/useOhdaAuthStore";
import { useToastStore } from "@/stores/toastStore";
import ShaghalLogo from "../components/ShaghalLogo.vue";

const REMEMBER_KEY = "ohda_remember_username";

const { t } = useI18n();
const router = useRouter();
const authStore = useOhdaAuthStore();
const toastStore = useToastStore();

const isRtl = computed(() => getCurrentLocale() === "ar");

// Only the username is remembered, never the password.
const savedUsername = localStorage.getItem(REMEMBER_KEY) || "";
const rememberMe = ref(!!savedUsername);
const showPassword = ref(false);
const showForgotHelp = ref(false);
const form = ref({
  username: savedUsername,
  password: ""
});

function toggleLanguage() {
  setLocale(isRtl.value ? "en" : "ar");
}

async function handleLogin() {
  const res = await authStore.login(form.value.username, form.value.password);
  if (res.success) {
    if (rememberMe.value) localStorage.setItem(REMEMBER_KEY, form.value.username);
    else localStorage.removeItem(REMEMBER_KEY);

    toastStore.addSuccessToast(
      isRtl.value ? "تم تسجيل الدخول بنجاح" : "Logged in successfully",
      isRtl.value ? "مرحباً بك" : "Welcome"
    );
    router.push(authStore.isSuperAdmin ? "/ohda/branches" : "/ohda/dashboard");
  } else {
    toastStore.addErrorToast(res.message || t("ohda.auth.invalidCredentials"), t("ohda.auth.loginFailed"));
  }
}
</script>

<style scoped>
.login-input {
  width: 100%;
  padding: 0.7rem 2.5rem;
  font-size: 0.875rem;
  color: #0f172a;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 0.875rem;
  box-shadow: 0 1px 2px rgba(14, 37, 63, 0.05);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.login-input::placeholder {
  color: #94a3b8;
}
</style>
