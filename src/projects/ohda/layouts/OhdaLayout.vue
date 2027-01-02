<template>
  <div class="min-h-screen bg-brand-light dark:bg-brand-dark text-brand-dark dark:text-brand-light flex flex-col font-sans">
    <div v-if="businessDateStore.businessDate" class="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-md" dir="rtl">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>أنت تعمل على يوم {{ businessDateStore.businessDate }} (إدخال بتاريخ سابق)</span>
        <span v-if="businessFinance.activeDrawerSession">الافتتاحي: {{ businessFinance.activeDrawerSession.openingBalance }} · المقبوضات: {{ businessCollected }} · المصروفات: {{ businessOutflow }} · المتوقع: {{ businessExpected }}</span>
      </div>
      <button type="button" class="rounded-lg border border-white/50 px-3 py-1 hover:bg-orange-600" @click="exitBackdatedMode">إنهاء وضع التاريخ السابق</button>
    </div>
    <!-- Topbar Navigation -->
    <header class="app-shell-dark bg-brand-dark border-b border-white/10 sticky top-0 z-40 backdrop-blur-md px-3 py-2 md:px-4 md:py-3 flex items-center justify-between gap-2 text-white">
      <!-- Brand & Sidebar Toggle (Mobile + Desktop) -->
      <div class="flex items-center gap-2 md:gap-3 min-w-0">
        <button
          type="button"
          @click="toggleSidebar"
          class="shrink-0 text-slate-300 hover:text-white hover:bg-white/10 p-2 md:p-1.5 rounded-xl border border-white/10 transition-colors cursor-pointer"
          :title="currentLocale === 'ar' ? (desktopSidebarOpen ? 'إغلاق القائمة الجانبية لعرض الصفحة كاملة' : 'فتح القائمة الجانبية') : (desktopSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar')"
        >
          <PanelRightClose v-if="desktopSidebarOpen" class="w-5 h-5 hidden md:block text-brand-accent" />
          <PanelRightOpen v-else class="w-5 h-5 hidden md:block text-brand-accent" />
          <Menu class="w-5 h-5 md:hidden" />
        </button>
        <router-link :to="authStore.isSuperAdmin ? '/ohda/branches' : '/ohda/dashboard'" class="flex items-center gap-2 md:gap-3 group min-w-0">
          <div class="w-9 h-9 md:w-10 md:h-10 shrink-0 bg-white/10 border border-white/15 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform overflow-hidden">
            <img v-if="branchSettings.logoUrl" :src="branchSettings.logoUrl" alt="شعار المركز" class="w-full h-full object-cover" />
            <ShaghalLogo v-else class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <h1 class="truncate text-sm md:text-base font-bold text-white tracking-wide group-hover:text-brand-accent transition-colors">
              {{ displayBranchName }}
            </h1>
            <span class="truncate text-[10px] text-brand-accent font-semibold block">{{ $t("ohda.brand.platform") }}</span>
          </div>
        </router-link>
      </div>

      <!-- Global Search Bar in Header (Ctrl+K) -->
      <div class="flex-1 min-w-0 max-w-md md:mx-1 lg:mx-4 hidden md:block">
        <button
          type="button"
          @click="showGlobalSearch = true"
          class="w-full flex items-center justify-between gap-2 px-3.5 py-1.5 bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white border border-white/10 rounded-xl text-xs transition-all cursor-pointer shadow-xs"
          title="البحث الموحد في النظام (Ctrl+K)"
        >
          <div class="flex items-center gap-2 min-w-0">
            <Search class="w-3.5 h-3.5 shrink-0 text-brand-accent" />
            <span class="truncate text-slate-400">بحث سريع في الورشة (عميل، هاتف، لوحة، صنف، فاتورة)...</span>
          </div>
          <kbd class="hidden lg:inline shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-slate-400 border border-white/10">
            Ctrl+K
          </kbd>
        </button>
      </div>

      <!-- Right Header Tools: Language Switcher, Notifications, Profile & Logout (phones find the rest in the side menu) -->
      <div class="flex items-center gap-2 md:gap-3 shrink-0">
        <!-- Mobile Search Button -->
        <button
          @click="showGlobalSearch = true"
          class="md:hidden p-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl transition-all cursor-pointer"
          title="البحث الموحد"
        >
          <Search class="w-4 h-4 text-brand-accent" />
        </button>
        <!-- Page Help Guide Button -->
        <button
          @click="showPageHelp = true"
          class="hidden md:flex px-3 py-1.5 bg-brand-accent/20 hover:bg-brand-accent/30 text-brand-accent border border-brand-accent/40 rounded-xl text-xs items-center gap-1.5 transition-all cursor-pointer font-bold shadow-sm"
          :title="currentLocale === 'ar' ? 'دليل استخدام الصفحة (F1)' : 'Page Help Guide (F1)'"
        >
          <HelpCircle class="w-4 h-4 text-brand-accent" />
          <span class="hidden sm:inline">{{ currentLocale === 'ar' ? 'دليل الصفحة' : 'Page Guide' }}</span>
        </button>

        <!-- Language Switcher -->
        <button
          @click="toggleLanguage"
          class="hidden md:flex px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl text-xs items-center gap-2 transition-all cursor-pointer"
        >
          <Globe class="w-4 h-4 text-brand-accent" />
          <span class="font-bold">{{ currentLocale === 'ar' ? 'EN' : 'عربي' }}</span>
        </button>

        <!-- Notifications Dropdown -->
        <div class="relative">
          <button
            @click="showNotifications = !showNotifications"
            class="p-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl transition-all cursor-pointer relative"
          >
            <Bell class="w-4 h-4 text-amber-400" />
            <span v-if="notifStore.unreadCount > 0" class="absolute -top-1 -end-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
              {{ notifStore.unreadCount }}
            </span>
          </button>

          <!-- Notifications Panel -->
          <div
            v-if="showNotifications"
            class="fixed inset-x-3 top-16 md:absolute md:inset-x-auto md:top-auto md:end-0 md:mt-2 md:w-80 bg-brand-dark border border-white/10 rounded-2xl shadow-2xl p-4 z-50 space-y-3"
          >
            <div class="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 class="text-xs font-bold text-white flex items-center gap-2">
                <Bell class="w-4 h-4 text-amber-400" />
                الإشعارات والتنبيهات
              </h3>
              <button @click="notifStore.markAllAsRead()" class="text-[10px] text-brand-accent hover:underline cursor-pointer">
                تحديد الكل كقروء
              </button>
            </div>

            <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
              <div
                v-for="n in notifStore.notifications"
                :key="n.id"
                @click="notifStore.markAsRead(n.id)"
                class="p-2.5 rounded-xl border text-xs cursor-pointer transition-colors"
                :class="n.isRead ? 'bg-white/5 border-white/5 text-slate-400' : 'bg-brand-accent/15 border-brand-accent/30 text-white'"
              >
                <div class="font-bold mb-0.5">{{ n.title }}</div>
                <div class="text-[11px] text-slate-300">{{ n.message }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- User Profile & Role Pill -->
        <div class="hidden lg:flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/10 rounded-xl">
          <User class="w-4 h-4 text-brand-accent" />
          <div class="text-start">
            <span class="text-xs font-bold text-white block">{{ authStore.userName }}</span>
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] text-slate-400 block">{{ authStore.isSuperAdmin ? 'SuperAdmin (Platform)' : (authStore.user?.roleName || 'Role') }}</span>
              <span v-if="authStore.user?.branchName" class="text-[9px] text-brand-accent font-semibold block">({{ authStore.user.branchName }})</span>
            </div>
          </div>
        </div>

        <!-- Workshop Settings Button -->
        <router-link
          v-if="!authStore.isSuperAdmin"
          to="/ohda/settings"
          class="hidden md:block p-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl transition-all cursor-pointer"
          :title="currentLocale === 'ar' ? 'إعدادات وهوية المركز' : 'Workshop Settings'"
        >
          <Sliders class="w-4 h-4 text-brand-accent" />
        </router-link>

        <!-- Change Password Button -->
        <button
          @click="showChangePasswordModal = true"
          class="hidden md:block p-2 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-xl transition-all cursor-pointer"
          :title="currentLocale === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'"
        >
          <KeyRound class="w-4 h-4 text-brand-accent" />
        </button>

        <!-- Logout Button -->
        <button
          @click="logout"
          class="hidden md:block p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl transition-all cursor-pointer"
          title="تسجيل الخروج"
        >
          <LogOut class="w-4 h-4" />
        </button>
      </div>
    </header>

    <div class="flex-1 flex min-h-0 relative">
      <!-- Mobile Backdrop -->
      <div
        v-if="sidebarOpen"
        @click="sidebarOpen = false"
        class="fixed inset-0 bg-black/50 z-[55] md:hidden"
      ></div>

      <!-- Sidebar Navigation -->
      <aside
        :class="[
          'app-shell-dark w-64 bg-brand-dark border-e border-white/10 shrink-0 backdrop-blur transition-all duration-300 z-30 flex-col h-[calc(100vh-3.75rem)]',
          sidebarOpen ? 'max-md:flex max-md:fixed max-md:inset-y-0 max-md:start-0 max-md:h-dvh max-md:w-[82vw] max-md:max-w-80 max-md:shadow-2xl max-md:z-[60]' : 'max-md:hidden',
          desktopSidebarOpen ? 'md:flex md:sticky md:top-[3.75rem]' : 'md:hidden'
        ]"
      >
        <!-- Quick Close Sidebar Strip -->
        <div class="px-3 pt-2.5 pb-1 flex items-center justify-between border-b border-white/5">
          <span class="text-[10px] font-bold text-slate-400 tracking-wide">
            {{ currentLocale === 'ar' ? 'القائمة الرئيسية' : 'Navigation' }}
          </span>
          <button
            type="button"
            @click="closeSidebar"
            class="px-2 py-1 rounded-lg text-[10px] font-bold text-slate-300 hover:text-white hover:bg-white/10 flex items-center gap-1 cursor-pointer transition-colors"
            :title="currentLocale === 'ar' ? 'إغلاق القائمة وعرض الصفحة كاملة' : 'Close sidebar'"
          >
            <PanelRightClose class="w-3.5 h-3.5 text-brand-accent" />
            <span>{{ currentLocale === 'ar' ? 'إخفاء القائمة' : 'Hide' }}</span>
          </button>
        </div>
        <!-- Nav Section: Clean with zero visible scrollbar -->
        <nav class="flex-1 space-y-2 p-3 overflow-y-auto no-scrollbar">
          <div v-for="(group, idx) in groupedNav" :key="group.key" class="space-y-1">
            <!-- Group Header (Collapsible, Bold & Larger Font with Category Icon, No Numbering) -->
            <button
              type="button"
              @click="toggleGroup(group.key)"
              class="w-full px-2.5 py-2 flex items-center justify-between text-xs font-black tracking-wide text-white select-none rounded-xl hover:bg-white/5 transition-all cursor-pointer group/header"
              :class="idx === 0 ? 'mt-0' : 'mt-2 border-t border-white/5 pt-2.5'"
            >
              <div class="flex items-center gap-2 min-w-0">
                <component
                  :is="getIconComponent(group.icon || 'Folder')"
                  class="w-4 h-4 text-brand-accent group-hover/header:scale-110 transition-transform shrink-0"
                />
                <span class="font-bold text-xs sm:text-[13px] text-white/95 group-hover/header:text-brand-accent transition-colors truncate">
                  {{ group.title }}
                </span>
              </div>
              <ChevronDown
                class="w-3.5 h-3.5 text-slate-400 group-hover/header:text-brand-accent transition-transform duration-200 shrink-0"
                :class="{ '-rotate-90 rtl:rotate-90 text-slate-500': !isGroupOpen(group.key) }"
              />
            </button>

            <!-- Group Links (Collapsible) -->
            <div
              v-show="isGroupOpen(group.key)"
              class="space-y-1 pt-0.5 transition-all duration-200"
            >
              <router-link
                v-for="item in group.items"
                :key="item.path"
                :to="item.path"
                class="flex items-center justify-between px-3 py-2.5 md:py-1.5 rounded-xl text-xs font-semibold transition-all group"
                :class="$route.path === item.path ? 'bg-brand-accent/15 text-brand-accent border border-brand-accent/30 font-bold shadow-sm' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <component :is="getIconComponent(item.icon)" class="w-4 h-4 shrink-0" :class="$route.path === item.path ? 'text-brand-accent' : 'text-slate-400 group-hover:text-slate-200'" />
                  <span class="truncate">{{ item.label }}</span>
                </div>
                <span
                  v-if="item.badge"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 transition-all flex items-center gap-1"
                  :class="item.isAlert ? 'bg-red-500/25 text-red-300 border border-red-500/40 shadow-sm' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'"
                  :title="item.isAlert ? 'يوجد طلبات معادة / مرفوضة بحاجة إلى انتباهك' : ''"
                >
                  <span v-if="item.isAlert" class="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping inline-block"></span>
                  {{ item.badge }}
                </span>
              </router-link>
            </div>
          </div>
        </nav>

        <!-- Sidebar Bottom Footer: Logout & Version -->
        <div class="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-brand-dark/95 backdrop-blur shrink-0 space-y-2.5">
          <!-- Phone: the tools that do not fit in the top bar -->
          <div class="md:hidden space-y-2">
            <div class="flex items-center gap-2 px-1 text-xs text-white min-w-0">
              <User class="w-4 h-4 text-brand-accent shrink-0" />
              <span class="font-bold truncate">{{ authStore.userName }}</span>
              <span class="text-[10px] text-slate-400 truncate">{{ authStore.user?.roleName }}</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-[10px] font-bold text-slate-300">
              <button type="button" class="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2" @click="sidebarOpen = false; showPageHelp = true">
                <HelpCircle class="w-4 h-4 text-brand-accent" />{{ currentLocale === 'ar' ? 'دليل الصفحة' : 'Guide' }}
              </button>
              <button type="button" class="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2" @click="toggleLanguage">
                <Globe class="w-4 h-4 text-brand-accent" />{{ currentLocale === 'ar' ? 'English' : 'عربي' }}
              </button>
              <button type="button" class="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2" @click="sidebarOpen = false; showChangePasswordModal = true">
                <KeyRound class="w-4 h-4 text-brand-accent" />{{ currentLocale === 'ar' ? 'كلمة المرور' : 'Password' }}
              </button>
            </div>
          </div>
          <!-- Sidebar Logout Button -->
          <button
            @click="logout"
            class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 hover:border-red-500/40 transition-all cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <LogOut class="w-4 h-4 shrink-0" />
            <span>تسجيل الخروج</span>
          </button>

          <!-- Ohda Version Badge -->
          <div class="flex items-center justify-between px-2 pt-1 border-t border-white/5 text-[10px] text-slate-400 font-medium select-none">
            <span class="flex items-center gap-1.5">
              <ShaghalLogo class="w-3.5 h-3.5" />
              {{ $t("ohda.brand.subtitle") }}
            </span>
            <span class="font-mono text-slate-300 bg-white/5 px-2 py-0.5 rounded-md border border-white/10 text-[9px] font-semibold">v2.5</span>
          </div>
        </div>
      </aside>

      <!-- Main Content Router Area -->
      <main class="flex-1 min-w-0 md:overflow-y-auto p-3 pb-24 sm:p-4 sm:pb-24 md:p-6 bg-brand-light dark:bg-brand-dark/40">
        <section
          v-if="operations.status?.nextRequired"
          class="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-right sm:flex-row sm:items-center sm:justify-between"
          role="alert"
          dir="rtl"
        >
          <div>
            <p class="font-bold text-amber-900 dark:text-amber-200">{{ operationsMessage }}</p>
            <p class="mt-1 text-xs text-amber-800 dark:text-amber-300">يجب إكمال الخطوة المطلوبة قبل تسجيل أي حركة مالية أو مخزنية.</p>
          </div>
          <button type="button" class="shrink-0 rounded-xl bg-brand-accent px-4 py-2 text-xs font-bold text-brand-dark" @click="goToRequiredStep">
            {{ operationsButton }}
          </button>
        </section>
        <router-view />
      </main>
    </div>

    <!-- Phone: bottom navigation to the daily screens -->
    <nav class="app-shell-dark md:hidden fixed bottom-0 inset-x-0 z-40 flex bg-brand-dark border-t border-white/10 px-1 pb-[env(safe-area-inset-bottom)]" aria-label="التنقل السريع">
      <router-link
        v-for="item in quickNav"
        :key="item.path"
        :to="item.path"
        class="flex-1 min-w-0 flex flex-col items-center gap-1 py-2 text-[10px] font-bold"
        :class="$route.path === item.path ? 'text-brand-accent' : 'text-slate-400'"
      >
        <component :is="getIconComponent(item.icon)" class="w-5 h-5" />
        <span class="truncate max-w-full px-1">{{ item.short }}</span>
      </router-link>
      <button type="button" class="flex-1 min-w-0 flex flex-col items-center gap-1 py-2 text-[10px] font-bold text-slate-400" @click="sidebarOpen = true">
        <Menu class="w-5 h-5" />
        <span>{{ currentLocale === 'ar' ? 'المزيد' : 'More' }}</span>
      </button>
    </nav>

    <!-- Global Interactive Page Help Drawer -->
    <PageHelpDrawer v-model="showPageHelp" />

    <!-- Mandatory / Voluntary Force Change Password Dialog -->
    <ForceChangePasswordDialog :manual-open="showChangePasswordModal" @closed="showChangePasswordModal = false" />

    <!-- Unified Global Search Dialog (Ctrl+K) -->
    <GlobalSearchModal v-model="showGlobalSearch" />

    <!-- Global App-wide Confirm Modal (Replaces browser confirm popup) -->
    <OhdaConfirmModal />

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { setLocale, getCurrentLocale } from "@/i18n";
import { useOhdaAuthStore } from "../stores/useOhdaAuthStore";
import { useOhdaNotificationStore } from "../stores/useOhdaNotificationStore";
import { useOhdaConfirmStore } from "../stores/useOhdaConfirmStore";
import { useBranchOperationsStore } from "../stores/useBranchOperationsStore";
import { useOhdaBusinessDateStore } from "../stores/useOhdaBusinessDateStore";
import { useOhdaFinanceStore } from "../stores/useOhdaFinanceStore";
import { useI18n } from "vue-i18n";
import PageHelpDrawer from "../components/PageHelpDrawer.vue";
import ForceChangePasswordDialog from "../components/ForceChangePasswordDialog.vue";
import GlobalSearchModal from "../components/GlobalSearchModal.vue";
import ShaghalLogo from "../components/ShaghalLogo.vue";
import OhdaConfirmModal from "../components/OhdaConfirmModal.vue";
import { 
  KeyRound, 
  Menu, 
  PanelRightClose,
  PanelRightOpen,
  Box, 
  HelpCircle, 
  CircleHelp,
  Globe, 
  Bell, 
  User, 
  LogOut, 
  ChevronDown,
  Sliders,
  Search
} from "lucide-vue-next";
import * as LucideIcons from "lucide-vue-next";
import { getBranchSettings, getStoredThemeColor, applyTheme } from "../utilities/themeManager";

