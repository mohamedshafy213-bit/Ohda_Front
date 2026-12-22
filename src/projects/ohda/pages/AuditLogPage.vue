<template>
  <div class="space-y-5" dir="auto">
    <header class="rounded-2xl border border-brand-gray/15 bg-brand-white p-5 shadow-sm dark:bg-brand-dark">
      <div class="flex items-start gap-3">
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-accent/15 text-brand-accent"><ClipboardList class="h-5 w-5" /></span>
        <div>
          <h1 class="text-xl font-extrabold">{{ t('ohda.uiEnhancements.auditLog.title') }}</h1>
          <p class="mt-1 max-w-3xl text-sm text-slate-500">{{ t('ohda.uiEnhancements.auditLog.subtitle') }}</p>
        </div>
      </div>
    </header>

    <section class="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-gray/15 bg-brand-white p-4 shadow-xs dark:bg-brand-dark">
      <label class="space-y-1 text-xs"><span class="block font-semibold text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.from') }}</span><input v-model="filters.from" type="date" class="block rounded-xl border border-brand-gray/20 bg-transparent px-3 py-2 text-xs text-brand-dark transition-all focus:border-brand-accent dark:border-white/10 dark:text-white"></label>
      <label class="space-y-1 text-xs"><span class="block font-semibold text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.to') }}</span><input v-model="filters.to" type="date" class="block rounded-xl border border-brand-gray/20 bg-transparent px-3 py-2 text-xs text-brand-dark transition-all focus:border-brand-accent dark:border-white/10 dark:text-white"></label>
      <label class="space-y-1 text-xs"><span class="block font-semibold text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.action') }}</span><select v-model="filters.action" class="block min-w-40 rounded-xl border border-brand-gray/20 bg-brand-white px-3 py-2 text-xs text-brand-dark focus:border-brand-accent dark:border-white/10 dark:bg-brand-dark dark:text-white"><option value="">{{ t('ohda.uiEnhancements.auditLog.allActions') }}</option><option v-for="item in actions" :key="item" :value="item">{{ actionLabel(item) }}</option></select></label>
      <label class="space-y-1 text-xs"><span class="block font-semibold text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.userId') }}</span><input v-model="filters.userId" type="number" min="1" class="block w-32 rounded-xl border border-brand-gray/20 bg-transparent px-3 py-2 text-xs text-brand-dark focus:border-brand-accent dark:border-white/10 dark:text-white"></label>
      <label class="min-w-48 flex-1 space-y-1 text-xs"><span class="block font-semibold text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.search') }}</span><input v-model="filters.search" type="search" class="block w-full rounded-xl border border-brand-gray/20 bg-transparent px-3 py-2 text-xs text-brand-dark focus:border-brand-accent dark:border-white/10 dark:text-white" @keydown.enter="load(1)"></label>
      <button type="button" :disabled="loading" class="inline-flex items-center justify-center rounded-xl bg-brand-accent px-4 py-2 text-xs font-bold text-brand-dark shadow-sm transition-colors hover:bg-brand-accent/90 disabled:cursor-not-allowed disabled:opacity-50" @click="load(1)">{{ t('ohda.uiEnhancements.auditLog.apply') }}</button>
    </section>

    <section class="space-y-3">
      <div v-if="errorMessage" class="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{{ errorMessage }}</div>
      <OhdaDataTable :items="rows" :columns="columns" :loading="loading" :rows-per-page="50" :empty-title="t('ohda.uiEnhancements.auditLog.noResults')" :empty-message="t('ohda.uiEnhancements.auditLog.noResults')" :empty-icon="ClipboardList">
        <template #dateUser="{ data }"><div class="font-semibold">{{ data.userName || t('ohda.uiEnhancements.auditLog.unknownUser') }}</div><time class="mt-1 block whitespace-nowrap text-[11px] text-brand-gray">{{ formatDate(data.timestamp) }}</time></template>
        <template #action="{ data }"><span class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold" :class="actionClass(data.action)">{{ actionLabel(data.action) }}</span></template>
        <template #document="{ data }"><span class="font-semibold">{{ entityLabel(data.details) }}</span></template>
        <template #reason="{ data }"><span>{{ data.reason || t('ohda.uiEnhancements.auditLog.noReason') }}</span></template>
        <template #details="{ data }"><p class="leading-5">{{ friendlyDetails(data.details) }}</p><details v-if="data.details || data.ipAddress" class="mt-2"><summary class="cursor-pointer text-brand-accent">{{ t('ohda.uiEnhancements.auditLog.technicalDetails') }}</summary><pre v-if="data.details" class="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-brand-light p-2 text-[10px] dark:bg-black/20">{{ formatDetails(data.details) }}</pre><span v-if="data.ipAddress" class="mt-1 block text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.ip') }}: {{ data.ipAddress }}</span></details></template>
      </OhdaDataTable>
      <footer class="flex justify-end px-2 text-xs text-brand-gray">{{ t('ohda.uiEnhancements.auditLog.total') }}: <span class="ms-1 font-bold text-brand-dark dark:text-white">{{ totalCount }}</span></footer>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { ClipboardList } from "lucide-vue-next";
