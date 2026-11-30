<template>
  <div ref="rootRef" class="relative w-full">
    <!-- Trigger Button -->
    <button
      type="button"
      :disabled="disabled"
      @click="toggleDropdown"
      class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs text-start transition-colors cursor-pointer select-none"
      :class="[
        disabled ? 'opacity-60 cursor-not-allowed bg-gray-100 dark:bg-white/5 border-gray-200' : 'bg-white dark:bg-brand-dark/70 hover:border-brand-accent/50',
        isOpen ? 'border-brand-accent ring-1 ring-brand-accent/20' : 'border-brand-gray/25',
        selectedOption ? 'text-brand-dark dark:text-white font-medium' : 'text-brand-gray dark:text-gray-400'
      ]"
    >
      <span class="truncate flex-1">
        <template v-if="selectedOption">
          <span>{{ getLabel(selectedOption) }}</span>
          <span v-if="getSecondary(selectedOption)" class="ms-1.5 text-[11px] text-brand-gray dark:text-gray-400 font-normal">
            ({{ getSecondary(selectedOption) }})
          </span>
        </template>
        <template v-else>
          {{ placeholder }}
        </template>
      </span>

      <span class="flex items-center gap-1 shrink-0 text-brand-gray">
        <button
          v-if="selectedOption && !disabled && allowClear"
          type="button"
          @click.stop="clearSelection"
          class="p-0.5 hover:text-red-500 rounded transition cursor-pointer"
          title="مسح الاختيار"
        >
          <X class="w-3 h-3" />
        </button>
        <ChevronDown
          class="w-3.5 h-3.5 transition-transform duration-200"
          :class="{ 'rotate-180': isOpen }"
        />
      </span>
    </button>

    <!-- Floating Dropdown Panel -->
    <div
      v-if="isOpen"
      class="absolute z-50 mt-1 w-full min-w-[260px] max-w-[420px] bg-white dark:bg-slate-900 border border-brand-gray/25 dark:border-white/10 rounded-xl shadow-xl overflow-hidden text-xs start-0"
    >
      <!-- Search Input Header -->
      <div class="p-2 border-b border-brand-gray/15 dark:border-white/10 bg-brand-light/50 dark:bg-white/5">
        <div class="relative">
          <Search class="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-brand-gray pointer-events-none" />
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            :placeholder="searchPlaceholder"
            class="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-brand-gray/25 bg-white dark:bg-slate-800 text-brand-dark dark:text-white focus:outline-none focus:border-brand-accent"
            @keydown.down.prevent="highlightNext"
            @keydown.up.prevent="highlightPrev"
            @keydown.enter.prevent="selectHighlighted"
            @keydown.esc.prevent="closeDropdown"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute end-2 top-1/2 -translate-y-1/2 text-brand-gray hover:text-brand-dark dark:hover:text-white p-0.5"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>

      <!-- Options List -->
      <ul
        ref="listRef"
        class="max-h-56 overflow-y-auto divide-y divide-brand-gray/10 dark:divide-white/5 scrollbar-thin"
      >
        <li
          v-for="(opt, index) in filteredOptions"
          :key="getValue(opt)"
          @click="selectOption(opt)"
          @mouseenter="highlightedIndex = index"
          class="px-3 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors"
          :class="[
            highlightedIndex === index ? 'bg-brand-accent/15 dark:bg-brand-accent/25' : 'hover:bg-brand-light/60 dark:hover:bg-white/5',
            isSelected(opt) ? 'font-bold text-brand-accent' : 'text-brand-dark dark:text-gray-200'
          ]"
        >
          <div class="flex-1 truncate">
            <span class="block truncate">{{ getLabel(opt) }}</span>
            <span v-if="getCategory(opt)" class="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] bg-brand-light dark:bg-white/10 text-brand-gray dark:text-gray-300">
              {{ getCategory(opt) }}
            </span>
          </div>

          <span v-if="getSecondary(opt)" class="shrink-0 text-[11px] font-mono font-medium text-brand-gray dark:text-gray-400">
            {{ getSecondary(opt) }}
          </span>
        </li>

        <!-- Empty state -->
        <li v-if="!filteredOptions.length" class="px-3 py-4 text-center text-brand-gray text-[11px]">
          <div>لا توجد نتائج مطابقة لـ "{{ searchQuery }}"</div>
          <button
            v-if="allowCustom && searchQuery.trim()"
            type="button"
            @click="selectCustom(searchQuery.trim())"
            class="mt-2 px-2.5 py-1 rounded-md bg-brand-accent/15 text-brand-dark dark:text-white hover:bg-brand-accent/25 font-bold transition text-[11px] cursor-pointer"
          >
            + استخدام "{{ searchQuery.trim() }}" كنص مخصص
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { Search, ChevronDown, X } from "lucide-vue-next";

