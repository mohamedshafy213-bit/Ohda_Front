<template>
  <section v-if="groups.length" class="rounded-2xl border border-brand-accent/25 bg-brand-accent/5 p-3.5 space-y-3" dir="rtl">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h3 class="font-bold text-brand-dark dark:text-white">تفصيل الأموال الواردة والمنصرفة</h3>
        <p class="mt-1 text-[10px] text-brand-gray">
          لكل حساب: رصيد الافتتاح + إجمالي الوارد − إجمالي المنصرف = الرصيد المتوقع
        </p>
      </div>
      <button
        type="button"
        class="flex shrink-0 items-center gap-1.5 rounded-lg border border-brand-gray/20 bg-white/70 px-2.5 py-1.5 text-[11px] font-bold text-brand-dark hover:bg-white dark:bg-black/10 dark:text-white"
        :title="allOpen ? 'إخفاء كل التفاصيل' : 'عرض كل التفاصيل'"
        @click="toggleAll"
      >
        <component :is="allOpen ? EyeOff : Eye" class="h-4 w-4" />
        <span>{{ allOpen ? 'إخفاء الكل' : 'عرض الكل' }}</span>
      </button>
    </div>

    <p v-if="notice" class="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[10.5px] leading-relaxed text-amber-800 dark:text-amber-200">
      {{ notice }}
    </p>

    <div class="grid grid-cols-1 gap-2.5">
      <div
        v-for="group in groups"
        :key="group.key"
        class="overflow-hidden rounded-xl border border-brand-gray/15 bg-white/80 dark:bg-black/10"
      >
        <!-- Summary row (always visible) -->
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2.5">
          <h4 class="min-w-[110px] font-bold text-brand-dark dark:text-white">{{ group.name }}</h4>
          <div class="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
            <span class="text-brand-gray">افتتاح <strong class="text-brand-dark dark:text-white">{{ fmt(group.opening) }}</strong></span>
            <span class="text-emerald-700 dark:text-emerald-300">+ {{ fmt(group.totalIn) }}</span>
            <span class="text-rose-700 dark:text-rose-300">− {{ fmt(group.totalOut) }}</span>
            <span class="text-brand-gray">=</span>
            <strong class="rounded-md bg-brand-accent/20 px-2 py-0.5 text-brand-dark dark:text-white">{{ fmt(group.expected) }}</strong>
          </div>
          <button
            type="button"
            class="flex h-7 w-7 items-center justify-center rounded-lg text-brand-gray hover:bg-black/5 hover:text-brand-dark dark:hover:bg-white/10 dark:hover:text-white"
            :title="open[group.key] ? 'إخفاء التفاصيل' : 'عرض التفاصيل'"
            @click="open[group.key] = !open[group.key]"
          >
            <component :is="open[group.key] ? EyeOff : Eye" class="h-4 w-4" />
          </button>
        </div>

        <!-- Details -->
        <div v-if="open[group.key]" class="grid grid-cols-1 gap-3 border-t border-brand-gray/10 bg-brand-light/40 p-3 md:grid-cols-2 dark:bg-white/5">
          <div class="space-y-1">
            <div class="mb-1 flex items-center justify-between text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <span>الوارد (+)</span>
              <span class="font-mono">{{ fmt(group.totalIn) }}</span>
            </div>
            <template v-if="visibleRows(group.inflows).length">
              <div v-for="row in visibleRows(group.inflows)" :key="`in-${row.key}`" class="flex justify-between gap-3 rounded-md px-2 py-1 text-[10.5px] odd:bg-white/60 dark:odd:bg-white/5">
                <span class="text-brand-dark dark:text-slate-200">{{ row.label }}</span>
                <strong class="font-mono text-emerald-700 dark:text-emerald-300">{{ fmt(row.amount) }}</strong>
              </div>
            </template>
            <p v-else class="px-2 text-[10px] text-brand-gray">لا يوجد وارد</p>
          </div>
          <div class="space-y-1">
            <div class="mb-1 flex items-center justify-between text-[11px] font-bold text-rose-700 dark:text-rose-300">
              <span>المنصرف (−)</span>
              <span class="font-mono">{{ fmt(group.totalOut) }}</span>
            </div>
            <template v-if="visibleRows(group.outflows).length">
              <div v-for="row in visibleRows(group.outflows)" :key="`out-${row.key}`" class="flex justify-between gap-3 rounded-md px-2 py-1 text-[10.5px] odd:bg-white/60 dark:odd:bg-white/5">
                <span class="text-brand-dark dark:text-slate-200">{{ row.label }}</span>
                <strong class="font-mono text-rose-700 dark:text-rose-300">{{ fmt(row.amount) }}</strong>
              </div>
            </template>
            <p v-else class="px-2 text-[10px] text-brand-gray">لا يوجد منصرف</p>
          </div>

          <div class="md:col-span-2 space-y-1 rounded-lg border border-brand-gray/15 bg-white/70 p-2 font-mono text-[11px] dark:bg-black/10">
            <div class="flex justify-between"><span class="font-sans text-brand-gray">رصيد الافتتاح (المعدود)</span><span>{{ fmt(group.opening) }}</span></div>
            <div v-if="Math.abs(group.openingAdjustment || 0) >= 0.01" class="flex justify-between text-[10px] text-amber-700 dark:text-amber-300">
              <span class="font-sans">منه فرق جرد عند الافتتاح ({{ group.openingAdjustment > 0 ? "زيادة" : "عجز" }}) عن رصيد النظام {{ fmt(group.opening - group.openingAdjustment) }}</span>
              <span>{{ group.openingAdjustment > 0 ? "+" : "−" }} {{ fmt(Math.abs(group.openingAdjustment)) }}</span>
            </div>
            <div class="flex justify-between text-emerald-700 dark:text-emerald-300"><span class="font-sans">+ إجمالي الوارد</span><span>{{ fmt(group.totalIn) }}</span></div>
            <div class="flex justify-between text-rose-700 dark:text-rose-300"><span class="font-sans">− إجمالي المنصرف</span><span>{{ fmt(group.totalOut) }}</span></div>
            <div class="flex justify-between border-t border-brand-gray/15 pt-1 font-bold text-brand-dark dark:text-white"><span class="font-sans">= الرصيد المتوقع</span><span>{{ fmt(group.expected) }}</span></div>
            <div v-if="group.liveBalance != null" class="flex justify-between" :class="Math.abs(group.liveBalance - group.expected) >= 0.01 ? 'text-amber-700 dark:text-amber-300' : 'text-brand-gray'">
              <span class="font-sans">رصيد الحساب الآن في النظام{{ Math.abs(group.liveBalance - group.expected) >= 0.01 ? ' (مختلف عن المتوقع)' : ' (مطابق)' }}</span><span>{{ fmt(group.liveBalance) }}</span>
            </div>
            <div v-if="group.actual != null" class="flex justify-between"><span class="font-sans text-brand-gray">الفعلي المعدود</span><span>{{ fmt(group.actual) }}</span></div>
            <div v-if="group.actual != null" class="flex justify-between font-bold" :class="diffClass(group.actual - group.expected)">
              <span class="font-sans">الفرق</span><span>{{ fmt(group.actual - group.expected) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <p v-if="loanOutstanding !== null" class="border-t border-brand-gray/15 pt-2 text-[10px] text-brand-gray">
      رصيد سلف الموظفين المتبقي (للعلم فقط، وليس حركة نقدية):
      <strong class="font-mono text-brand-dark dark:text-white">{{ fmt(loanOutstanding) }}</strong>
    </p>
  </section>
</template>

<script setup>
import { computed, reactive } from "vue";
import { Eye, EyeOff } from "lucide-vue-next";

const props = defineProps({
  // [{ key, name, opening, expected, actual?, inflows: [{key,label,amount}], outflows: [...] }]
  groups: { type: Array, default: () => [] },
  loanOutstanding: { type: Number, default: null },
  notice: { type: String, default: "" }
});

const open = reactive({});
const allOpen = computed(() => props.groups.length > 0 && props.groups.every(g => open[g.key]));

function toggleAll() {
  const next = !allOpen.value;
  props.groups.forEach(g => { open[g.key] = next; });
}

function visibleRows(rows) {
  return rows.filter(r => Math.abs(r.amount) >= 0.005);
}

function fmt(value) {
  return `${(Number(value) || 0).toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ج.م`;
}

function diffClass(diff) {
  if (Math.abs(diff) < 0.01) return "text-emerald-700 dark:text-emerald-300";
  return diff < 0 ? "text-rose-700 dark:text-rose-300" : "text-blue-700 dark:text-blue-300";
}
</script>
