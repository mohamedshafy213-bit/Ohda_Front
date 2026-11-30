<template>
  <OhdaModal
    :visible="visible"
    @close="closeModal"
    title="استيراد أرشيف الفواتير السابقة (Excel / CSV)"
    description="رفع ملفات الفواتير السابقة لإنشاء أوامر الشغل، العملاء، والسيارات آلياً مع احتساب ضريبة 14% للشركات"
    :icon="FileSpreadsheet"
    max-width="max-w-4xl"
  >
    <div class="space-y-4 text-xs">
      <!-- 1. Upload & Options Section -->
      <div v-if="!importResult" class="space-y-3">
        <!-- Drag & Drop Zone -->
        <div
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
          :class="isDragging ? 'border-brand-accent bg-brand-accent/10' : 'border-brand-gray/25 bg-brand-light/30 dark:bg-white/5'"
          class="border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer"
          @click="$refs.fileInput.click()"
        >
          <input
            ref="fileInput"
            type="file"
            multiple
            accept=".xlsx,.xls,.csv"
            class="hidden"
            @change="onFilesSelected"
          />
          <div class="flex flex-col items-center justify-center gap-2">
            <div class="w-12 h-12 rounded-2xl bg-brand-accent/20 flex items-center justify-center text-brand-accent">
              <UploadCloud class="w-6 h-6" />
            </div>
            <p class="font-bold text-sm text-brand-dark dark:text-white">
              اضغط لاختيار ملفات الفواتير، أو اسحب الملفات وأفلتها هنا
            </p>
            <p class="text-brand-gray text-[11px]">
              يدعم ملفات Excel الحديثة (.xlsx)، ملفات Excel القديمة (.xls)، وملفات (.csv) — يمكنك تحديد عدة ملفات معاً
            </p>
          </div>
        </div>

        <!-- Selected Files List -->
        <div v-if="selectedFiles.length > 0" class="space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-brand-gray">
            <span>الملفات المحددة ({{ selectedFiles.length }})</span>
            <button
              type="button"
              @click="clearFiles"
              class="text-red-500 hover:underline cursor-pointer"
            >
              مسح الكل
            </button>
          </div>

          <div class="max-h-40 overflow-y-auto divide-y divide-brand-gray/10 border border-brand-gray/15 rounded-xl bg-white dark:bg-brand-dark p-1">
            <div
              v-for="(f, idx) in selectedFiles"
              :key="idx"
              class="flex items-center justify-between p-2 text-xs"
            >
              <div class="flex items-center gap-2 truncate">
                <FileSpreadsheet class="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span class="font-medium truncate text-brand-dark dark:text-white">{{ f.name }}</span>
                <span class="text-[10px] text-brand-gray font-mono">({{ formatFileSize(f.size) }})</span>
              </div>
              <button
                type="button"
                @click.stop="removeFile(idx)"
                class="p-1 text-red-500 hover:bg-red-500/10 rounded cursor-pointer"
                title="إزالة"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Duplicate Strategy Option -->
        <div class="p-3 bg-brand-light/50 dark:bg-white/5 rounded-xl border border-brand-gray/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span class="font-bold block text-brand-dark dark:text-white">التعامل مع الفواتير المكررة</span>
            <span class="text-[11px] text-brand-gray">إذا وجد النظام أمر شغل بنفس رقم الفاتورة مسبقاً</span>
          </div>
          <select
            v-model="duplicateStrategy"
            class="px-3 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent"
          >
            <option value="skip">تخطي الفواتير المكررة (عدم التعديل - موصى به)</option>
            <option value="update">تحديث وتعديل الفاتورة الموجودة</option>
          </select>
        </div>

        <!-- In-flight Progress Bar & Live Counters -->
        <div v-if="uploading" class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-accent/30 space-y-3">
          <div class="flex items-center justify-between text-xs font-bold">
            <span class="text-brand-dark dark:text-white flex items-center gap-2">
              <span class="inline-block animate-spin w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full shrink-0"></span>
              <span class="truncate">{{ progressStatusText }}</span>
            </span>
            <span class="font-mono text-brand-accent text-sm shrink-0">{{ uploadProgress }}%</span>
          </div>

          <!-- Progress Bar -->
          <div class="w-full h-3 bg-brand-gray/20 rounded-full overflow-hidden">
            <div
              class="h-full bg-brand-accent transition-all duration-300 rounded-full"
              :style="{ width: `${uploadProgress}%` }"
            ></div>
          </div>

          <!-- Live metrics ticker -->
          <div class="grid grid-cols-4 gap-2 text-center pt-1 text-[11px]">
            <div class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <span class="block text-[9px] text-brand-gray">فواتير مستوردة</span>
              <strong class="font-mono">{{ liveCounters.imported }}</strong>
            </div>
            <div class="p-1.5 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
              <span class="block text-[9px] text-brand-gray">عملاء جدد</span>
              <strong class="font-mono">{{ liveCounters.clients }}</strong>
            </div>
            <div class="p-1.5 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300">
              <span class="block text-[9px] text-brand-gray">سيارات جديدة</span>
              <strong class="font-mono">{{ liveCounters.vehicles }}</strong>
            </div>
            <div class="p-1.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <span class="block text-[9px] text-brand-gray">مكرر متخطي</span>
              <strong class="font-mono">{{ liveCounters.skipped }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Import Results View -->
      <div v-else class="space-y-4">
        <!-- Success Banner & Metrics -->
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
          <div class="flex items-center gap-2 mb-2 font-bold text-sm">
            <CheckCircle2 class="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{{ importResult.message || 'تمت عملية الاستيراد بنجاح' }}</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">فواتير تم استيرادها</span>
              <strong class="font-mono text-base text-emerald-700 dark:text-emerald-400">
                {{ importResult.data?.invoicesImported ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">عملاء جدد</span>
              <strong class="font-mono text-base text-blue-600 dark:text-blue-400">
                {{ importResult.data?.clientsCreated ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">سيارات جديدة</span>
              <strong class="font-mono text-base text-purple-600 dark:text-purple-400">
                {{ importResult.data?.vehiclesCreated ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">فواتير مكررة تم تخطيها</span>
              <strong class="font-mono text-base text-amber-600 dark:text-amber-400">
                {{ importResult.data?.duplicatesSkipped ?? 0 }}
              </strong>
            </div>
          </div>
        </div>

        <!-- Details Table -->
        <div class="border border-brand-gray/15 rounded-xl overflow-hidden">
          <div class="p-2.5 bg-brand-light/60 dark:bg-white/5 font-bold flex items-center justify-between border-b border-brand-gray/15">
            <span>تفاصيل الفواتير المعالجة ({{ (importResult.data?.details || []).length }})</span>
          </div>
          <div class="max-h-64 overflow-y-auto">
            <table class="w-full text-right text-xs">
              <thead class="bg-brand-light/30 dark:bg-white/5 text-brand-gray sticky top-0">
                <tr>
                  <th class="p-2">رقم الفاتورة</th>
                  <th class="p-2">العميل</th>
                  <th class="p-2">السيارة</th>
                  <th class="p-2">الصافي</th>
                  <th class="p-2">الضريبة</th>
                  <th class="p-2">الحالة</th>
                  <th class="p-2">الملاحظة</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-gray/10">
                <tr
                  v-for="(item, idx) in importResult.data?.details || []"
                  :key="idx"
                  class="hover:bg-brand-light/20 dark:hover:bg-white/5"
                >
                  <td class="p-2 font-mono font-bold text-brand-dark dark:text-white">{{ item.invoiceNumber || '—' }}</td>
                  <td class="p-2 truncate max-w-[140px]" :title="item.clientName">{{ item.clientName || '—' }}</td>
                  <td class="p-2 font-mono">{{ item.carPlate || '—' }}</td>
                  <td class="p-2 font-mono font-bold text-emerald-600">{{ (item.totalAmount || 0).toLocaleString() }} ج.م</td>
                  <td class="p-2">
                    <span v-if="item.isCompany || item.taxAmount > 0" class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-600">
                      14% ({{ (item.taxAmount || 0).toLocaleString() }} ج.م)
                    </span>
                    <span v-else class="text-brand-gray text-[10px]">—</span>
                  </td>
                  <td class="p-2">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      :class="{
                        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300': item.status === 'success',
                        'bg-amber-500/15 text-amber-700 dark:text-amber-300': item.status === 'skipped',
                        'bg-red-500/15 text-red-600': item.status === 'error'
                      }"
                    >
                      {{ item.status === 'success' ? 'تم الاستيراد' : item.status === 'skipped' ? 'مكرر' : 'خطأ' }}
                    </span>
                  </td>
                  <td class="p-2 text-brand-gray text-[11px] truncate max-w-[180px]" :title="item.message">
                    {{ item.message }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <template #footer="{ close }">
      <div class="flex items-center justify-between w-full">
        <button
          v-if="importResult"
          type="button"
          @click="resetForNewUpload"
          class="px-3 py-1.5 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition"
        >
          رفع ملفات أخرى
        </button>
        <span v-else></span>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition"
          >
            {{ importResult ? 'إغلاق ومتابعة' : 'إلغاء' }}
          </button>

          <button
            v-if="!importResult"
            type="button"
            :disabled="selectedFiles.length === 0 || uploading"
            @click="startBatchImport"
            class="px-5 py-2 rounded-xl bg-brand-accent text-brand-dark font-bold cursor-pointer hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs"
          >
            <UploadCloud class="w-4 h-4" />
            <span>بدء استيراد الفواتير ({{ selectedFiles.length }})</span>
          </button>
        </div>
      </div>
    </template>
  </OhdaModal>
</template>

<script setup>
import { ref } from "vue";
import apiClient from "@/utilities/apiClient";
import { useToastStore } from "@/stores/toastStore";
import OhdaModal from "./OhdaModal.vue";
import { FileSpreadsheet, UploadCloud, CheckCircle2, X } from "lucide-vue-next";

const props = defineProps({
  visible: Boolean
});

const emit = defineEmits(["update:visible", "close", "imported"]);

const toastStore = useToastStore();
const fileInput = ref(null);
const isDragging = ref(false);
const selectedFiles = ref([]);
const duplicateStrategy = ref("skip");
const uploading = ref(false);
const uploadProgress = ref(0);
const progressStatusText = ref("");
const liveCounters = ref({
  imported: 0,
  clients: 0,
  vehicles: 0,
  skipped: 0
});
const importResult = ref(null);

function closeModal() {
  if (importResult.value) {
    emit("imported");
  }
  emit("update:visible", false);
  emit("close");
}

function onFilesSelected(e) {
  const files = Array.from(e.target.files || []);
  addFiles(files);
  if (fileInput.value) fileInput.value.value = "";
}

function onDrop(e) {
  isDragging.value = false;
  const files = Array.from(e.dataTransfer.files || []);
  addFiles(files);
}

function addFiles(files) {
  for (const f of files) {
    const nameLower = f.name.toLowerCase();
    const isAllowed = nameLower.endsWith(".xlsx") || nameLower.endsWith(".xls") || nameLower.endsWith(".csv") ||
                      nameLower.includes(".xlsx") || nameLower.includes(".xls") || nameLower.includes(".csv") ||
                      nameLower.startsWith("xlsx") || nameLower.startsWith("xls") || nameLower.startsWith("csv") ||
                      (f.type && (f.type.includes("sheet") || f.type.includes("excel") || f.type.includes("csv")));
    if (isAllowed) {
      if (!selectedFiles.value.some(existing => existing.name === f.name && existing.size === f.size)) {
        selectedFiles.value.push(f);
      }
    }
  }
}

function removeFile(index) {
  selectedFiles.value.splice(index, 1);
}

function clearFiles() {
  selectedFiles.value = [];
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function startBatchImport() {
  if (selectedFiles.value.length === 0) return;

  uploading.value = true;
  importResult.value = null;
  uploadProgress.value = 0;
  liveCounters.value = { imported: 0, clients: 0, vehicles: 0, skipped: 0 };

  const allDetails = [];
  const CHUNK_SIZE = 40; // Process in chunks of 40 files to avoid connection resets and timeouts
  const total = selectedFiles.value.length;
  const totalChunks = Math.ceil(total / CHUNK_SIZE);

  try {
    for (let c = 0; c < totalChunks; c++) {
      const startIdx = c * CHUNK_SIZE;
      const endIdx = Math.min(startIdx + CHUNK_SIZE, total);
      const chunkFiles = selectedFiles.value.slice(startIdx, endIdx);

      progressStatusText.value = `جاري استيراد الحزمة ${c + 1} من ${totalChunks} (الملفات من ${startIdx + 1} إلى ${endIdx} من ${total} ملف)...`;
      uploadProgress.value = Math.round((startIdx / total) * 100);

      const formData = new FormData();
      for (const file of chunkFiles) {
        formData.append("files", file);
      }

      try {
        const res = await apiClient.post(
          `/api/UniversalImport/invoices/batch-upload?duplicateStrategy=${duplicateStrategy.value}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            },
            timeout: 180000 // 3 minutes timeout per chunk
          }
        );

        const jr = res.data?.jsonResult || res.data?.JsonResult || res.data?.singleObject || (res.data?.data && (res.data.data.jsonResult || res.data.data.JsonResult));
        if (jr) {
          liveCounters.value.imported += (jr.invoicesImported || 0);
          liveCounters.value.clients += (jr.clientsCreated || 0);
          liveCounters.value.vehicles += (jr.vehiclesCreated || 0);
          liveCounters.value.skipped += (jr.duplicatesSkipped || 0);
          if (Array.isArray(jr.details)) {
            allDetails.push(...jr.details);
          }
        } else if (res.data?.returnMessage || res.data?.ReturnMessage) {
          for (const f of chunkFiles) {
            allDetails.push({
              fileName: f.name,
              invoiceNumber: "—",
              clientName: "—",
              carPlate: "—",
              totalAmount: 0,
              taxAmount: 0,
              status: "error",
              message: res.data?.returnMessage || res.data?.ReturnMessage
            });
          }
        }
      } catch (chunkErr) {
        const errDetail = chunkErr.response?.data?.returnMessage || chunkErr.message || "فشل الاتصال بالحزمة";
        for (const f of chunkFiles) {
          allDetails.push({
            fileName: f.name,
            invoiceNumber: "—",
            clientName: "—",
            carPlate: "—",
            totalAmount: 0,
            taxAmount: 0,
            status: "error",
            message: errDetail
          });
        }
      }

      uploadProgress.value = Math.round((endIdx / total) * 100);
    }

    importResult.value = {
      message: `اكتمل استيراد الفواتير: تم استيراد ${liveCounters.value.imported} فاتورة، وإضافة ${liveCounters.value.clients} عميل، و ${liveCounters.value.vehicles} سيارة، وتخطي ${liveCounters.value.skipped} فاتورة مكررة.`,
      data: {
        invoicesImported: liveCounters.value.imported,
        clientsCreated: liveCounters.value.clients,
        vehiclesCreated: liveCounters.value.vehicles,
        duplicatesSkipped: liveCounters.value.skipped,
        details: allDetails
      }
    };

    toastStore.addSuccessToast("تم الانتهاء من استيراد الفواتير");
    emit("imported");
  } catch (err) {
    toastStore.addErrorToast("حدث خطأ غير متوقع أثناء معالجة الفواتير");
  } finally {
    uploading.value = false;
  }
}

function resetForNewUpload() {
  selectedFiles.value = [];
  importResult.value = null;
}
</script>