const props = defineProps({
  modelValue: {
    type: [String, Number, null],
    default: null
  },
  options: {
    type: Array,
    default: () => []
  },
  valueKey: {
    type: String,
    default: "id"
  },
  labelKey: {
    type: String,
    default: "name"
  },
  secondaryKey: {
    type: [String, Function],
    default: ""
  },
  categoryKey: {
    type: String,
    default: "category"
  },
  filterKeys: {
    type: Array,
    default: () => ["name", "category", "barcode", "sku"]
  },
  placeholder: {
    type: String,
    default: "-- اختر من القائمة --"
  },
  searchPlaceholder: {
    type: String,
    default: "ابحث بالاسم أو التصنيف..."
  },
  disabled: {
    type: Boolean,
    default: false
  },
  allowClear: {
    type: Boolean,
    default: true
  },
  allowCustom: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["update:modelValue", "change", "selectCustom"]);

const rootRef = ref(null);
const searchInputRef = ref(null);
const listRef = ref(null);

const isOpen = ref(false);
const searchQuery = ref("");
const highlightedIndex = ref(0);

function getValue(opt) {
  if (!opt) return null;
  return typeof opt === "object" ? opt[props.valueKey] : opt;
}

function getLabel(opt) {
  if (!opt) return "";
  return typeof opt === "object" ? opt[props.labelKey] ?? "" : String(opt);
}

function getSecondary(opt) {
  if (!opt) return "";
  if (typeof props.secondaryKey === "function") {
    return props.secondaryKey(opt);
  }
  if (typeof props.secondaryKey === "string" && props.secondaryKey && opt[props.secondaryKey] !== undefined) {
    return opt[props.secondaryKey];
  }
  return "";
}

function getCategory(opt) {
  if (!opt || typeof opt !== "object") return "";
  return opt[props.categoryKey] || "";
}

const selectedOption = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined || props.modelValue === "") return null;
  return props.options.find(o => getValue(o) === props.modelValue) || null;
});

function isSelected(opt) {
  return getValue(opt) === props.modelValue;
}

const filteredOptions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return props.options;

  return props.options.filter(opt => {
    if (!opt) return false;
    for (const k of props.filterKeys) {
      const val = opt[k];
      if (val !== undefined && val !== null && String(val).toLowerCase().includes(q)) {
        return true;
      }
    }
    // Also check secondary text
    const sec = getSecondary(opt);
    if (sec && String(sec).toLowerCase().includes(q)) return true;

    return false;
  });
});

function toggleDropdown() {
  if (props.disabled) return;
  if (isOpen.value) {
    closeDropdown();
  } else {
    openDropdown();
  }
}

function openDropdown() {
  isOpen.value = true;
  searchQuery.value = "";
  highlightedIndex.value = 0;
  nextTick(() => {
    searchInputRef.value?.focus();
  });
}

function closeDropdown() {
  isOpen.value = false;
  searchQuery.value = "";
}

function selectOption(opt) {
  const val = getValue(opt);
  emit("update:modelValue", val);
  emit("change", opt);
  closeDropdown();
}

function clearSelection() {
  emit("update:modelValue", null);
  emit("change", null);
}

function selectCustom(text) {
  emit("selectCustom", text);
  closeDropdown();
}

function highlightNext() {
  if (!filteredOptions.value.length) return;
  highlightedIndex.value = (highlightedIndex.value + 1) % filteredOptions.value.length;
}

function highlightPrev() {
  if (!filteredOptions.value.length) return;
  highlightedIndex.value = (highlightedIndex.value - 1 + filteredOptions.value.length) % filteredOptions.value.length;
}

function selectHighlighted() {
  const item = filteredOptions.value[highlightedIndex.value];
  if (item) {
    selectOption(item);
  } else if (props.allowCustom && searchQuery.value.trim()) {
    selectCustom(searchQuery.value.trim());
  }
}

function onDocumentClick(e) {
  if (rootRef.value && !rootRef.value.contains(e.target)) {
    closeDropdown();
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", onDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentClick);
});
</script>
