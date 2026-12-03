<template>
  <OhdaModal
    :visible="visible"
    @close="closeModal"
    :title="modalTitle"
    description="السجل التاريخي الشامل لعمليات الصيانة، قراءات العداد (كم)، وقطع الغيار المستبدلة للمركبة"
    :icon="History"
    max-width="max-w-4xl"
  >
    <div class="space-y-4 text-xs font-sans">
      <!-- Loading State -->
      <div v-if="loading" class="p-12 text-center text-brand-gray space-y-3">
        <div class="inline-block animate-spin w-6 h-6 border-2 border-brand-accent border-t-transparent rounded-full"></div>
        <p class="font-bold">جاري تحميل سجل صيانة المركبة...</p>
      </div>

      <!-- Content State -->
      <div v-else-if="historyData" class="space-y-4">
        <!-- Vehicle Profile Card -->
        <div class="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-brand-light/40 to-brand-accent/10 border border-purple-500/20">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <!-- Plate Badge -->
              <div class="px-3.5 py-1.5 rounded-xl bg-white dark:bg-brand-dark border-2 border-purple-500/40 text-brand-dark dark:text-white font-mono text-base font-extrabold shadow-xs">
                {{ historyData.vehicle?.plateNumber || '—' }}
              </div>

              <div>
                <h3 class="font-extrabold text-sm text-brand-dark dark:text-white">
                  {{ historyData.vehicle?.brand || '' }} {{ historyData.vehicle?.model || '' }}
                  <span v-if="historyData.vehicle?.year" class="text-brand-gray font-mono text-xs">({{ historyData.vehicle?.year }})</span>
                </h3>
                <div class="flex items-center gap-2 text-[11px] text-brand-gray mt-0.5">
                  <span>المالك الحالي: <strong class="text-brand-dark dark:text-white">{{ historyData.vehicle?.clientName }}</strong></span>
                  <span v-if="historyData.vehicle?.clientPhone" class="font-mono">({{ historyData.vehicle?.clientPhone }})</span>
                </div>
              </div>
            </div>

            <!-- Header Quick Actions -->
            <div class="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                @click="showChangeOwner = !showChangeOwner"
                class="px-3 py-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300 font-bold hover:bg-purple-500/20 text-xs flex items-center gap-1.5 cursor-pointer transition"
                title="نقل ملكية المركبة لعميل آخر مع الحفاظ على السجل"
              >
                <ArrowRightLeft class="w-3.5 h-3.5" />
                <span>نقل الملكية</span>
              </button>

              <button
                type="button"
                @click="printHistory"
                class="px-3 py-1.5 rounded-xl border border-brand-gray/25 hover:bg-brand-light dark:hover:bg-white/5 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition text-brand-dark dark:text-white"
              >
                <Printer class="w-3.5 h-3.5" />
                <span>طباعة السجل</span>
              </button>
            </div>
          </div>

          <!-- Change Owner Dropdown Inline Card -->
          <div v-if="showChangeOwner" class="mt-3 p-3 bg-white dark:bg-brand-dark rounded-xl border border-purple-500/30 space-y-2">
            <span class="font-bold text-xs block text-purple-700 dark:text-purple-300">نقل ملكية السيارة لعميل آخر (الحفاظ على السجل)</span>
            <div class="flex items-center gap-2">
              <select
                v-model="newSelectedClientId"
                class="flex-1 px-3 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
              >
                <option value="">-- اختر المالك الجديد للسيارة --</option>
                <option v-for="c in availableClients" :key="c.id" :value="c.id">
                  {{ c.name }} ({{ c.phone }})
                </option>
              </select>

              <button
                type="button"
                :disabled="!newSelectedClientId || changingOwner"
                @click="submitChangeOwner"
                class="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs disabled:opacity-40 cursor-pointer transition shrink-0"
              >
                {{ changingOwner ? 'جاري النقل...' : 'تأكيد النقل' }}
              </button>
            </div>
          </div>

          <!-- Metric Badges Row -->
          <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-purple-500/15 text-center">
            <div class="p-2 rounded-xl bg-white/70 dark:bg-black/30">
              <span class="text-[10px] text-brand-gray block">إجمالي الزيارات</span>
              <strong class="font-mono text-sm text-brand-dark dark:text-white">
                {{ historyData.totalVisits ?? 0 }}
              </strong>
            </div>

            <div class="p-2 rounded-xl bg-white/70 dark:bg-black/30">
              <span class="text-[10px] text-brand-gray block">آخر قراءة عداد مسجلة</span>
              <strong class="font-mono text-sm text-purple-600 dark:text-purple-400">
                {{ (historyData.lastRecordedMileage || historyData.vehicle?.currentMileage || 0).toLocaleString() }} كم
              </strong>
            </div>

            <div class="p-2 rounded-xl bg-white/70 dark:bg-black/30">
              <span class="text-[10px] text-brand-gray block">إجمالي المصروفات</span>
              <strong class="font-mono text-sm text-emerald-600 dark:text-emerald-400">
                {{ (historyData.totalSpent ?? 0).toLocaleString() }} ج.م
              </strong>
            </div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="space-y-2.5 p-3 bg-brand-light/30 dark:bg-white/5 rounded-xl border border-brand-gray/15">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 bg-brand-light/60 dark:bg-white/5 p-1 rounded-lg">
              <button
                type="button"
                @click="historyFilter = 'all'"
                class="px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer"
                :class="historyFilter === 'all' ? 'bg-brand-accent text-brand-dark shadow-xs' : 'text-brand-gray hover:text-brand-dark'"
              >
                الكل ({{ historyList.length }})
              </button>
              <button
                type="button"
                @click="historyFilter = 'system'"
                class="px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer"
                :class="historyFilter === 'system' ? 'bg-emerald-600 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark'"
              >
                أوامر النظام
              </button>
              <button
                type="button"
                @click="historyFilter = 'imported'"
                class="px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer"
                :class="historyFilter === 'imported' ? 'bg-purple-600 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark'"
              >
                أرشيف مستورد
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <!-- Last N Visits Selector -->
              <div class="flex items-center gap-1.5 bg-white dark:bg-brand-dark border border-brand-gray/25 rounded-lg px-2 py-1">
                <span class="text-[11px] font-bold text-brand-gray whitespace-nowrap">آخر زيارات:</span>
                <select
                  v-model.number="lastNVisits"
                  class="bg-transparent text-xs font-bold text-brand-dark dark:text-white focus:outline-none cursor-pointer"
                >
                  <option :value="0">الكل</option>
                  <option :value="1">آخر 1</option>
                  <option :value="3">آخر 3</option>
                  <option :value="5">آخر 5</option>
                  <option :value="10">آخر 10</option>
                </select>
                <input
                  type="number"
                  min="0"
                  max="200"
                  v-model.number="lastNVisits"
                  placeholder="N"
                  class="w-12 text-center font-mono text-xs border-r border-brand-gray/20 pr-1.5 bg-transparent focus:outline-none"
                  title="أدخل عدد الزيارات المطلوب عرضها وطباعتها (0 = الكل)"
                />
              </div>

              <div class="relative w-48 sm:w-56">
                <input
                  type="text"
                  v-model="searchTerm"
                  placeholder="بحث (كهرباء، دينامو، تيل...)"
                  class="w-full pl-3 pr-7 py-1 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
                />
                <Search class="w-3.5 h-3.5 text-brand-gray absolute right-2 top-2 pointer-events-none" />
              </div>
            </div>
          </div>

          <!-- Specialty / Category Filter Pills -->
          <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-brand-gray/10">
            <span class="text-[11px] font-bold text-brand-gray ml-1">تصفية التخصص:</span>
            <button
              v-for="spec in specialtyFilters"
              :key="spec.key"
              type="button"
              @click="specialtyFilter = spec.key"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer border"
              :class="specialtyFilter === spec.key
                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                : 'bg-white dark:bg-brand-dark text-brand-gray border-brand-gray/20 hover:text-brand-dark hover:border-purple-400'"
            >
              {{ spec.label }}
            </button>
            <span class="mr-auto text-[11px] font-mono text-brand-gray">
              المعروض للطباعة: <strong class="text-brand-dark dark:text-white">{{ filteredHistory.length }}</strong> زيارة
            </span>
          </div>
        </div>

        <!-- Timeline List -->
        <div class="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          <div
            v-for="(visit, idx) in filteredHistory"
            :key="visit.id || idx"
            class="p-3.5 rounded-2xl border transition-all space-y-2.5"
            :class="visit.isHistorical 
              ? 'border-purple-500/25 bg-purple-500/5 hover:border-purple-500/50' 
              : 'border-brand-gray/20 bg-white dark:bg-brand-dark hover:border-brand-accent'"
          >
            <!-- Timeline Header -->
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2">
                <!-- Source Badge -->
                <span
                  v-if="visit.isHistorical"
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 flex items-center gap-1"
                >
                  <History class="w-3 h-3" />
                  <span>أرشيف تاريخي مستورد</span>
                </span>
                <span
                  v-else
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1"
                >
                  <Wrench class="w-3 h-3" />
                  <span>أمر شغل بالنظام</span>
                </span>

                <span class="font-mono font-bold text-xs text-brand-dark dark:text-white">
                  #{{ visit.jobNumber || visit.id }}
                </span>

                <span class="text-brand-gray text-[11px] font-mono">
                  {{ formatDate(visit.date) }}
                </span>
              </div>

              <!-- Odometer & Amount -->
              <div class="flex items-center gap-2 text-left shrink-0">
                <span
                  v-if="visit.odometer"
                  class="px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/10 font-mono text-[11px] font-bold text-brand-dark dark:text-white flex items-center gap-1"
                  title="قراءة العداد"
                >
                  <Gauge class="w-3 h-3 text-purple-600" />
                  <span>{{ visit.odometer.toLocaleString() }} كم</span>
                </span>

                <span class="font-mono font-bold text-xs text-emerald-600">
                  {{ (visit.amount || 0).toLocaleString() }} ج.م
                </span>
              </div>
            </div>

            <!-- Services and Items Chips -->
            <div v-if="visit.services?.length || visit.products?.length" class="space-y-1.5 pt-1">
              <!-- Services -->
              <div v-if="visit.services?.length" class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-bold text-brand-gray">أعمال وصيانة:</span>
                <span
                  v-for="(s, sIdx) in visit.services"
                  :key="sIdx"
                  class="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[10px] font-medium"
                >
                  {{ s.serviceName }}
                </span>
              </div>

              <!-- Products / Parts -->
              <div v-if="visit.products?.length" class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-bold text-brand-gray">قطع غيار وزيوت:</span>
                <span
                  v-for="(p, pIdx) in visit.products"
                  :key="pIdx"
                  class="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-800 dark:text-blue-300 text-[10px] font-medium"
                >
                  {{ p.productName }} <span v-if="p.quantity > 1">({{ p.quantity }})</span>
                </span>
              </div>
            </div>

            <!-- Notes & Raw text fallback -->
            <div v-if="visit.notes || visit.rawImportedText" class="text-[10px] text-brand-gray pt-1 border-t border-brand-gray/10">
              <span v-if="visit.notes" class="block">{{ visit.notes }}</span>
              <span v-if="visit.rawImportedText && visit.isHistorical" class="font-mono text-[9px] text-brand-gray/80 block mt-0.5">
                النص الأصلي باليومية: "{{ visit.rawImportedText }}"
              </span>
            </div>
          </div>

          <div v-if="filteredHistory.length === 0" class="p-8 text-center bg-black/5 dark:bg-white/5 rounded-2xl text-xs text-brand-gray">
            لا توجد سجلات صيانة تطابق شروط التصفية
          </div>
        </div>
      </div>
    </div>

    <template #footer="{ close }">
      <div class="flex items-center justify-end w-full">
        <button
          type="button"
          @click="closeModal"
          class="px-4 py-2 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition text-xs"
        >
          إغلاق النافذة
        </button>
      </div>
    </template>
  </OhdaModal>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import apiClient from "@/utilities/apiClient";
