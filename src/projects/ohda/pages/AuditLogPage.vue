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

    <section class="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-gray/15 bg-brand-white p-4 dark:bg-brand-dark">
      <label class="space-y-1 text-xs"><span>{{ t('ohda.uiEnhancements.auditLog.from') }}</span><input v-model="filters.from" type="date" class="block rounded-lg border p-2 dark:bg-slate-800"></label>
      <label class="space-y-1 text-xs"><span>{{ t('ohda.uiEnhancements.auditLog.to') }}</span><input v-model="filters.to" type="date" class="block rounded-lg border p-2 dark:bg-slate-800"></label>
      <label class="space-y-1 text-xs"><span>{{ t('ohda.uiEnhancements.auditLog.action') }}</span><select v-model="filters.action" class="block min-w-40 rounded-lg border p-2 dark:bg-slate-800"><option value="">{{ t('ohda.uiEnhancements.auditLog.allActions') }}</option><option v-for="item in actions" :key="item" :value="item">{{ actionLabel(item) }}</option></select></label>
      <label class="space-y-1 text-xs"><span>{{ t('ohda.uiEnhancements.auditLog.userId') }}</span><input v-model="filters.userId" type="number" min="1" class="block w-32 rounded-lg border p-2 dark:bg-slate-800"></label>
      <label class="min-w-48 flex-1 space-y-1 text-xs"><span>{{ t('ohda.uiEnhancements.auditLog.search') }}</span><input v-model="filters.search" type="search" class="block w-full rounded-lg border p-2 dark:bg-slate-800" @keydown.enter="load(1)"></label>
      <button type="button" :disabled="loading" class="rounded-lg bg-brand-accent px-4 py-2 text-xs font-bold text-brand-dark disabled:opacity-50" @click="load(1)">{{ t('ohda.uiEnhancements.auditLog.apply') }}</button>
    </section>

    <section class="overflow-hidden rounded-2xl border border-brand-gray/15 bg-brand-white dark:bg-brand-dark">
      <div v-if="errorMessage" class="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{{ errorMessage }}</div>
      <div v-if="loading" class="p-10 text-center text-sm text-slate-500">{{ t('ohda.uiEnhancements.auditLog.loading') }}</div>
      <div v-else-if="!rows.length" class="p-12 text-center">
        <ClipboardList class="mx-auto mb-3 h-9 w-9 text-slate-300" />
        <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">{{ t('ohda.uiEnhancements.auditLog.noResults') }}</p>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[900px] text-xs">
          <thead class="bg-slate-50 text-start dark:bg-white/5"><tr><th class="p-3">{{ t('ohda.uiEnhancements.auditLog.dateUser') }}</th><th class="p-3">{{ t('ohda.uiEnhancements.auditLog.action') }}</th><th class="p-3">{{ t('ohda.uiEnhancements.auditLog.document') }}</th><th class="p-3">{{ t('ohda.uiEnhancements.auditLog.reason') }}</th><th class="p-3">{{ t('ohda.uiEnhancements.auditLog.details') }}</th></tr></thead>
          <tbody class="divide-y divide-brand-gray/10">
            <tr v-for="row in rows" :key="row.id" class="align-top hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
              <td class="whitespace-nowrap p-3"><div class="font-semibold">{{ row.userName || t('ohda.uiEnhancements.auditLog.unknownUser') }}</div><time class="mt-1 block text-slate-500">{{ formatDate(row.timestamp) }}</time></td>
              <td class="p-3"><span class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold" :class="actionClass(row.action)">{{ actionLabel(row.action) }}</span></td>
              <td class="p-3 font-semibold">{{ entityLabel(row.details) }}</td>
              <td class="max-w-64 whitespace-normal p-3">{{ row.reason || t('ohda.uiEnhancements.auditLog.noReason') }}</td>
              <td class="max-w-96 whitespace-normal p-3">
                <p class="leading-5">{{ friendlyDetails(row.details) }}</p>
                <details class="mt-2" v-if="row.details || row.ipAddress"><summary class="cursor-pointer text-sky-700">{{ t('ohda.uiEnhancements.auditLog.technicalDetails') }}</summary><pre v-if="row.details" class="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-[10px] dark:bg-black/20">{{ formatDetails(row.details) }}</pre><span v-if="row.ipAddress" class="mt-1 block text-slate-400">{{ t('ohda.uiEnhancements.auditLog.ip') }}: {{ row.ipAddress }}</span></details>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="flex flex-wrap items-center justify-between gap-3 border-t p-3 text-xs">
        <span>{{ t('ohda.uiEnhancements.auditLog.total') }}: {{ totalCount }}</span>
        <div class="flex items-center gap-2"><button class="rounded border px-3 py-1 disabled:opacity-40" :disabled="page <= 1 || loading" @click="load(page - 1)">{{ t('ohda.uiEnhancements.auditLog.previous') }}</button><span>{{ t('ohda.uiEnhancements.auditLog.page', { page, pages: totalPages || 1 }) }}</span><button class="rounded border px-3 py-1 disabled:opacity-40" :disabled="page >= totalPages || loading" @click="load(page + 1)">{{ t('ohda.uiEnhancements.auditLog.next') }}</button></div>
      </footer>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { ClipboardList } from "lucide-vue-next";
import apiClient from "@/utilities/apiClient";

const { t, locale } = useI18n();
const rows = ref([]);
const loading = ref(false);
const page = ref(1);
const totalPages = ref(1);
const totalCount = ref(0);
const errorMessage = ref("");
const filters = reactive({ from: "", to: "", action: "", userId: "", search: "" });
const actions = ref([]);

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
