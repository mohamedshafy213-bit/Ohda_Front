<template>
  <section class="mx-auto max-w-2xl space-y-5" dir="rtl">
    <header>
      <h1 class="text-2xl font-bold text-brand-dark dark:text-white">فتح الشهر</h1>
      <p class="mt-1 text-sm text-brand-gray">ابدأ الشهر المحاسبي للفرع. يبدأ الشهر من التاريخ المحدد وينتهي في آخر يوم من الشهر الميلادي.</p>
    </header>

    <div v-if="status?.monthOpen" class="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm">
      <p class="font-bold text-emerald-800 dark:text-emerald-300">يوجد شهر مفتوح بالفعل.</p>
      <p class="mt-2">من {{ formatDate(status.monthStart) }} إلى {{ formatDate(status.monthEnd) }}</p>
    </div>

    <form v-else class="space-y-4 rounded-2xl border border-brand-gray/20 bg-white p-5 shadow-sm dark:bg-brand-dark" @submit.prevent="submit">
      <label class="block space-y-1.5">
        <span class="text-sm font-bold">تاريخ بداية الشهر</span>
        <input v-model="startDate" type="date" required class="w-full rounded-xl border border-brand-gray/30 bg-transparent px-3 py-2 text-sm" />
      </label>
      <label class="block space-y-1.5">
        <span class="text-sm font-bold">ملاحظة (اختياري)</span>
        <textarea v-model="reason" rows="2" class="w-full rounded-xl border border-brand-gray/30 bg-transparent px-3 py-2 text-sm" />
      </label>
      <p v-if="error" class="text-sm font-semibold text-red-600">{{ error }}</p>
      <button :disabled="saving" class="rounded-xl bg-brand-accent px-5 py-2.5 text-sm font-bold text-brand-dark disabled:opacity-50">
        {{ saving ? "جارٍ فتح الشهر..." : "فتح الشهر" }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useBranchOperationsStore } from "../stores/useBranchOperationsStore";

const router = useRouter();
const operations = useBranchOperationsStore();
const status = computed(() => operations.status);
const startDate = ref(new Date().toISOString().slice(0, 10));
const reason = ref("");
const saving = ref(false);
const error = ref("");

function formatDate(value) {
  if (!value) return "—";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("ar-EG");
}

async function submit() {
  saving.value = true;
  error.value = "";
  try {
    await operations.openMonth({ startDate: startDate.value, reason: reason.value || null });
    await router.push("/ohda/finance");
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || "تعذر فتح الشهر. تحقق من الصلاحية وحالة الشهر.";
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  await operations.fetchStatus();
  if (status.value?.today) startDate.value = String(status.value.today).slice(0, 10);
});
</script>