function getIconComponent(iconName) {
  if (!iconName) return LucideIcons.FileText;
  if (typeof iconName !== "string") return iconName;
  return LucideIcons[iconName] || LucideIcons.FileText;
}

const sidebarOpen = ref(false);
const router = useRouter();
const route = useRoute();
const authStore = useOhdaAuthStore();
const businessDateStore = useOhdaBusinessDateStore();
const businessFinance = useOhdaFinanceStore();
const notifStore = useOhdaNotificationStore();
const confirmStore = useOhdaConfirmStore();
const operations = useBranchOperationsStore();
const { t } = useI18n();
const businessCollected = computed(() => {
  const s = businessFinance.activeDrawerSession;
  return (Number(s?.totalCashIn) || 0) + (Number(s?.totalVisaIn) || 0) + (Number(s?.totalInstaPayIn) || 0);
});
const businessOutflow = computed(() => {
  const s = businessFinance.activeDrawerSession;
  return (Number(s?.totalCashOut) || 0) + (Number(s?.totalVisaOut) || 0) + (Number(s?.totalInstaPayOut) || 0);
});
const businessExpected = computed(() => {
  const s = businessFinance.activeDrawerSession;
  return (Number(s?.expectedCash) || 0) + (Number(s?.expectedVisa) || 0) + (Number(s?.expectedInstaPay) || 0);
});