import { useToastStore } from "@/stores/toastStore";
import { useOhdaAuthStore } from "../stores/useOhdaAuthStore";
import OhdaModal from "./OhdaModal.vue";
import {
  HISTORY_SPECIALTY_FILTERS,
  filterVisitsHistory,
  buildHistoryPrintHtml,
  printHtmlDocument
} from "../utils/printHelper";
import { 
  History, Wrench, Gauge, ArrowRightLeft, Printer, Search, X 
} from "lucide-vue-next";

const props = defineProps({
  visible: Boolean,
  vehicleId: [Number, String],
  vehicleData: Object,
  fallbackVisits: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:visible", "close", "ownerChanged"]);

const toastStore = useToastStore();
const authStore = useOhdaAuthStore();
const loading = ref(false);
const historyData = ref(null);
const historyFilter = ref("all"); // 'all' | 'system' | 'imported'
const specialtyFilter = ref("all");
const lastNVisits = ref(0);
const searchTerm = ref("");
const specialtyFilters = HISTORY_SPECIALTY_FILTERS;

// Change owner inline state
const showChangeOwner = ref(false);
const availableClients = ref([]);
const newSelectedClientId = ref("");
const changingOwner = ref(false);

const modalTitle = computed(() => {
  const plate = historyData.value?.vehicle?.plateNumber || props.vehicleData?.plateNumber;
  return plate ? `سجل صيانة وتاريخ السيارة (${plate})` : "سجل وتاريخ السيارة";
});

watch(
  () => [props.visible, props.vehicleId, props.vehicleData?.plateNumber],
  ([val]) => {
    if (val && (props.vehicleId || props.vehicleData?.plateNumber || (props.fallbackVisits && props.fallbackVisits.length))) {
      specialtyFilter.value = "all";
      lastNVisits.value = 0;
      searchTerm.value = "";
      historyFilter.value = "all";
      loadVehicleHistory();
      loadClientsForOwnerTransfer();
    }
  },
  { immediate: true }
);

function mapFallbackVisit(j) {
  return {
    id: j.id,
    jobNumber: j.jobNumber,
    date: j.closedDate || j.insertDate || j.date,
    odometer: j.odometer,
    amount: j.totalAmount ?? j.amount ?? 0,
    isHistorical: !!j.isHistorical,
    services: Array.isArray(j.services) ? j.services.map(s => typeof s === "string" ? s : s.serviceName).filter(Boolean) : [],
    products: Array.isArray(j.products) ? j.products.map(p => typeof p === "string" ? p : p.productName).filter(Boolean) : [],
    notes: j.notes || ""
  };
}

function buildFallbackHistoryObject(visits, overrideVehicle = null) {
  const mapped = (visits || []).map(mapFallbackVisit);
  const maxKm = mapped.reduce((m, v) => Math.max(m, Number(v.odometer) || 0), 0);
  const totalSpent = mapped.reduce((s, v) => s + (Number(v.amount) || 0), 0);
  return {
    vehicle: {
      plateNumber: overrideVehicle?.plateNumber || props.vehicleData?.plateNumber || "—",
      brand: overrideVehicle?.brand || props.vehicleData?.brand || "",
      model: overrideVehicle?.model || props.vehicleData?.model || "",
      year: overrideVehicle?.year || props.vehicleData?.year || null,
      clientName: overrideVehicle?.clientName || props.vehicleData?.clientName || "—",
      clientPhone: overrideVehicle?.clientPhone || props.vehicleData?.clientPhone || "",
      currentMileage: overrideVehicle?.currentMileage || maxKm
    },
    totalVisits: mapped.length,
    lastRecordedMileage: maxKm || overrideVehicle?.currentMileage || 0,
    totalSpent,
    history: mapped
  };
}

async function loadVehicleHistory() {
  loading.value = true;
  showChangeOwner.value = false;
  historyData.value = null;
  try {
    if (props.vehicleId) {
      const res = await apiClient.get(`/api/Clients/vehicles/${props.vehicleId}/history`);
      const obj = res.data?.singleObject || res.data?.SingleObject || res.data?.data;
      if (obj && Array.isArray(obj.history) && obj.history.length > 0) {
        historyData.value = obj;
        return;
      }
      if (obj && (!props.fallbackVisits || props.fallbackVisits.length === 0)) {
        historyData.value = obj;
        return;
      }
    }

    if (props.vehicleData?.plateNumber && props.vehicleData.plateNumber !== "—") {
      try {
        const lookupRes = await apiClient.get(`/api/Clients/vehicles/by-plate/${encodeURIComponent(props.vehicleData.plateNumber.trim())}/lookup`);
        const lookup = lookupRes.data?.singleObject || lookupRes.data;
        if (lookup?.vehicle?.id) {
          const histRes = await apiClient.get(`/api/Clients/vehicles/${lookup.vehicle.id}/history`);
          const histObj = histRes.data?.singleObject || histRes.data?.SingleObject || histRes.data?.data;
          if (histObj && ((histObj.history && histObj.history.length > 0) || !props.fallbackVisits?.length)) {
            historyData.value = histObj;
            return;
          }
        }
        const visits = (lookup?.lastVisits && lookup.lastVisits.length > 0) ? lookup.lastVisits : (props.fallbackVisits || []);
        historyData.value = buildFallbackHistoryObject(visits, {
          plateNumber: lookup?.vehicle?.plateNumber || props.vehicleData.plateNumber,
          brand: lookup?.vehicle?.brand || props.vehicleData.brand,
          model: lookup?.vehicle?.model || lookup?.client?.carModel || props.vehicleData.model,
          clientName: lookup?.client?.name || props.vehicleData.clientName,
          clientPhone: lookup?.client?.phone || props.vehicleData.clientPhone,
          currentMileage: lookup?.lastOdometer || lookup?.vehicle?.currentMileage
        });
        return;
      } catch {
        // fall through to local fallbackVisits
      }
    }

    if (props.fallbackVisits && props.fallbackVisits.length > 0) {
      historyData.value = buildFallbackHistoryObject(props.fallbackVisits);
    } else if (!props.vehicleId) {
      historyData.value = buildFallbackHistoryObject([]);
    }
  } catch (err) {
    if (props.fallbackVisits && props.fallbackVisits.length > 0) {
      historyData.value = buildFallbackHistoryObject(props.fallbackVisits);
    } else {
      toastStore.addErrorToast("تعذر جلب سجل صيانة المركبة");
    }
  } finally {
    loading.value = false;
  }
}

async function loadClientsForOwnerTransfer() {
  try {
    const res = await apiClient.get("/api/Clients?pageNumber=1&pageSize=500");
    const list = res.data?.objects || res.data?.Objects || res.data?.data?.objects || [];
    availableClients.value = list;
  } catch (err) {}
}

const historyList = computed(() => {
  return historyData.value?.history || [];
});

const filteredHistory = computed(() => {
  return filterVisitsHistory(historyList.value, {
    sourceFilter: historyFilter.value,
    specialtyKey: specialtyFilter.value,
    searchTerm: searchTerm.value,
    lastNVisits: lastNVisits.value
  });
});

function formatDate(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
}

async function submitChangeOwner() {
  if (!props.vehicleId || !newSelectedClientId.value) return;
  changingOwner.value = true;
  try {
    const res = await apiClient.put(`/api/Clients/vehicles/${props.vehicleId}/change-owner`, {
      newClientId: Number(newSelectedClientId.value)
    });
    toastStore.addSuccessToast(res.data?.returnMessage || "تم نقل ملكية المركبة بنجاح");
    showChangeOwner.value = false;
    emit("ownerChanged");
    await loadVehicleHistory();
  } catch (err) {
    const msg = err.response?.data?.returnMessage || "فشل نقل ملكية المركبة";
    toastStore.addErrorToast(msg);
  } finally {
    changingOwner.value = false;
  }
}

function printHistory() {
  const specLabel = specialtyFilters.find(f => f.key === specialtyFilter.value)?.label || "كل التخصصات";
  const parts = [];
  if (specialtyFilter.value !== "all") parts.push(`التخصص: ${specLabel}`);
  if (searchTerm.value.trim()) parts.push(`بحث: "${searchTerm.value.trim()}"`);
  if (Number(lastNVisits.value) > 0) parts.push(`عدد الزيارات: آخر ${lastNVisits.value} زيارات`);

  const html = buildHistoryPrintHtml({
    branchName: authStore.branchName || "Car Clinic",
    title: modalTitle.value,
    vehicle: historyData.value?.vehicle || props.vehicleData,
    visits: filteredHistory.value,
    filterSummary: parts.join(" | ")
  });
  printHtmlDocument(html, modalTitle.value);
}

function closeModal() {
  emit("update:visible", false);
  emit("close");
}
</script>