import apiClient from "@/utilities/apiClient";
import OhdaDataTable from "../components/OhdaDataTable.vue";

const { t, locale } = useI18n();
const rows = ref([]);
const loading = ref(false);
const page = ref(1);
const totalPages = ref(1);
const totalCount = ref(0);
const errorMessage = ref("");
const filters = reactive({ from: "", to: "", action: "", userId: "", search: "" });
const actions = ref([]);
const columns = [
  { field: "dateUser", header: t("ohda.uiEnhancements.auditLog.dateUser"), width: "190px" },
  { field: "action", header: t("ohda.uiEnhancements.auditLog.action"), width: "190px" },
  { field: "document", header: t("ohda.uiEnhancements.auditLog.document"), width: "170px" },
  { field: "reason", header: t("ohda.uiEnhancements.auditLog.reason") },
  { field: "details", header: t("ohda.uiEnhancements.auditLog.details") }
];

async function load(targetPage = page.value) {
  loading.value = true;
  errorMessage.value = "";
  try {
    const params = new URLSearchParams({ page: String(targetPage), pageSize: "50" });
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    const response = await apiClient.get(`/api/audit-logs?${params}`);
    rows.value = response.data?.objects || [];
    totalPages.value = response.data?.totalPages || 1;
    totalCount.value = response.data?.totalCount || 0;
    page.value = response.data?.page || targetPage;
    actions.value = [...new Set([...actions.value, ...rows.value.map(row => row.action).filter(Boolean)])].sort();
  } catch (error) {
    errorMessage.value = error?.response?.data?.returnMessage || error?.response?.data?.message || t("ohda.uiEnhancements.auditLog.loadError");
  } finally {
    loading.value = false;
  }
}

function actionLabel(action) {
  const words = String(action || "").split(/[._]/);
  const verb = words.at(-1)?.toLowerCase();
  const known = { created: "created", create: "created", deleted: "deleted", delete: "deleted", edited: "edited", updated: "edited", reopened: "reopened", reclosed: "reclosed", statuschanged: "changed", opened: "created", closed: "reclosed" };
  const translated = known[verb] ? t(`ohda.uiEnhancements.auditLog.${known[verb]}`) : null;
  return translated ? `${words.slice(0, -1).join(" ")} · ${translated}` : String(action || "—");
}

function actionClass(action) {
  const key = String(action || "").toLowerCase();
  if (key.includes("delete") || key.includes("cancel")) return "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300";
  if (key.includes("edit") || key.includes("update") || key.includes("change")) return "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300";
  if (key.includes("create") || key.includes("open")) return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300";
  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString(locale.value === "ar" ? "ar-EG" : "en-GB") : "—";
}

function parseDetails(value) {
  if (!value) return null;
  try { return JSON.parse(value); } catch { return null; }
}

function formatDetails(value) {
  const parsed = parseDetails(value);
  return parsed ? JSON.stringify(parsed, null, 2) : (value || "—");
}

function entityLabel(value) {
  const parsed = parseDetails(value);
  if (!parsed) return t("ohda.uiEnhancements.auditLog.noDocument");
  const entity = parsed.entity || parsed.Entity;
  const id = parsed.entityId || parsed.EntityId;
  const invoice = parsed.invoiceNumber || parsed.InvoiceNumber;
  const label = entity === "Purchase" ? t("ohda.uiEnhancements.auditLog.purchase") : entity === "Invoice" ? t("ohda.uiEnhancements.auditLog.invoice") : entity;
  return label ? `${label}${invoice ? ` · ${invoice}` : id ? ` #${id}` : ""}` : t("ohda.uiEnhancements.auditLog.noDocument");
}

function friendlyDetails(value) {
  const item = parseDetails(value);
  if (!item || typeof item !== "object") return value || t("ohda.uiEnhancements.auditLog.noDocument");
  const parts = [];
  const invoice = item.invoiceNumber || item.InvoiceNumber;
  const amount = item.totalAmount ?? item.TotalAmount ?? item.amount ?? item.Amount;
  const id = item.entityId || item.EntityId;
  if (invoice) parts.push(`${t("ohda.uiEnhancements.auditLog.invoiceNumber")}: ${invoice}`);
  else if (id) parts.push(`${t("ohda.uiEnhancements.auditLog.entityId")}: ${id}`);
  if (amount != null) parts.push(`${t("ohda.uiEnhancements.auditLog.amount")}: ${Number(amount).toLocaleString(locale.value === "ar" ? "ar-EG" : "en-GB")}`);
  return parts.join(" · ") || entityLabel(value);
}

onMounted(() => load(1));
</script>