const operationsMessage = computed(() => {
  switch (operations.status?.nextRequired) {
    case "MONTH_ENDED": return "انتهى الشهر المفتوح؛ اغلق الشهر السابق وافتح الشهر الجديد.";
    case "MONTH_NOT_OPEN": return "لا يوجد شهر مفتوح لهذا الفرع. افتح الشهر أولاً.";
    case "PREVIOUS_DRAWER_OPEN": return "خزينة اليوم السابق ما زالت مفتوحة؛ أغلقها بالرصيد المعدود أولاً.";
    case "DRAWER_NOT_OPEN": return "خزينة اليوم غير مفتوحة؛ سجّل رصيد افتتاح اليوم.";
    default: return "";
  }
});
const operationsButton = computed(() => operations.status?.nextRequired === "MONTH_NOT_OPEN"
  ? "فتح الشهر"
  : operations.status?.nextRequired === "MONTH_ENDED" ? "الانتقال إلى إقفال الشهر" : "فتح / إقفال الخزينة");

function goToRequiredStep() {
  if (operations.redirectTo) router.push(operations.redirectTo);
}

async function refreshOperationalStatus(showWelcome = false) {
  if (authStore.isSuperAdmin) return;
  const status = await operations.fetchStatus();
  if (!showWelcome || !status || status.drawerOpenToday || !status.monthOpen) return;
  const dayKey = `ohda-drawer-prompt:${localStorage.getItem("currentBranchId") || localStorage.getItem("selectedBranchId") || "active"}:${status.today}`;
  if (localStorage.getItem(dayKey)) return;
  localStorage.setItem(dayKey, "1");
  const confirmed = await confirmStore.showConfirm({
    title: "افتح خزينة اليوم",
    message: status.previousDrawerOpen
      ? "خزينة اليوم السابق ما زالت مفتوحة. انتقل إلى المالية لإدخال النقدية المعدودة وإغلاقها أولاً."
      : "لم تُفتح خزينة اليوم بعد. سجّل رصيد افتتاح اليوم للبدء.",
    confirmText: status.previousDrawerOpen ? "إغلاق خزينة اليوم السابق" : "فتح خزينة اليوم",
    cancelText: "لاحقاً",
    isDestructive: false
  });
  if (confirmed) router.push("/ohda/finance");
}

