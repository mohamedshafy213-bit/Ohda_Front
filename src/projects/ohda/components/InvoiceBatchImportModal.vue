<template>
  <OhdaModal
    :visible="visible"
    @close="closeModal"
    title="استيراد أرشيف الفواتير وتاريخ السيارات (Excel / CSV)"
    description="استيراد كشوف حركة النقدية اليومية وبيانات الأسعار السابقة لإنشاء تاريخ السيارات والعملاء كأرشيف تاريخي مستقل"
    :icon="FileSpreadsheet"
    max-width="max-w-6xl"
  >
    <div class="space-y-4 text-xs font-sans">
      <!-- ========================================================================= -->
      <!-- STEP 1: Upload & Options -->
      <!-- ========================================================================= -->
      <div v-if="currentStep === 'upload'" class="space-y-4">
        <!-- Download Manual Template Banner -->
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 gap-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Download class="w-5 h-5" />
            </div>
            <div>
              <strong class="text-emerald-900 dark:text-emerald-200 block text-xs">قالب إدخال الأرشيف اليدوي (.xlsx)</strong>
              <span class="text-emerald-700/80 dark:text-emerald-300/80 text-[11px]">
                يمكنك تحميل القالب الجاهز لإدخال الفواتير وسجل الكيلومترات القديمة يدوياً دفعة واحدة
              </span>
            </div>
          </div>
          <button
            type="button"
            @click="downloadManualTemplate"
            class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 text-xs cursor-pointer shadow-xs transition shrink-0"
          >
            <Download class="w-3.5 h-3.5" />
            <span>تحميل القالب</span>
          </button>
        </div>

        <!-- Client Type Selector (Normal / Individual vs Company) -->
        <div class="p-3.5 bg-brand-light/50 dark:bg-white/5 rounded-2xl border border-brand-gray/20 space-y-2">
          <label class="block text-xs font-bold text-brand-dark dark:text-white">
            نوع العملاء في هذه الحزمة قبل الرفع:
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <!-- Option 1: Normal Individual -->
            <button
              type="button"
              @click="clientType = 'normal'"
              class="p-3 rounded-xl border-2 text-right transition cursor-pointer flex items-center gap-3"
              :class="clientType === 'normal'
                ? 'border-emerald-600 bg-emerald-500/10 shadow-xs dark:border-emerald-400'
                : 'border-brand-gray/20 bg-white dark:bg-brand-dark hover:border-brand-gray/40'"
            >
              <div
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="clientType === 'normal' ? 'bg-emerald-600 text-white' : 'bg-brand-gray/20 text-brand-gray'"
              >
                <User class="w-5 h-5" />
              </div>
              <div class="truncate">
                <strong class="block text-xs text-brand-dark dark:text-white">عملاء أفراد / عادي (Individual)</strong>
                <span class="text-[10px] text-brand-gray">فواتير أفراد عادية بدون احتساب ضريبة قيمة مضافة</span>
              </div>
            </button>

            <!-- Option 2: Company -->
            <button
              type="button"
              @click="clientType = 'company'"
              class="p-3 rounded-xl border-2 text-right transition cursor-pointer flex items-center gap-3"
              :class="clientType === 'company'
                ? 'border-indigo-600 bg-indigo-500/10 shadow-xs dark:border-indigo-400'
                : 'border-brand-gray/20 bg-white dark:bg-brand-dark hover:border-brand-gray/40'"
            >
              <div
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                :class="clientType === 'company' ? 'bg-indigo-600 text-white' : 'bg-brand-gray/20 text-brand-gray'"
              >
                <Building2 class="w-5 h-5" />
              </div>
              <div class="truncate">
                <strong class="block text-xs text-brand-dark dark:text-white">عملاء شركات ومؤسسات (Company)</strong>
                <span class="text-[10px] text-brand-gray">فواتير شركات مع تمييز صفة الشركة واحتساب ضريبة 14%</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Drag & Drop Zone -->
        <div
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
          :class="isDragging ? 'border-brand-accent bg-brand-accent/10' : 'border-brand-gray/25 bg-brand-light/30 dark:bg-white/5'"
          class="border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer"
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
          <div class="flex flex-col items-center justify-center gap-2.5">
            <div class="w-12 h-12 rounded-2xl bg-brand-accent/20 flex items-center justify-center text-brand-accent">
              <UploadCloud class="w-6 h-6" />
            </div>
            <p class="font-bold text-sm text-brand-dark dark:text-white">
              اضغط لاختيار ملفات اليومية السابقة، أو اسحب الملفات وأفلتها هنا
            </p>
            <p class="text-brand-gray text-[11px] max-w-lg">
              يدعم ملفات اليومية (مثل <code class="font-mono bg-black/5 dark:bg-white/10 px-1 rounded">2-3-2020.xlsx</code>)، ملفات Excel القديمة (.xls)، وبيانات الأسعار (.xlsx / .xls). يمكنك تحديد مئات الملفات معاً.
            </p>
          </div>
        </div>

        <!-- Selected Files List -->
        <div v-if="selectedFiles.length > 0" class="space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-brand-gray">
            <span>الملفات المختارة للتحليل ({{ selectedFiles.length }})</span>
            <button
              type="button"
              @click="clearFiles"
              class="text-red-500 hover:underline cursor-pointer"
            >
              مسح الكل
            </button>
          </div>

          <div class="max-h-36 overflow-y-auto divide-y divide-brand-gray/10 border border-brand-gray/15 rounded-xl bg-white dark:bg-brand-dark p-1">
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

        <!-- Options Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-brand-light/40 dark:bg-white/5 rounded-2xl border border-brand-gray/15">
          <!-- Duplicate Strategy Option -->
          <div class="flex flex-col gap-1.5">
            <label class="font-bold text-brand-dark dark:text-white text-xs">التعامل مع الفواتير المكررة</label>
            <select
              v-model="duplicateStrategy"
              class="px-3 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            >
              <option value="skip">تخطي الفواتير المكررة تلقائياً (موصى به لمنع التكرار)</option>
            </select>
          </div>

          <!-- Cash Sales Option -->
          <div class="flex items-center gap-3 pt-2 sm:pt-4">
            <input
              id="chkCashSales"
              type="checkbox"
              v-model="importCashSales"
              class="w-4 h-4 rounded text-brand-accent focus:ring-brand-accent cursor-pointer"
            />
            <label for="chkCashSales" class="cursor-pointer select-none">
              <strong class="block text-brand-dark dark:text-white text-xs">استيراد بنود المبيعات النقدية</strong>
              <span class="text-[10px] text-brand-gray">استيراد بنود "مبيعات نقديه فاتوره / ..." كأرشيف تاريخي (بدون عميل وسيارة)</span>
            </label>
          </div>
        </div>

        <!-- In-flight Progress Bar -->
        <div v-if="stagingInProgress" class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-accent/30 space-y-3">
          <div class="flex items-center justify-between text-xs font-bold">
            <span class="text-brand-dark dark:text-white flex items-center gap-2">
              <span class="inline-block animate-spin w-4 h-4 border-2 border-brand-accent border-t-transparent rounded-full shrink-0"></span>
              <span class="truncate">{{ stagingStatusText }}</span>
            </span>
            <span class="font-mono text-brand-accent text-sm shrink-0">{{ stagingProgress }}%</span>
          </div>
          <div class="w-full h-2.5 bg-brand-gray/20 rounded-full overflow-hidden">
            <div
              class="h-full bg-brand-accent transition-all duration-300 rounded-full"
              :style="{ width: `${stagingProgress}%` }"
            ></div>
          </div>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- STEP 2: Staging & 4 Review Tabs -->
      <!-- ========================================================================= -->
      <div v-else-if="currentStep === 'review'" class="space-y-3">
        <!-- Review Tabs Navigation -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gray/15 pb-2">
          <div class="flex items-center gap-1.5 bg-brand-light/50 dark:bg-white/5 p-1 rounded-xl">
            <!-- Tab 1: Ready -->
            <button
              type="button"
              @click="activeTab = 'ready'"
              class="px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition cursor-pointer text-xs"
              :class="activeTab === 'ready' ? 'bg-emerald-600 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>جاهزة للاستيراد</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20 text-white">
                {{ stagingData.ready.length }}
              </span>
            </button>

            <!-- Tab 2: Needs Review -->
            <button
              type="button"
              @click="activeTab = 'needsReview'"
              class="px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition cursor-pointer text-xs"
              :class="activeTab === 'needsReview' ? 'bg-amber-500 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
            >
              <AlertTriangle class="w-3.5 h-3.5" />
              <span>تحتاج مراجعة</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20 text-white">
                {{ stagingData.needsReview.length }}
              </span>
            </button>

            <!-- Tab 3: Duplicates -->
            <button
              type="button"
              @click="activeTab = 'duplicates'"
              class="px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition cursor-pointer text-xs"
              :class="activeTab === 'duplicates' ? 'bg-rose-500 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
            >
              <Copy class="w-3.5 h-3.5" />
              <span>فواتير مكررة</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20 text-white">
                {{ stagingData.duplicates.length }}
              </span>
            </button>

            <!-- Tab 4: Ignored -->
            <button
              type="button"
              @click="activeTab = 'ignored'"
              class="px-3 py-1.5 rounded-lg font-bold flex items-center gap-2 transition cursor-pointer text-xs"
              :class="activeTab === 'ignored' ? 'bg-slate-600 text-white shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
            >
              <EyeOff class="w-3.5 h-3.5" />
              <span>بنود متجاهلة (مصروفات/سلف)</span>
              <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-white/20 text-white">
                {{ stagingData.ignored.length }}
              </span>
            </button>
          </div>

          <!-- Quick Search Filter -->
          <div class="relative w-full sm:w-56">
            <input
              type="text"
              v-model="reviewSearch"
              placeholder="بحث في الجدول (عميل، لوحة، فاتورة)..."
              class="w-full pl-3 pr-8 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            />
            <Search class="w-3.5 h-3.5 text-brand-gray absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        </div>

        <!-- Bulk Actions Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-2 p-2 bg-brand-light/30 dark:bg-white/5 rounded-xl border border-brand-gray/15">
          <div class="flex items-center gap-2">
            <input
              type="checkbox"
              :checked="isAllCurrentTabSelected"
              @change="toggleSelectAllCurrentTab"
              class="w-3.5 h-3.5 rounded text-brand-accent cursor-pointer"
            />
            <span class="text-[11px] text-brand-gray">
              المحدد: <strong class="text-brand-dark dark:text-white">{{ selectedItemIds.size }}</strong> عنصر
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              v-if="activeTab !== 'ready'"
              :disabled="selectedItemIds.size === 0"
              @click="bulkMoveTo('ready')"
              class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
            >
              <CheckCircle2 class="w-3 h-3" />
              <span>نقل المحدد إلى جاهز</span>
            </button>

            <button
              type="button"
              v-if="activeTab !== 'ignored'"
              :disabled="selectedItemIds.size === 0"
              @click="bulkMoveTo('ignored')"
              class="px-2.5 py-1 rounded-lg bg-slate-600 hover:bg-slate-700 text-white font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
            >
              <EyeOff class="w-3 h-3" />
              <span>تجاهل المحدد</span>
            </button>

            <button
              type="button"
              :disabled="selectedItemIds.size === 0"
              @click="bulkSetCompany(true)"
              class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition shadow-xs"
              title="تعيين صفة الشركة واحتساب ضريبة 14%"
            >
              <Building2 class="w-3 h-3" />
              <span>المحدد شركات (14%)</span>
            </button>

            <button
              type="button"
              :disabled="selectedItemIds.size === 0"
              @click="bulkSetCompany(false)"
              class="px-2.5 py-1 rounded-lg bg-brand-light dark:bg-white/10 hover:bg-brand-gray/20 text-brand-dark dark:text-white font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition border border-brand-gray/25"
              title="تعيين كأفراد عاديين"
            >
              <User class="w-3 h-3" />
              <span>المحدد أفراد</span>
            </button>

            <button
              type="button"
              :disabled="selectedItemIds.size === 0"
              @click="bulkMarkCashSale"
              class="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer transition"
            >
              <span>تحويل المحدد لمبيعات نقدية</span>
            </button>
          </div>
        </div>

        <!-- Interactive Staging Table -->
        <div class="border border-brand-gray/15 rounded-xl overflow-hidden bg-white dark:bg-brand-dark">
          <div class="max-h-[380px] overflow-y-auto">
            <table class="w-full text-right text-xs">
              <thead class="bg-brand-light/50 dark:bg-white/5 text-brand-gray sticky top-0 z-10 font-bold border-b border-brand-gray/15">
                <tr>
                  <th class="p-2 w-8 text-center">#</th>
                  <th class="p-2">رقم الفاتورة</th>
                  <th class="p-2">التاريخ</th>
                  <th class="p-2">العميل</th>
                  <th class="p-2 text-center">نوع العميل</th>
                  <th class="p-2">رقم اللوحة</th>
                  <th class="p-2">موديل السيارة</th>
                  <th class="p-2">العداد (كم)</th>
                  <th class="p-2">الصافي</th>
                  <th class="p-2">الضريبة (14%)</th>
                  <th class="p-2">ملاحظة التحليل / السبب</th>
                  <th class="p-2 text-center">إجراء سريع</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-gray/10">
                <tr
                  v-for="(item, idx) in currentTabFilteredItems"
                  :key="item.id || idx"
                  class="hover:bg-brand-light/30 dark:hover:bg-white/5 transition"
                  :class="{ 'bg-brand-accent/5': selectedItemIds.has(item.id) }"
                >
                  <!-- Selection -->
                  <td class="p-2 text-center">
                    <input
                      type="checkbox"
                      :checked="selectedItemIds.has(item.id)"
                      @change="toggleSelectItem(item.id)"
                      class="w-3.5 h-3.5 rounded text-brand-accent cursor-pointer"
                    />
                  </td>

                  <!-- Invoice Number -->
                  <td class="p-2">
                    <input
                      type="text"
                      v-model="item.invoiceNumber"
                      class="w-24 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent font-mono font-bold text-xs focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Date -->
                  <td class="p-2">
                    <input
                      type="date"
                      :value="formatInputDate(item.date)"
                      @input="item.date = $event.target.value"
                      class="w-28 px-1 py-1 rounded border border-brand-gray/25 bg-transparent text-[11px] font-mono focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Client Name -->
                  <td class="p-2">
                    <div class="space-y-1">
                      <input
                        type="text"
                        v-model="item.clientName"
                        placeholder="اسم العميل"
                        class="w-36 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent text-xs focus:border-brand-accent focus:outline-none"
                      />
                      <span v-if="item.suggestedClientMatch" class="block text-[9px] text-emerald-600 truncate max-w-[140px]" title="تطابق مع عميل مسجل">
                        عميل مسجل: {{ item.suggestedClientMatch }}
                      </span>
                    </div>
                  </td>

                  <!-- Client Type Badge / Toggle -->
                  <td class="p-2 text-center">
                    <button
                      type="button"
                      @click="toggleItemCompany(item)"
                      class="px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer transition flex items-center justify-center gap-1 mx-auto"
                      :class="item.isCompany 
                        ? 'bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30' 
                        : 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'"
                      title="اضغط للتبديل بين شركة وفردي"
                    >
                      <Building2 v-if="item.isCompany" class="w-3 h-3" />
                      <User v-else class="w-3 h-3" />
                      <span>{{ item.isCompany ? 'شركة' : 'فردي' }}</span>
                    </button>
                  </td>

                  <!-- Car Plate -->
                  <td class="p-2">
                    <div class="space-y-1">
                      <input
                        type="text"
                        v-model="item.carPlate"
                        placeholder="اللوحة"
                        class="w-24 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent font-mono text-xs focus:border-brand-accent focus:outline-none"
                      />
                      <span v-if="item.existingVehicleId" class="block text-[9px] text-blue-600">
                        سيارة مسجلة بالنظام
                      </span>
                    </div>
                  </td>

                  <!-- Car Model -->
                  <td class="p-2">
                    <input
                      type="text"
                      v-model="item.carModel"
                      placeholder="الموديل"
                      class="w-28 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent text-xs focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Odometer / km -->
                  <td class="p-2">
                    <MileageInput
                      v-model="item.odometer"
                      placeholder="كم"
                      class="w-20 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent font-mono text-xs focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Amount (Net) -->
                  <td class="p-2">
                    <input
                      type="number"
                      step="any"
                      v-model.number="item.amount"
                      class="w-20 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent font-mono font-bold text-emerald-600 text-xs focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Tax (14%) -->
                  <td class="p-2">
                    <input
                      type="number"
                      step="any"
                      v-model.number="item.taxAmount"
                      placeholder="0"
                      class="w-16 px-1.5 py-1 rounded border border-brand-gray/25 bg-transparent font-mono text-[11px] text-indigo-600 focus:border-brand-accent focus:outline-none"
                    />
                  </td>

                  <!-- Review Reason / Source -->
                  <td class="p-2 max-w-[200px]">
                    <div class="space-y-0.5">
                      <span
                        v-if="item.reviewReason || item.duplicateReason"
                        class="block text-[10px] text-amber-700 dark:text-amber-300 font-medium truncate"
                        :title="item.reviewReason || item.duplicateReason"
                      >
                        {{ item.reviewReason || item.duplicateReason }}
                      </span>
                      <span class="block text-[9px] text-brand-gray truncate font-mono" :title="item.rawLine">
                        الأصل: {{ item.rawLine || item.fileName }}
                      </span>
                    </div>
                  </td>

                  <!-- Row Quick Actions -->
                  <td class="p-2 text-center">
                    <div class="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        v-if="activeTab !== 'ready'"
                        @click="moveSingleItem(item, 'ready')"
                        class="p-1 rounded text-emerald-600 hover:bg-emerald-500/10 cursor-pointer"
                        title="نقل إلى جاهز"
                      >
                        <CheckCircle2 class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        v-if="activeTab !== 'ignored'"
                        @click="moveSingleItem(item, 'ignored')"
                        class="p-1 rounded text-slate-500 hover:bg-slate-500/10 cursor-pointer"
                        title="تجاهل"
                      >
                        <EyeOff class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="currentTabFilteredItems.length === 0">
                  <td colspan="10" class="p-8 text-center text-brand-gray">
                    لا توجد عناصر في هذا التبويب تطابق شروط العرض
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Summary Bar before Commit -->
        <div class="p-3 bg-brand-light/50 dark:bg-white/5 rounded-xl border border-brand-gray/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <span class="font-bold text-brand-dark dark:text-white">إجمالي الجاهز للاستيراد: </span>
            <strong class="font-mono text-emerald-600 text-sm">{{ totalReadyToCommit }} فاتورة</strong>
            <span class="text-brand-gray text-[11px] mr-2">بإجمالي مبالغ: {{ totalReadyAmount.toLocaleString() }} ج.م</span>
          </div>
          <span class="text-[10px] text-brand-gray">
            * السجلات المستوردة ستحمل علامة <span class="text-purple-600 font-bold">أرشيف تاريخي</span> ولن تؤثر على تقفيل الأشهر أو حسابات الصندوق.
          </span>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- STEP 3: Final Commit Results -->
      <!-- ========================================================================= -->
      <div v-else-if="currentStep === 'results'" class="space-y-4">
        <!-- Success Banner & Metrics -->
        <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
          <div class="flex items-center gap-2 mb-2 font-bold text-sm">
            <CheckCircle2 class="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{{ finalResult.message || 'اكتملت عملية استيراد الأرشيف التاريخي بنجاح' }}</span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">فواتير تاريخية</span>
              <strong class="font-mono text-base text-emerald-700 dark:text-emerald-400">
                {{ finalResult.data?.jobCardsCreated ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">عملاء جدد</span>
              <strong class="font-mono text-base text-blue-600 dark:text-blue-400">
                {{ finalResult.data?.clientsCreated ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">سيارات مضافة</span>
              <strong class="font-mono text-base text-purple-600 dark:text-purple-400">
                {{ finalResult.data?.vehiclesCreated ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">مكرر تم تخطيه</span>
              <strong class="font-mono text-base text-amber-600 dark:text-amber-400">
                {{ finalResult.data?.duplicatesSkipped ?? 0 }}
              </strong>
            </div>
            <div class="p-2.5 rounded-xl bg-white/70 dark:bg-black/30 text-center">
              <span class="text-[10px] text-brand-gray block">فشل أثناء الحفظ</span>
              <strong class="font-mono text-base" :class="(finalResult.data?.failedCount ?? 0) > 0 ? 'text-red-600' : 'text-slate-500'">
                {{ finalResult.data?.failedCount ?? 0 }}
              </strong>
            </div>
          </div>
        </div>

        <!-- Download CSV Report Button -->
        <div class="flex items-center justify-between">
          <span class="font-bold text-brand-dark dark:text-white">تفاصيل العمليات المعالجة</span>
          <button
            type="button"
            @click="downloadProcessingReportCsv"
            class="px-3 py-1.5 rounded-xl border border-brand-gray/25 hover:bg-brand-light dark:hover:bg-white/5 font-bold flex items-center gap-1.5 text-xs cursor-pointer transition"
          >
            <Download class="w-3.5 h-3.5" />
            <span>تحميل تقرير المعالجة (.csv)</span>
          </button>
        </div>

        <!-- Details Table -->
        <div class="border border-brand-gray/15 rounded-xl overflow-hidden">
          <div class="max-h-60 overflow-y-auto">
            <table class="w-full text-right text-xs">
              <thead class="bg-brand-light/30 dark:bg-white/5 text-brand-gray sticky top-0">
                <tr>
                  <th class="p-2">الملف</th>
                  <th class="p-2">رقم الفاتورة</th>
                  <th class="p-2">العميل</th>
                  <th class="p-2">السيارة</th>
                  <th class="p-2">المبلغ</th>
                  <th class="p-2">الحالة</th>
                  <th class="p-2">النتيجة</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-brand-gray/10">
                <tr
                  v-for="(item, idx) in finalResult.data?.details || []"
                  :key="idx"
                  class="hover:bg-brand-light/20 dark:hover:bg-white/5"
                >
                  <td class="p-2 truncate max-w-[120px]" :title="item.fileName">{{ item.fileName }}</td>
                  <td class="p-2 font-mono font-bold">{{ item.invoiceNumber || '—' }}</td>
                  <td class="p-2 truncate max-w-[140px]">{{ item.clientName || '—' }}</td>
                  <td class="p-2 font-mono">{{ item.carPlate || '—' }}</td>
                  <td class="p-2 font-mono font-bold text-emerald-600">{{ (item.totalAmount || 0).toLocaleString() }} ج.م</td>
                  <td class="p-2">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      :class="{
                        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300': item.status === 'success',
                        'bg-amber-500/15 text-amber-700 dark:text-amber-300': item.status === 'skipped',
                        'bg-red-500/15 text-red-600': item.status === 'error'
                      }"
                    >
                      {{ item.status === 'success' ? 'تم الحفظ' : item.status === 'skipped' ? 'مكرر' : 'خطأ' }}
                    </span>
                  </td>
                  <td class="p-2 text-brand-gray text-[11px] truncate max-w-[200px]" :title="item.message">
                    {{ item.message }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- MODAL FOOTER -->
    <!-- ========================================================================= -->
    <template #footer="{ close }">
      <div class="flex items-center justify-between w-full">
        <!-- Left Side: Back / Reset -->
        <div>
          <button
            v-if="currentStep === 'review'"
            type="button"
            @click="currentStep = 'upload'"
            class="px-3 py-1.5 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition flex items-center gap-1"
          >
            <ArrowRight class="w-3.5 h-3.5" />
            <span>رجوع للملفات</span>
          </button>

          <button
            v-else-if="currentStep === 'results'"
            type="button"
            @click="resetForNewUpload"
            class="px-3 py-1.5 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition"
          >
            رفع ملفات أخرى
          </button>
        </div>

        <!-- Right Side: Action Buttons -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 rounded-xl border border-brand-gray/25 text-brand-dark dark:text-white font-bold cursor-pointer hover:bg-brand-light dark:hover:bg-white/5 transition"
          >
            {{ currentStep === 'results' ? 'إغلاق ومتابعة' : 'إلغاء' }}
          </button>

          <!-- Step 1 Button: Analyze / Stage -->
          <button
            v-if="currentStep === 'upload'"
            type="button"
            :disabled="selectedFiles.length === 0 || stagingInProgress"
            @click="stageUploadedFiles"
            class="px-5 py-2 rounded-xl bg-brand-accent text-brand-dark font-bold cursor-pointer hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs"
          >
            <Sparkles class="w-4 h-4" />
            <span>تحليل ومعاينة البيانات ({{ selectedFiles.length }} ملف)</span>
          </button>

          <!-- Step 2 Button: Confirm Commit -->
          <button
            v-if="currentStep === 'review'"
            type="button"
            :disabled="totalReadyToCommit === 0 || committing"
            @click="commitStagedInvoices"
            class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-xs"
          >
            <CheckCircle2 class="w-4 h-4" />
            <span v-if="committing">جاري الحفظ والترحيل...</span>
            <span v-else>تأكيد واستيراد الأرشيف ({{ totalReadyToCommit }} فاتورة)</span>
          </button>
        </div>
      </div>
    </template>
  </OhdaModal>
</template>

<script setup>
import MileageInput from "./MileageInput.vue";
import { ref, computed } from "vue";
import apiClient from "@/utilities/apiClient";
import { useToastStore } from "@/stores/toastStore";
import OhdaModal from "./OhdaModal.vue";
import { 
  FileSpreadsheet, UploadCloud, CheckCircle2, X, Download, 
  AlertTriangle, Copy, EyeOff, Search, ArrowRight, Sparkles,
  User, Building2 
} from "lucide-vue-next";

const props = defineProps({
  visible: Boolean
});

const emit = defineEmits(["update:visible", "close", "imported"]);

const toastStore = useToastStore();
const fileInput = ref(null);
const isDragging = ref(false);
const selectedFiles = ref([]);
const duplicateStrategy = ref("skip");
const importCashSales = ref(false);
const clientType = ref("normal"); // 'normal' | 'company'

// Flow State: 'upload' | 'review' | 'results'
const currentStep = ref("upload");

// Staging state
const stagingInProgress = ref(false);
const stagingProgress = ref(0);
const stagingStatusText = ref("");

// Tab in Review step: 'ready' | 'needsReview' | 'duplicates' | 'ignored'
const activeTab = ref("ready");
const reviewSearch = ref("");
const selectedItemIds = ref(new Set());

const stagingData = ref({
  ready: [],
  needsReview: [],
  duplicates: [],
  ignored: []
});

// Commit state
const committing = ref(false);
const finalResult = ref(null);

function closeModal() {
  if (currentStep.value === "results") {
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

function formatInputDate(d) {
  if (!d) return "";
  const rawText = String(d);
  const localDate = rawText.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/);
  if (localDate) return `${localDate[1]}-${localDate[2]}-${localDate[3]}`;

  const dt = new Date(rawText);
  if (isNaN(dt.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(dt);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

// -----------------------------------------------------------------------------
// STEP 1: Download Manual Template
// -----------------------------------------------------------------------------
async function downloadManualTemplate() {
  try {
    const res = await apiClient.get("/api/UniversalImport/template/historical_invoices", { responseType: "blob" });
    const blob = new Blob([res.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "historical_invoices_template.xlsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toastStore.addSuccessToast("تم تحميل قالب إدخال الأرشيف التاريخي بنجاح");
  } catch (err) {
    toastStore.addErrorToast("فشل تحميل القالب من الخادم");
  }
}

// -----------------------------------------------------------------------------
// STEP 1 -> STEP 2: Analyze & Stage Invoices
// -----------------------------------------------------------------------------
async function stageUploadedFiles() {
  if (selectedFiles.value.length === 0) return;

  stagingInProgress.value = true;
  stagingProgress.value = 0;
  stagingStatusText.value = "جاري قراءة وتحليل ملفات اليومية...";

  const CHUNK_SIZE = 30;
  const total = selectedFiles.value.length;
  const totalChunks = Math.ceil(total / CHUNK_SIZE);

  stagingData.value = {
    ready: [],
    needsReview: [],
    duplicates: [],
    ignored: []
  };

  try {
    for (let c = 0; c < totalChunks; c++) {
      const startIdx = c * CHUNK_SIZE;
      const endIdx = Math.min(startIdx + CHUNK_SIZE, total);
      const chunkFiles = selectedFiles.value.slice(startIdx, endIdx);

      stagingStatusText.value = `جاري تحليل الحزمة ${c + 1} من ${totalChunks} (الملفات من ${startIdx + 1} إلى ${endIdx})...`;
      stagingProgress.value = Math.round((startIdx / total) * 100);

      const formData = new FormData();
      for (const file of chunkFiles) {
        formData.append("files", file);
      }
      formData.append("clientType", clientType.value);

      const res = await apiClient.post("/api/UniversalImport/invoices/stage", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 180000
      });

      const jr = res.data?.jsonResult || res.data?.JsonResult || res.data?.data;
      if (jr) {
        if (Array.isArray(jr.ready)) stagingData.value.ready.push(...jr.ready);
        if (Array.isArray(jr.needsReview)) stagingData.value.needsReview.push(...jr.needsReview);
        if (Array.isArray(jr.duplicates)) stagingData.value.duplicates.push(...jr.duplicates);
        if (Array.isArray(jr.ignored)) stagingData.value.ignored.push(...jr.ignored);
      }
    }

    stagingProgress.value = 100;
    currentStep.value = "review";

    // Set active tab intelligently
    if (stagingData.value.ready.length > 0) activeTab.value = "ready";
    else if (stagingData.value.needsReview.length > 0) activeTab.value = "needsReview";
    else if (stagingData.value.duplicates.length > 0) activeTab.value = "duplicates";
    else activeTab.value = "ignored";

    toastStore.addSuccessToast(`تم تحليل الملفات بنجاح. جاهز: ${stagingData.value.ready.length}، تحتاج مراجعة: ${stagingData.value.needsReview.length}`);
  } catch (err) {
    const msg = err.response?.data?.returnMessage || err.message || "حدث خطأ أثناء تحليل الملفات";
    toastStore.addErrorToast(msg);
  } finally {
    stagingInProgress.value = false;
  }
}

// -----------------------------------------------------------------------------
// STEP 2: Filtering & Bulk Actions
// -----------------------------------------------------------------------------
const currentTabFilteredItems = computed(() => {
  const list = stagingData.value[activeTab.value] || [];
  if (!reviewSearch.value.trim()) return list;
  const s = reviewSearch.value.trim().toLowerCase();
  return list.filter(item =>
    (item.invoiceNumber && item.invoiceNumber.toLowerCase().includes(s)) ||
    (item.clientName && item.clientName.toLowerCase().includes(s)) ||
    (item.carPlate && item.carPlate.toLowerCase().includes(s)) ||
    (item.carModel && item.carModel.toLowerCase().includes(s)) ||
    (item.reviewReason && item.reviewReason.toLowerCase().includes(s)) ||
    (item.rawLine && item.rawLine.toLowerCase().includes(s))
  );
});

const isAllCurrentTabSelected = computed(() => {
  const items = currentTabFilteredItems.value;
  if (items.length === 0) return false;
  return items.every(i => selectedItemIds.value.has(i.id));
});

function toggleSelectAllCurrentTab(e) {
  if (e.target.checked) {
    for (const item of currentTabFilteredItems.value) {
      selectedItemIds.value.add(item.id);
    }
  } else {
    for (const item of currentTabFilteredItems.value) {
      selectedItemIds.value.delete(item.id);
    }
  }
}

function toggleSelectItem(id) {
  if (selectedItemIds.value.has(id)) {
    selectedItemIds.value.delete(id);
  } else {
    selectedItemIds.value.add(id);
  }
}

function moveSingleItem(item, targetTab) {
  // Remove from all tabs
  for (const tabKey of ['ready', 'needsReview', 'duplicates', 'ignored']) {
    const idx = stagingData.value[tabKey].findIndex(x => x.id === item.id);
    if (idx !== -1) {
      stagingData.value[tabKey].splice(idx, 1);
    }
  }
  // Add to target
  if (targetTab === 'ready') {
    item.confidence = 0; // High
    item.reviewReason = null;
    item.lineType = 0; // Invoice
  } else if (targetTab === 'ignored') {
    item.lineType = 2; // Ignored
    item.reviewReason = "تم التجاهل يدوياً";
  }
  stagingData.value[targetTab].push(item);
  selectedItemIds.value.delete(item.id);
}

function bulkMoveTo(targetTab) {
  const ids = Array.from(selectedItemIds.value);
  if (ids.length === 0) return;

  const itemsToMove = [];
  for (const tabKey of ['ready', 'needsReview', 'duplicates', 'ignored']) {
    const remaining = [];
    for (const item of stagingData.value[tabKey]) {
      if (ids.includes(item.id)) {
        if (targetTab === 'ready') {
          item.confidence = 0;
          item.reviewReason = null;
          item.lineType = 0;
        } else if (targetTab === 'ignored') {
          item.lineType = 2;
          item.reviewReason = "تم التجاهل يدوياً";
        }
        itemsToMove.push(item);
      } else {
        remaining.push(item);
      }
    }
    stagingData.value[tabKey] = remaining;
  }

  stagingData.value[targetTab].push(...itemsToMove);
  selectedItemIds.value.clear();
  toastStore.addSuccessToast(`تم نقل ${itemsToMove.length} عنصر إلى ${targetTab === 'ready' ? 'جاهز' : 'متجاهل'}`);
}

function bulkMarkCashSale() {
  const ids = Array.from(selectedItemIds.value);
  if (ids.length === 0) return;

  for (const tabKey of ['ready', 'needsReview', 'duplicates', 'ignored']) {
    for (const item of stagingData.value[tabKey]) {
      if (ids.includes(item.id)) {
        item.lineType = 1; // CashSale
        item.clientName = "مبيعات نقدية";
        item.carModel = "—";
        item.carPlate = "—";
        item.confidence = 0;
        item.reviewReason = null;
      }
    }
  }
  selectedItemIds.value.clear();
  toastStore.addSuccessToast("تم تحويل العناصر المحددة إلى مبيعات نقدية");
}

function toggleItemCompany(item) {
  item.isCompany = !item.isCompany;
  if (item.isCompany && (!item.taxAmount || item.taxAmount === 0) && item.amount > 0) {
    item.taxAmount = Math.round(item.amount * 0.14 * 100) / 100;
  } else if (!item.isCompany) {
    item.taxAmount = 0;
  }
}

function bulkSetCompany(isComp) {
  const ids = Array.from(selectedItemIds.value);
  if (ids.length === 0) return;

  let count = 0;
  for (const tabKey of ['ready', 'needsReview', 'duplicates', 'ignored']) {
    for (const item of stagingData.value[tabKey]) {
      if (ids.includes(item.id)) {
        item.isCompany = isComp;
        if (isComp && (!item.taxAmount || item.taxAmount === 0) && item.amount > 0) {
          item.taxAmount = Math.round(item.amount * 0.14 * 100) / 100;
        } else if (!isComp) {
          item.taxAmount = 0;
        }
        count++;
      }
    }
  }
  selectedItemIds.value.clear();
  toastStore.addSuccessToast(`تم تعيين ${count} عنصر كـ ${isComp ? 'شركات (14%)' : 'أفراد'}`);
}

const totalReadyToCommit = computed(() => {
  return stagingData.value.ready.length;
});

const totalReadyAmount = computed(() => {
  return stagingData.value.ready.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
});

// -----------------------------------------------------------------------------
// STEP 2 -> STEP 3: Commit Staged Invoices
// -----------------------------------------------------------------------------
async function commitStagedInvoices() {
  const items = stagingData.value.ready;
  if (items.length === 0) return;
  if (items.some(item => item.lineType === 0 && !item.date)) {
    toastStore.addErrorToast("حدد تاريخ كل فاتورة أرشيفية من عمود التاريخ قبل الاستيراد.");
    return;
  }

  committing.value = true;
  try {
    const payload = {
      items: items,
      importCashSales: importCashSales.value,
      duplicateStrategy: duplicateStrategy.value
    };

    const res = await apiClient.post("/api/UniversalImport/invoices/commit", payload, {
      timeout: 300000 // 5 minutes for transaction
    });

    const jr = res.data?.jsonResult || res.data?.JsonResult || res.data?.data;
    finalResult.value = {
      message: res.data?.returnMessage || res.data?.ReturnMessage || "اكتمل حفظ الفواتير بنجاح",
      data: jr
    };

    currentStep.value = "results";
    toastStore.addSuccessToast("تم استيراد الفواتير التاريخية وتحديث تاريخ السيارات بنجاح!");
    emit("imported");
  } catch (err) {
    const msg = err.response?.data?.returnMessage || err.message || "فشلت عملية الحفظ والاعتماد";
    toastStore.addErrorToast(msg);
  } finally {
    committing.value = false;
  }
}

// -----------------------------------------------------------------------------
// Download Results CSV Report
// -----------------------------------------------------------------------------
function downloadProcessingReportCsv() {
  const details = finalResult.value?.data?.details || [];
  if (details.length === 0) return;

  const header = ["الملف", "رقم الفاتورة", "اسم العميل", "اللوحة", "المبلغ", "الحالة", "الرسالة"];
  const lines = details.map(d => [
    d.fileName || "",
    d.invoiceNumber || "",
    d.clientName || "",
    d.carPlate || "",
    d.totalAmount || 0,
    d.status || "",
    d.message || ""
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));

  const csvContent = "\uFEFF" + [header.join(","), ...lines].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `historical_import_report_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function resetForNewUpload() {
  selectedFiles.value = [];
  stagingData.value = { ready: [], needsReview: [], duplicates: [], ignored: [] };
  finalResult.value = null;
  selectedItemIds.value.clear();
  currentStep.value = "upload";
}
</script>