const desktopSidebarOpen = ref(localStorage.getItem("ohda_sidebar_open") !== "false");
const showNotifications = ref(false);

function toggleSidebar() {
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    sidebarOpen.value = !sidebarOpen.value;
  } else {
    desktopSidebarOpen.value = !desktopSidebarOpen.value;
    localStorage.setItem("ohda_sidebar_open", String(desktopSidebarOpen.value));
  }
}

function closeSidebar() {
  sidebarOpen.value = false;
  if (typeof window !== "undefined" && window.innerWidth >= 768) {
    desktopSidebarOpen.value = false;
    localStorage.setItem("ohda_sidebar_open", "false");
  }
}
const showPageHelp = ref(false);
const showChangePasswordModal = ref(false);
const showGlobalSearch = ref(false);

const branchSettings = ref(getBranchSettings());

const displayBranchName = computed(() => {
  if (authStore.isSuperAdmin) return currentLocale.value === "ar" ? "منظومة شغال المركزية" : "Shaghal Central Platform";
  return  authStore.branchName || (currentLocale.value === "ar" ? "منظومة إدارة مراكز السيارات" : "Auto Center Management System");
});

window.addEventListener("storage", (e) => {
  if (e.key === "ohda_branch_settings" || e.key === "ohda_theme_accent") {
    branchSettings.value = getBranchSettings();
    applyTheme(getStoredThemeColor(), false);
  }
});

const openGroups = ref({
  today: true,
  bookings: true,
  jobs: true,
  pos: true,
  customers: true,
  inventory: true,
  finance: true,
  team: true,
  reports: true,
  settings: true,
  branches: true,
  users_group: true
});

function toggleGroup(key) {
  openGroups.value[key] = !isGroupOpen(key);
}

function isGroupOpen(key) {
  return openGroups.value[key] !== false;
}

const currentLocale = computed(() => getCurrentLocale());

const pageMeta = {
  "/ohda/dashboard": { labelKey: "ohda.nav.dashboard", icon: "LayoutDashboard" },
  "/ohda/jobs": { labelKey: "ohda.nav.jobs", icon: "FileText" },
  "/ohda/pos": { labelKey: "ohda.nav.pos", customLabelAr: "نقطة بيع المنتجات (POS)", icon: "ShoppingCart" },
  "/ohda/clients": { labelKey: "ohda.nav.clients", icon: "Users" },
  "/ohda/estimates": { labelKey: "ohda.nav.estimates", icon: "FileText" },
  "/ohda/reminders": { labelKey: "ohda.nav.reminders", icon: "BellRing" },
  "/ohda/bookings-calendar": { labelKey: "ohda.nav.bookingsCalendar", icon: "CalendarDays" },
  "/ohda/bays-settings": { labelKey: "ohda.nav.baysSettings", icon: "Warehouse" },
  "/ohda/reports": { labelKey: "ohda.nav.reports", icon: "BarChart3" },
  "/ohda/products": { labelKey: "ohda.nav.products", icon: "Package" },
  "/ohda/services": { labelKey: "ohda.nav.services", icon: "Wrench" },
  "/ohda/purchases": { labelKey: "ohda.nav.purchases", icon: "ShoppingCart" },
  "/ohda/returns": { labelKey: "ohda.nav.returns", icon: "RotateCcw" },
  "/ohda/damage": { labelKey: "ohda.nav.damage", customLabelAr: "التالف وتواريخ الصلاحية", icon: "AlertTriangle" },
  "/ohda/system-health": { labelKey: "ohda.nav.systemHealth", customLabelAr: "فحص سلامة النظام", icon: "ShieldCheck" },
  "/ohda/suppliers": { labelKey: "ohda.nav.suppliers", icon: "Truck" },
  "/ohda/categories": { labelKey: "ohda.nav.categories", icon: "Tags" },
  "/ohda/barcode-print": { labelKey: "ohda.nav.barcodePrint", icon: "Printer" },
  "/ohda/scan": { labelKey: "ohda.nav.scan", icon: "QrCode" },
  "/ohda/finance": { labelKey: "ohda.nav.finance", icon: "Wallet" },
  "/ohda/expenses": { labelKey: "ohda.nav.expenses", icon: "Receipt" },
  "/ohda/month-closing": { labelKey: "ohda.nav.monthClosing", icon: "Calculator" },
  "/ohda/audit-log": { labelKey: "ohda.nav.users", customLabelAr: "سجل المستخدمين", icon: "ClipboardList" },
  "/ohda/lookups": { labelKey: "ohda.nav.lookups", icon: "Database" },
  "/ohda/employees": { labelKey: "ohda.nav.employees", icon: "UserCheck" },
  "/ohda/users": { labelKey: "ohda.nav.users", icon: "Shield" },
  "/ohda/warehouse-bins": { labelKey: "ohda.nav.warehouseBins", icon: "Layers" },
  "/ohda/inventory": { labelKey: "ohda.nav.inventory", icon: "Boxes" },
  "/ohda/notifications": { labelKey: "ohda.nav.notifications", icon: "Bell" },
  "/ohda/settings": { labelKey: "ohda.nav.settings", customLabelAr: "إعدادات وهوية المركز", icon: "Sliders" },
  "/ohda/branches": { labelKey: "ohda.nav.branches", icon: "Building2" },
  "/ohda/branches-dashboard": { labelKey: "ohda.nav.branchesDashboard", icon: "Activity" }
};

const navItems = computed(() => {
  if (!authStore.allowedPaths) return [];
  return authStore.allowedPaths
    .filter(path => authStore.isRouteAllowed(path))
    .filter(path => {
      const lower = path.toLowerCase();
      return !lower.includes("order") &&
             !lower.includes("untracked-products") &&
             !lower.includes("initial-entry") &&
             path !== "/ohda/notifications";
    })
    .map(path => {
      const meta = pageMeta[path];

      let backendIcon = null;
      if (authStore.allowedPages) {
        const found = authStore.allowedPages.find(p => {
          if (!p || typeof p !== "object") return false;
          const pPath = p.path || p.route;
          if (!pPath) return false;
          const norm = pPath.toLowerCase().startsWith("/ohda") ? pPath : `/ohda${pPath}`;
          const lower = norm.toLowerCase();
          const normalizedPath = (lower === "/ohda/orders" || lower === "/ohda/order")
            ? "/ohda/purchases"
            : lower;
          return normalizedPath === path.toLowerCase();
        });
        if (found) {
          const rawIcon = found.icon || found.Icon;
          if (rawIcon) {
            const isLegacy = rawIcon.includes("_") || rawIcon === rawIcon.toLowerCase();
            if (!isLegacy) {
              backendIcon = rawIcon.charAt(0).toUpperCase() + rawIcon.slice(1);
            } else if (rawIcon.toLowerCase() === "explore") {
              backendIcon = "Compass";
            }
          }
        }
      }

      return {
        path,
        label: (currentLocale.value === "ar" && meta?.customLabelAr) ? meta.customLabelAr : (meta ? t(meta.labelKey) : path.replace(/^\/ohda\//, "").replace(/[-\/]/g, " ").trim() || path),
        icon: backendIcon || meta?.icon || "FileText",
        badge: meta?.getBadge ? meta.getBadge() : null,
        isAlert: meta?.isAlert ? meta.isAlert() : false
      };
    });
});

const groupDefinitions = computed(() => {
  if (authStore.isSuperAdmin) {
    return [
      {
        key: "branches",
        labelKey: "ohda.groups.branches",
        icon: "Building2",
        paths: [
          "/ohda/branches",
          "/ohda/branches-dashboard"
        ]
      },
      {
        key: "users_group",
        labelKey: "ohda.groups.security",
        customTitle: currentLocale.value === "ar" ? "إدارة المستخدمين" : "User Management",
        icon: "Users",
        paths: [
          "/ohda/users"
        ]
      }
    ];
  }

  return [
    {
      key: "bookings",
      customTitle: currentLocale.value === "ar" ? "الحجوزات ودخول السيارات" : "Bookings & Reception",
      icon: "CalendarDays",
      paths: [
        "/ohda/bookings-calendar",
        "/ohda/dashboard"
      ]
    },
    {
      key: "jobs",
      customTitle: currentLocale.value === "ar" ? "أوامر الشغل" : "Job Cards",
      icon: "FileText",
      paths: [
        "/ohda/jobs"
      ]
    },
    {
      key: "pos",
      customTitle: currentLocale.value === "ar" ? "نقطة بيع المنتجات (POS)" : "Point of Sale",
      icon: "ShoppingCart",
      paths: [
        "/ohda/pos"
      ]
    },
    {
      key: "customers",
      customTitle: currentLocale.value === "ar" ? "العملاء والمركبات" : "Customers & Vehicles",
      icon: "Users",
      paths: [
        "/ohda/clients",
        "/ohda/estimates",
        "/ohda/reminders"
      ]
    },
    {
      key: "inventory",
      customTitle: currentLocale.value === "ar" ? "المخزون والمشتريات" : "Stock & Purchases",
      icon: "Boxes",
      paths: [
        "/ohda/products",
        "/ohda/purchases",
        "/ohda/categories",
        "/ohda/suppliers",
        "/ohda/returns",
        "/ohda/damage",
        "/ohda/inventory",
        "/ohda/warehouse-bins"
      ]
    },
    {
      key: "finance",
      customTitle: currentLocale.value === "ar" ? "المالية ودرج النقدية" : "Finance & Drawer",
      icon: "Wallet",
      paths: [
        "/ohda/finance",
        "/ohda/expenses",
        "/ohda/month-closing"
      ]
    },
    {
      key: "team",
      customTitle: currentLocale.value === "ar" ? "الفريق وشؤون العاملين" : "Team & Staff",
      icon: "UserCheck",
      paths: [
        "/ohda/employees",
        "/ohda/users",
        "/ohda/audit-log"
      ]
    },
    {
      key: "reports",
      customTitle: currentLocale.value === "ar" ? "التقارير الشاملة" : "Reports",
      icon: "BarChart3",
      paths: [
        "/ohda/reports"
      ]
    },
    {
      key: "settings",
      customTitle: currentLocale.value === "ar" ? "الإعدادات والخدمات" : "Settings & Services",
      icon: "Sliders",
      paths: [
        "/ohda/services",
        "/ohda/bays-settings",
        "/ohda/lookups",
        "/ohda/settings",
        "/ohda/system-health"
      ]
    }
  ];
});

const groupedNav = computed(() => {
  const items = navItems.value;
  if (!items.length) return [];

  const itemMap = new Map(items.map(it => [it.path.toLowerCase(), it]));
  const usedPaths = new Set();
  const groups = [];

  for (const def of groupDefinitions.value) {
    const groupItems = [];
    for (const p of def.paths) {
      const it = itemMap.get(p.toLowerCase());
      if (it && authStore.isRouteAllowed(it.path)) {
        groupItems.push(it);
        usedPaths.add(p.toLowerCase());
      }
    }
    if (groupItems.length > 0) {
      groups.push({
        key: def.key,
        title: def.customTitle || t(def.labelKey),
        icon: def.icon,
        items: groupItems
      });
    }
  }

  return groups;
});

const QUICK_NAV = {
  "/ohda/bookings-calendar": ["الحجوزات", "Bookings"],
  "/ohda/jobs": ["أوامر الشغل", "Jobs"],
  "/ohda/clients": ["العملاء", "Clients"],
  "/ohda/pos": ["البيع", "POS"],
  "/ohda/dashboard": ["الرئيسية", "Home"],
  "/ohda/branches": ["الفروع", "Branches"],
  "/ohda/users": ["المستخدمون", "Users"]
};
const quickNav = computed(() => {
  const shown = new Map(groupedNav.value.flatMap(g => g.items).map(item => [item.path, item]));
  return Object.entries(QUICK_NAV)
    .filter(([path]) => shown.has(path))
    .slice(0, 4)
    .map(([path, names]) => ({ ...shown.get(path), short: names[currentLocale.value === "ar" ? 0 : 1] }));
});

function toggleLanguage() {
  const target = currentLocale.value === "ar" ? "en" : "ar";
  setLocale(target);
}

function logout() {
  authStore.logout();
  router.push("/ohda/login");
}

// Auto expand active group on route change
watch(
  () => route.path,
  (currentPath) => {
    sidebarOpen.value = false;
    refreshOperationalStatus(false).catch((error) => console.error("Could not load branch operations status", error));
    if (!currentPath) return;
    for (const group of groupedNav.value) {
      if (group.items.some(it => it.path.toLowerCase() === currentPath.toLowerCase())) {
        openGroups.value[group.key] = true;
      }
    }
  },
  { immediate: true }
);

onMounted(async () => {
  window.$confirm = (opts) => confirmStore.showConfirm(typeof opts === "string" ? { message: opts } : opts);
  applyTheme(getStoredThemeColor(), false);
  branchSettings.value = getBranchSettings();
  await refreshOperationalStatus(true).catch((error) => console.error("Could not load branch operations status", error));
  if (businessDateStore.businessDate) await businessFinance.fetchCurrentDrawerSession().catch(() => {});
  Promise.allSettled([
    authStore.fetchMyPages(),
    notifStore.fetchMyNotifications()
  ]).catch(() => {});
});

function exitBackdatedMode() {
  businessDateStore.exit();
  window.location.reload();
}
</script>
