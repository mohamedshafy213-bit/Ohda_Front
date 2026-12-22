<template>
  <div class="space-y-6">
    <div v-if="drawerChecked && !financeStore.isDrawerOpen" class="fixed inset-0 z-[1200] grid place-items-center bg-slate-950/65 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true">
      <section class="w-full max-w-md rounded-3xl border border-amber-400/40 bg-white p-7 text-center shadow-2xl dark:bg-slate-900">
        <span class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"><AlertCircle class="h-8 w-8" /></span>
        <h2 class="text-xl font-extrabold">{{ t('ohda.uiEnhancements.cashDrawerGate.title') }}</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{{ t('ohda.uiEnhancements.cashDrawerGate.message') }}</p>
        <router-link to="/ohda/finance" class="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400">
          <AlertCircle class="h-4 w-4" />{{ t('ohda.uiEnhancements.cashDrawerGate.action') }}
        </router-link>
      </section>
    </div>
    <!-- Header Title & Action Toolbar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-brand-white dark:bg-white/5 p-6 rounded-2xl border border-brand-gray/10 shadow-sm print:hidden">
      <div>
        <h1 class="text-2xl font-bold text-brand-dark dark:text-white flex items-center gap-3">
          <FileText class="w-7 h-7 text-brand-accent" />
          <span>أوامر الشغل وفواتير الصيانة</span>
        </h1>
        <p class="text-xs text-brand-gray dark:text-slate-400 mt-1">
          تسجيل دخول السيارات، أوامر الشغل، الخدمات المنجزة، قطع الغيار، وسداد الفواتير (كاش / فيزا / إنستاباي)
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          @click="showBatchImportModal = true"
          class="bg-brand-light dark:bg-white/5 hover:bg-brand-soft text-brand-dark dark:text-white border border-brand-gray/20 rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-all"
          title="استيراد فواتير المركز السابقة (Excel / CSV) دفعة واحدة"
        >
          <FileSpreadsheet class="w-4 h-4 text-emerald-500" />
          <span>استيراد فواتير سابقة</span>
        </button>

        <button
          type="button"
          @click="openBlankJobOrderModal()"
          class="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-all"
          title="اختيار عميل وطباعة نموذج أمر الشغل الفارغ للورشة (مثل الإكسل) ليكتب فيه الفني"
        >
          <ClipboardList class="w-4 h-4" />
          <span>أمر شغل ورشة (فارغ)</span>
        </button>

        <button
          type="button"
          @click="exportJobsToExcel"
          class="bg-brand-light dark:bg-white/5 hover:bg-brand-soft text-brand-dark dark:text-white border border-brand-gray/20 rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-xs cursor-pointer transition-all"
          title="تصدير أوامر الشغل إلى ملف Excel"
        >
          <Download class="w-4 h-4 text-brand-accent" />
          <span>تصدير Excel</span>
        </button>

        <router-link
          to="/ohda/bookings-calendar"
          class="bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold rounded-xl px-4 py-2.5 text-xs flex items-center gap-2 shadow-md shadow-brand-accent/10 transition-all cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>دخول سيارة / حجز جديد</span>
        </router-link>
      </div>
    </div>

    <!-- Quick Stats Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 print:hidden">
      <div class="bg-brand-white dark:bg-white/5 p-4 rounded-2xl border border-brand-gray/10 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <FileText class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] text-brand-gray dark:text-slate-400 block font-medium">إجمالي الأوامر</span>
          <span class="text-lg font-bold text-brand-dark dark:text-white font-mono">{{ jobStore.totalJobsCount }}</span>
        </div>
      </div>

      <div class="bg-brand-white dark:bg-white/5 p-4 rounded-2xl border border-brand-gray/10 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Clock class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] text-brand-gray dark:text-slate-400 block font-medium">قيد العمل بالورشة</span>
          <span class="text-lg font-bold text-amber-600 dark:text-amber-400 font-mono">{{ jobStore.openJobsCount }}</span>
        </div>
      </div>

      <div class="bg-brand-white dark:bg-white/5 p-4 rounded-2xl border border-brand-gray/10 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] text-brand-gray dark:text-slate-400 block font-medium">جاهزة للتسليم / الدفع</span>
          <span class="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">{{ jobStore.doneJobsCount }}</span>
        </div>
      </div>

      <div class="bg-brand-white dark:bg-white/5 p-4 rounded-2xl border border-brand-gray/10 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <AlertCircle class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] text-brand-gray dark:text-slate-400 block font-medium">مستحقات غير مسددة</span>
          <span class="text-lg font-bold text-red-600 dark:text-red-400 font-mono">
            {{ jobStore.totalUnpaidReceivables.toLocaleString() }} ج.م
          </span>
        </div>
      </div>
    </div>

    <!-- Status Tabs & Search Bar -->
    <div class="space-y-3 print:hidden">
      <!-- Status Tabs -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          @click="statusFilter = null"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="statusFilter === null ? 'bg-brand-accent text-brand-dark border-brand-accent font-bold shadow-xs' : 'bg-brand-white dark:bg-white/5 border-brand-gray/15 text-brand-gray hover:text-brand-dark dark:hover:text-white'"
        >
          الكل ({{ jobStore.jobs.length }})
        </button>

        <button
          type="button"
          @click="statusFilter = 1"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="statusFilter === 1 ? 'bg-amber-500 text-white border-amber-500 font-bold shadow-xs' : 'bg-brand-white dark:bg-white/5 border-brand-gray/15 text-brand-gray hover:text-brand-dark dark:hover:text-white'"
        >
          قيد العمل ({{ jobStore.openJobsCount }})
        </button>

        <button
          type="button"
          @click="statusFilter = 2"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="statusFilter === 2 ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs' : 'bg-brand-white dark:bg-white/5 border-brand-gray/15 text-brand-gray hover:text-brand-dark dark:hover:text-white'"
        >
          مكتمل ({{ jobStore.doneJobsCount }})
        </button>

        <button
          type="button"
          @click="statusFilter = 3"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="statusFilter === 3 ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs' : 'bg-brand-white dark:bg-white/5 border-brand-gray/15 text-brand-gray hover:text-brand-dark dark:hover:text-white'"
        >
          مدفوع ومغلق ({{ jobStore.paidJobsCount }})
        </button>

        <button
          type="button"
          @click="statusFilter = 4"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border"
          :class="statusFilter === 4 ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs' : 'bg-brand-white dark:bg-white/5 border-brand-gray/15 text-brand-gray hover:text-brand-dark dark:hover:text-white'"
        >
          ملغي
        </button>
        <button
          type="button"
          @click="unpaidOnly = !unpaidOnly"
          class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border"
          :class="unpaidOnly ? 'bg-red-600 text-white border-red-600 shadow-xs' : 'bg-brand-white dark:bg-white/5 border-red-500/30 text-red-700 dark:text-red-300 hover:bg-red-500/10'"
        >
          {{ t('ohda.uiEnhancements.jobs.unpaidCount', { count: unpaidJobCount }) }}
        </button>
      </div>

      <!-- Search Field -->
      <div class="bg-brand-white dark:bg-white/5 border border-brand-gray/10 p-3 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <searchField v-model="searchQuery" placeholder="ابحث برقم الأمر، اسم العميل، الهاتف، أو رقم اللوحة..." class="flex-1" />
        <div class="flex flex-wrap items-center gap-2">
          <label class="sr-only" for="invoice-year-filter">السنة</label>
          <select id="invoice-year-filter" v-model="invoiceYearFilter" class="rounded-lg border border-brand-gray/20 bg-white dark:bg-brand-dark px-2.5 py-2 text-xs">
            <option value="">كل السنوات</option>
            <option v-for="year in invoiceYears" :key="year" :value="String(year)">{{ year }}</option>
          </select>
          <label class="sr-only" for="invoice-month-filter">الشهر</label>
          <select id="invoice-month-filter" v-model="invoiceMonthFilter" class="rounded-lg border border-brand-gray/20 bg-white dark:bg-brand-dark px-2.5 py-2 text-xs">
            <option value="">كل الشهور</option>
            <option v-for="month in invoiceMonths" :key="month.value" :value="String(month.value)">{{ month.label }}</option>
          </select>
          <label class="sr-only" for="invoice-day-filter">اليوم</label>
          <select id="invoice-day-filter" v-model="invoiceDayFilter" class="rounded-lg border border-brand-gray/20 bg-white dark:bg-brand-dark px-2.5 py-2 text-xs">
            <option value="">كل الأيام</option>
            <option v-for="day in invoiceDays" :key="day" :value="String(day)">{{ day }}</option>
          </select>
          <button
            v-if="invoiceYearFilter || invoiceMonthFilter || invoiceDayFilter"
            type="button"
            @click="clearInvoiceDateFilters"
            class="rounded-lg border border-brand-gray/20 px-2.5 py-2 text-xs text-brand-gray hover:text-brand-dark dark:hover:text-white"
          >
            مسح التاريخ
          </button>
        </div>
        <span class="text-xs text-brand-gray dark:text-slate-400 font-mono px-2">
          عرض {{ filteredJobs.length }} من {{ jobStore.jobs.length }}
        </span>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <LoadingSkeleton v-if="jobStore.loading && !jobStore.jobs.length" type="table" :count="6" />

    <div
      v-if="jobStore.error"
      role="alert"
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
    >
      <span>{{ jobStore.error }}</span>
      <button
        type="button"
        @click="jobStore.fetchJobs()"
        :disabled="jobStore.loading"
        class="rounded-lg border border-rose-500/30 px-3 py-1.5 font-bold hover:bg-rose-500/10 disabled:opacity-60"
      >
        إعادة المحاولة
      </button>
    </div>

    <!-- Jobs DataTable using OhdaDataTable -->
    <OhdaDataTable
      v-else
      :items="filteredJobs"
      :columns="jobColumns"
      :loading="jobStore.loading"
      empty-title="لا توجد أوامر شغل مسجلة حالياً"
      empty-message="يمكنك إنشاء أمر شغل واستلام سيارة جديدة بالنقر على الزر أدناه."
      :rows-per-page="15"
      class="print:hidden"
    >
      <template #empty-action>
        <router-link
          to="/ohda/bookings-calendar"
          class="inline-flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-dark font-bold text-xs rounded-xl shadow-sm cursor-pointer hover:bg-brand-accent/90"
        >
          <Plus class="w-4 h-4" />
          <span>الانتقال لصفحة الحجوزات لإدخال سيارة وبدء عمل</span>
        </router-link>
      </template>

      <!-- Job Number & Date -->
      <template #jobNumber="{ data }">
        <div>
          <div class="flex items-center gap-1.5">
            <span class="font-mono font-bold text-brand-accent text-xs block select-all">{{ data.jobNumber }}</span>
            <span
              v-if="data.isHistorical"
              class="px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[9px] font-bold border border-purple-500/25"
              title="أرشيف فواتير تاريخية مستوردة"
            >
              أرشيف
            </span>
          </div>
          <span class="text-[10px] text-brand-gray dark:text-slate-400 font-mono">{{ formatDateTime(data.closedDate || data.insertDate) }}</span>
        </div>
      </template>

      <!-- Customer -->
      <template #customerName="{ data }">
        <div class="space-y-0.5">
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              @click="openJobHistoryModal(data)"
              class="font-bold text-brand-dark dark:text-white hover:text-brand-accent transition text-right cursor-pointer"
              title="عرض سجل وتاريخ العميل والسيارة"
            >
              {{ data.customerName }}
            </button>
          </div>
          <span class="text-[11px] text-brand-gray dark:text-slate-400 font-mono block">{{ data.customerPhone || '-' }}</span>
        </div>
      </template>

      <!-- Car Details & History -->
      <template #carPlate="{ data }">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5">
            <Car class="w-3.5 h-3.5 text-brand-accent shrink-0" />
            <span class="font-bold text-brand-dark dark:text-white font-mono">{{ data.carPlate }}</span>
          </div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            <span>{{ data.carModel || 'موديل غير محدد' }}</span>
            <span v-if="data.odometer" class="text-[10px] font-mono mr-1">({{ data.odometer.toLocaleString() }} كم)</span>
          </div>
          <button
            type="button"
            @click="openJobHistoryModal(data)"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-300 border border-purple-500/30 cursor-pointer transition"
            title="عرض وطباعة سجل صيانة السيارة والعميل"
          >
            <History class="w-3 h-3 shrink-0" />
            <span>السجل ({{ getJobVisitsCount(data) }})</span>
          </button>
        </div>
      </template>

      <!-- Items Count -->
      <template #items="{ data }">
        <span class="text-[11px] text-slate-600 dark:text-slate-300">
          {{ (data.services?.length || 0) }} خدمة + {{ (data.products?.length || 0) }} قطع
        </span>
      </template>

      <!-- Total Amount -->
      <template #totalAmount="{ data }">
        <span class="font-mono font-bold text-brand-dark dark:text-white text-xs">
          {{ (Number(data.totalAmount) || 0).toLocaleString() }} ج.م
        </span>
      </template>

      <!-- Payment -->
      <template #payment="{ data }">
        <div class="space-y-0.5 text-[11px] font-mono">
          <div class="text-emerald-600 dark:text-emerald-400 font-bold">
            مدفوع: {{ (Number(data.paidAmount) || 0).toLocaleString() }} ج.م
          </div>
          <div v-if="data.remainingBalance > 0" class="text-red-500 font-bold">
            متبقي: {{ (Number(data.remainingBalance) || 0).toLocaleString() }} ج.م
          </div>
          <div v-else class="text-slate-400 text-[10px]">
            (مسدد بالكامل)
          </div>
        </div>
      </template>

      <!-- Status -->
      <template #status="{ data }">
        <select
          :value="data.status"
          @change="changeJobStatus(data, $event)"
          :disabled="data.status === 4 || savingStatusJobId === data.id"
          class="max-w-30 rounded-lg border-2 border-amber-400 px-2 py-1.5 text-[9px] font-extrabold shadow-sm cursor-pointer disabled:cursor-not-allowed "
          :class="getStatusBadgeClass(data.status)"
          :title="data.status === 4 ? 'الفاتورة الملغاة لا يمكن تغيير حالتها.' : 'يمكن إعادة فتح الفاتورة المكتملة من هنا بعد إدخال سبب التعديل.'"
        >
          <option :value="1">قيد العمل / إعادة فتح</option>
          <option :value="2">مكتمل (جاهز للدفع)</option>
          <option :value="3">مدفوع ومغلق</option>
          <option :value="4" disabled>ملغي</option>
        </select>
      </template>

      <!-- Actions -->
      <template #actions="{ data }">
        <div class="flex items-center justify-center gap-1.5">
          <!-- Blank Workshop Job Order Sheet Button -->
          <button
            type="button"
            @click="openBlankJobOrderModal(data)"
            class="p-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 transition cursor-pointer border border-indigo-500/20"
            title="طباعة نموذج أمر شغل فارغ للورشة (للفني)"
          >
            <ClipboardList class="w-3.5 h-3.5" />
          </button>

          <!-- Printable Invoice Button -->
          <button
            type="button"
            @click="openInvoiceModal(data)"
            class="p-1.5 rounded-xl bg-brand-light dark:bg-white/5 hover:bg-brand-accent/20 text-brand-gray hover:text-brand-accent transition cursor-pointer border border-brand-gray/15"
            title="عرض وطباعة الفاتورة"
          >
            <Printer class="w-3.5 h-3.5" />
          </button>

          <!-- WhatsApp Invoice Button -->
          <button
            type="button"
            @click="sendWhatsAppInvoice(data)"
            class="p-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 transition cursor-pointer border border-emerald-500/20"
            title="إرسال الفاتورة ورابط PDF للعميل عبر واتساب"
          >
            <MessageCircle class="w-3.5 h-3.5" />
          </button>

          <!-- Quick Payment Button (+) -->
          <button
            v-if="data.remainingBalance > 0 && data.status !== 4"
            type="button"
            @click="openPaymentModal(data)"
            class="px-2 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-bold text-xs transition cursor-pointer flex items-center gap-1 border border-emerald-500/25"
            title="تسجيل دفعة سداد"
          >
            <Coins class="w-3 h-3" />
            <span>سداد</span>
          </button>

          <!-- Edit Job -->
          <button
            v-if="data.status !== 4"
            type="button"
            @click="openEditModal(data)"
            class="p-1.5 rounded-xl bg-brand-light dark:bg-white/5 hover:bg-brand-soft text-brand-gray hover:text-brand-accent transition cursor-pointer border border-brand-gray/15"
            :title="data.isStockDeducted ? 'تعديل / إعادة فتح الفاتورة نفسها؛ الإضافات فقط، والتخفيض يتم كمرتجع' : 'تعديل أمر الشغل'"
          >
            <Edit class="w-3.5 h-3.5" />
          </button>

        </div>
      </template>
    </OhdaDataTable>

    <OhdaModal
      :visible="showReopenStatusModal"
      @close="closeReopenStatusModal"
      :title="t('ohda.uiEnhancements.jobs.reopenReasonTitle')"
      :description="t('ohda.uiEnhancements.jobs.reopenReasonPlaceholder')"
      :icon="RefreshCw"
      max-width="max-w-lg"
    >
      <div v-if="pendingStatusChange" class="space-y-4" dir="rtl">
        <div class="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          {{ pendingStatusChange.job.jobNumber }} — {{ pendingStatusChange.job.customerName }} — {{ pendingStatusChange.job.carPlate }}
        </div>
        <label for="job-reopen-reason" class="block space-y-1 text-xs font-bold">
          <span>{{ t('ohda.uiEnhancements.jobs.reopenReasonTitle') }} <span class="text-red-500">*</span></span>
          <textarea id="job-reopen-reason" v-model="reopenStatusReason" rows="3" maxlength="500" class="w-full rounded-xl border border-brand-gray/20 bg-white p-3 text-sm dark:bg-slate-800" :placeholder="t('ohda.uiEnhancements.jobs.reopenReasonPlaceholder')"></textarea>
        </label>
      </div>
      <template #footer>
        <button type="button" class="rounded-xl border px-4 py-2 text-xs" @click="closeReopenStatusModal">{{ t('ohda.common.cancel') }}</button>
        <button type="button" :disabled="!reopenStatusReason.trim() || savingStatusJobId !== null" class="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50" @click="confirmReopenStatus">{{ t('ohda.uiEnhancements.jobs.reopen') }}</button>
      </template>
    </OhdaModal>

    <!-- 1. Create / Edit Job Card Modal using OhdaModal -->
    <OhdaModal
      :visible="showJobModal"
      @close="showJobModal = false"
      :title="isEditing ? `تعديل أمر الشغل: ${editingJobNumber}` : 'إنشاء أمر شغل واستلام سيارة جديدة'"
      :description="isEditing && editingJobWasPosted ? 'تعديل على رقم الفاتورة نفسه. يمكن إضافة خدمات وقطع غيار جديدة؛ تخفيض أو حذف بند يتم من مسار المرتجعات.' : 'إدخال بيانات العميل والسيارة واختيار الخدمات وقطع الغيار المطلوبة وسداد الفاتورة'"
      :icon="FileText"
      max-width="max-w-4xl"
    >
      <form @submit.prevent="saveJobCard" id="jobForm" class="space-y-4 text-xs">
        <!-- 1. Customer & Car Details (2-Column Grid) -->
        <div class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-gray/15 space-y-3">
          <span class="font-bold text-brand-dark dark:text-white flex items-center gap-1.5">
            <User class="w-4 h-4 text-brand-accent" />
            <span>بيانات العميل والسيارة</span>
          </span>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block font-semibold mb-1">نوع العميل / الفاتورة</label>
              <div class="flex items-center gap-1.5 p-1 bg-white dark:bg-brand-dark rounded-xl border border-brand-gray/25">
                <button
                  type="button"
                  @click="form.isCompany = false"
                  :class="!form.isCompany ? 'bg-brand-accent text-brand-dark font-bold shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
                  class="flex-1 py-1.5 px-2 rounded-lg text-xs transition cursor-pointer text-center"
                >
                  فردي (بدون ضريبة)
                </button>
                <button
                  type="button"
                  @click="form.isCompany = true"
                  :class="form.isCompany ? 'bg-brand-accent text-brand-dark font-bold shadow-xs' : 'text-brand-gray hover:text-brand-dark dark:hover:text-white'"
                  class="flex-1 py-1.5 px-2 rounded-lg text-xs transition cursor-pointer text-center"
                >
                  شركة (14% ضريبة)
                </button>
              </div>
            </div>
            <div>
              <label class="block font-semibold mb-1">اسم العميل <span class="text-red-500">*</span></label>
              <input
                v-model="form.customerName"
                @input="onCustomerNameInput"
                required
                type="text"
                placeholder="مثال: شركه ابو المخادع / أحمد محمود"
                class="w-full px-3.5 py-2.5 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs font-medium focus:border-brand-accent transition-all"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">رقم الهاتف</label>
              <input
                v-model="form.customerPhone"
                @keypress="allowOnlyNumbers"
                @input="form.customerPhone = filterPhone(form.customerPhone)"
                maxlength="15"
                type="tel"
                placeholder="010XXXXXXXX"
                class="w-full px-3.5 py-2.5 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs font-mono focus:border-brand-accent transition-all"
              />
              <p v-if="form.customerPhone && !isValidPhone(form.customerPhone)" class="text-[10px] text-amber-500 mt-1">
                رقم الهاتف يجب أن يتكون من 7 إلى 15 رقماً.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block font-semibold mb-1">رقم اللوحة <span class="text-red-500">*</span></label>
              <input
                v-model="form.carPlate"
                required
                type="text"
                placeholder="مثال: أ ب ج 1234"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs font-mono font-bold focus:border-brand-accent transition-all"
              />
            </div>
            <div>
              <label class="block font-semibold mb-1">نوع الهيكل</label>
              <select
                v-model="form.carType"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs focus:border-brand-accent transition-all cursor-pointer"
              >
                <option value="سيدان">سيدان</option>
                <option value="دفع رباعي / SUV">دفع رباعي / SUV</option>
                <option value="هاتشباك">هاتشباك</option>
                <option value="بيك آب / نقل">بيك آب / نقل</option>
                <option value="ميني فان">ميني فان</option>
                <option value="كوبيه">كوبيه</option>
                <option value="شاحنة">شاحنة</option>
                <option value="باص">باص</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold mb-1">ماركة وطراز السيارة</label>
              <input
                v-model="form.carModel"
                type="text"
                list="brandsList"
                placeholder="مثال: تويوتا كورولا 2021"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs focus:border-brand-accent transition-all"
              />
              <datalist id="brandsList">
                <option v-for="b in popularCarBrands" :key="b" :value="b" />
              </datalist>
            </div>
            <div>
              <label class="block font-semibold mb-1">عداد الكيلومترات (كم)</label>
              <input
                v-model.number="form.odometer"
                type="number"
                min="0"
                placeholder="مثال: 65000"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white text-xs font-mono focus:border-brand-accent transition-all"
              />
            </div>
          </div>

          <!-- Inline Car & Client Maintenance History Preview -->
          <div
            v-if="formHistoryLoading || formHistoryVisits.length > 0 || formPlateLookup?.found"
            class="mt-2 p-3 rounded-xl border border-purple-500/25 bg-purple-500/5 space-y-2"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-xs font-bold text-purple-800 dark:text-purple-300">
                <History class="w-4 h-4 shrink-0" />
                <span>سجل صيانة السيارة والعميل ({{ formHistoryVisits.length }} زيارة سابقة)</span>
                <span
                  v-if="formLastMileage"
                  class="px-2 py-0.5 rounded-md bg-white/80 dark:bg-brand-dark font-mono text-[10px] border border-purple-500/20"
                >
                  آخر عداد: {{ Number(formLastMileage).toLocaleString() }} كم
                </span>
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  @click="showFormInlineHistory = !showFormInlineHistory"
                  class="px-2 py-1 rounded-lg text-[10px] font-bold bg-white dark:bg-brand-dark border border-purple-500/25 text-brand-dark dark:text-white cursor-pointer"
                >
                  {{ showFormInlineHistory ? 'إخفاء المختصر' : 'عرض المختصر' }}
                </button>
                <button
                  type="button"
                  @click="openFormHistoryModal"
                  class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shadow-xs"
                >
                  عرض وطباعة السجل الكامل
                </button>
              </div>
            </div>

            <div v-if="formHistoryLoading" class="text-[11px] text-brand-gray">
              جاري البحث في سجل السيارة والعميل...
            </div>

            <div v-else-if="showFormInlineHistory" class="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              <div
                v-for="(v, vIdx) in formHistoryVisits.slice(0, 5)"
                :key="v.id || vIdx"
                class="p-2 rounded-lg bg-white/85 dark:bg-brand-dark/80 border border-brand-gray/15 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
              >
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    class="px-1.5 py-0.5 rounded text-[9px] font-bold"
                    :class="v.isHistorical ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'"
                  >
                    {{ v.isHistorical ? 'أرشيف' : 'نظام' }}
                  </span>
                  <span class="font-mono font-bold text-brand-dark dark:text-white">#{{ v.jobNumber || v.id }}</span>
                  <span class="font-mono text-[10px] text-brand-gray">{{ formatDateShort(v.date) }}</span>
                  <span v-if="v.odometer" class="font-mono text-[10px] text-purple-600 dark:text-purple-400">({{ Number(v.odometer).toLocaleString() }} كم)</span>
                </div>
                <div class="text-[10px] text-slate-600 dark:text-slate-300 truncate max-w-md">
                  {{ formatVisitSummary(v) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Services Section -->
        <div class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-gray/15 space-y-3">
          <div class="flex items-center justify-between">
            <span class="font-bold text-brand-dark dark:text-white flex items-center gap-1.5">
              <Wrench class="w-4 h-4 text-brand-accent" />
              <span>الخدمات المطلوبة والمصنعيات</span>
            </span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="addExternalServiceRow"
                class="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 flex items-center gap-1 cursor-pointer transition shadow-xs"
                title="إضافة عمل يتم إنجازه خارج المركز (خراطة، كبس، مخرطة...)"
              >
                <ExternalLink class="w-3.5 h-3.5" />
                <span>+ عمل خارجي</span>
              </button>
              <button
                type="button"
                @click="addServiceRow"
                class="px-2.5 py-1 rounded-lg text-xs font-bold bg-brand-accent/20 text-brand-dark dark:text-white hover:bg-brand-accent/30 flex items-center gap-1 cursor-pointer transition shadow-xs"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>إضافة خدمة</span>
              </button>
            </div>
          </div>

          <div v-if="!form.services.length" class="text-center py-4 text-brand-gray text-[11px]">
            لم يتم إضافة خدمات لأمر الشغل بعد. اضغط "إضافة خدمة" أو "عمل خارجي" لإضافة مصنعية أو فحص أو مخرطة.
          </div>

          <div v-else class="space-y-2">
            <div
              v-for="(svc, idx) in form.services"
              :key="idx"
              class="grid grid-cols-12 gap-2 items-center bg-white dark:bg-brand-dark p-2.5 rounded-xl border transition-colors"
              :class="isExternalWork(svc) ? 'border-amber-500/40 bg-amber-500/5' : 'border-brand-gray/15'"
            >
              <div class="col-span-5">
                <input
                  v-if="svc.isExternal || svc.category === 'أعمال خارجية'"
                  v-model="svc.serviceName"
                  type="text"
                  placeholder="اكتب اسم العمل الخارجي (مثال: خراطة طنابير، كبس جلب...)"
                  class="w-full px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/5 text-xs font-medium text-brand-dark dark:text-white focus:border-brand-accent focus:outline-none"
                />
                <SearchableDropdown
                  v-else
                  v-model="svc.workshopServiceId"
                  :options="serviceStore.services"
                  value-key="id"
                  label-key="name"
                  :secondary-key="(s) => s.price !== undefined ? `${s.price} ج.م` : ''"
                  category-key="category"
                  placeholder="-- اختر أو ابحث عن خدمة --"
                  search-placeholder="ابحث باسم الخدمة أو التصنيف..."
                  :allow-custom="true"
                  @change="(selected) => onServiceCatalogSelected(idx, selected)"
                  @select-custom="(text) => onCustomServiceEntered(idx, text)"
                />
                <span v-if="isExternalWork(svc)" class="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>عمل خارجي (إدخال يدوي — مخرطة / كبس / ورشة متخصصة)</span>
                </span>
              </div>

              <div class="col-span-4">
                <input
                  v-model="svc.notes"
                  type="text"
                  :placeholder="isExternalWork(svc) ? 'ملاحظات وبيان ما تم تنفيذه خارجياً (مثل: خراطة طنابير، كبس جلب مقصات)...' : 'ملاحظات الخدمة...'"
                  class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-transparent text-xs text-brand-dark dark:text-white focus:border-brand-accent"
                />
              </div>

              <div class="col-span-2">
                <input
                  v-model.number="svc.price"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="السعر"
                  class="w-full px-2 py-1.5 rounded-lg border border-brand-gray/25 bg-transparent text-xs font-mono font-bold text-brand-dark dark:text-white text-center focus:border-brand-accent"
                />
              </div>

              <div class="col-span-1 text-center">
                <button
                  type="button"
                  @click="removeServiceRow(idx)"
                  class="p-1 text-red-500 hover:bg-red-500/10 rounded cursor-pointer"
                  title="حذف البند"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Spare Parts & Products Section -->
        <div class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-gray/15 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-3">
              <span class="font-bold text-brand-dark dark:text-white flex items-center gap-1.5">
                <Package class="w-4 h-4 text-brand-accent" />
                <span>قطع الغيار والزيوت</span>
              </span>

              <!-- Inventory vs Manual Input Switch Button -->
              <button
                type="button"
                @click="togglePartsInventoryMode"
                class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-bold transition-all cursor-pointer select-none"
                :class="useInventoryParts
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300'"
                title="تبديل وضع قطع الغيار بين السحب من المخزون أو الإدخال اليدوي بدون مخزون"
              >
                <span
                  class="relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors"
                  :class="useInventoryParts ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-600'"
                >
                  <span
                    class="inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform"
                    :class="useInventoryParts ? '-translate-x-3.5 ltr:translate-x-3.5' : '-translate-x-0.5 ltr:translate-x-0.5'"
                  ></span>
                </span>
                <span>{{ useInventoryParts ? 'سحب من المخزون (مفعل)' : 'إدخال يدوي بدون مخزون' }}</span>
              </button>
            </div>

            <button
              type="button"
              @click="addProductRow"
              class="px-2.5 py-1 rounded-lg text-xs font-bold bg-brand-accent/20 text-brand-dark dark:text-white hover:bg-brand-accent/30 flex items-center gap-1 cursor-pointer transition shadow-xs"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>{{ useInventoryParts ? 'إضافة صنف من المخزون' : 'إضافة قطعة غيار يدوياً' }}</span>
            </button>
          </div>

          <div v-if="!form.products.length" class="text-center py-4 text-brand-gray text-[11px]">
            {{ useInventoryParts
              ? 'لم يتم إضافة قطع غيار. اضغط "إضافة صنف من المخزون" للاختيار من المخزن، أو أغلق زر المخزون للإدخال اليدوي.'
              : 'الوضع اليدوي مفعل (بدون تأثير على المخزون). اضغط "إضافة قطعة غيار يدوياً" لكتابة اسم القطعة وسعرها.' }}
          </div>

          <div v-else class="space-y-2">
            <div class="grid grid-cols-12 gap-2 px-2.5 text-[10px] font-bold text-brand-gray">
              <div class="col-span-5">قطعة الغيار / الصنف</div>
              <div class="col-span-2 text-center">الكمية</div>
              <div class="col-span-2 text-center">السعر (ج.م)</div>
              <div class="col-span-2 text-center">الإجمالي</div>
              <div class="col-span-1 text-center">حذف</div>
            </div>

            <div
              v-for="(prod, idx) in form.products"
              :key="idx"
              class="grid grid-cols-12 gap-2 items-center bg-white dark:bg-brand-dark p-2.5 rounded-xl border border-brand-gray/15"
            >
              <div class="col-span-5 space-y-1">
                <SearchableDropdown
                  v-if="prod.useInventory !== false"
                  v-model="prod.productId"
                  :options="inventoryStore.products"
                  value-key="id"
                  label-key="name"
                  :secondary-key="(p) => `متاح: ${p.currentQuantity ?? p.quantity}`"
                  category-key="categoryName"
                  :filter-keys="['name', 'barcode', 'sku', 'categoryName']"
                  placeholder="-- اختر أو ابحث في المخزون --"
                  search-placeholder="ابحث باسم القطعة، الباركود، الكود، أو الزيت..."
                  @change="(selected) => onProductCatalogSelected(idx, selected)"
                />
                <input
                  v-else
                  v-model="prod.productName"
                  type="text"
                  placeholder="اكتب اسم قطعة الغيار أو الزيت..."
                  class="w-full px-2.5 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/5 text-xs font-medium text-brand-dark dark:text-white focus:border-brand-accent focus:outline-none"
                />
                <div class="flex items-center justify-between px-0.5">
                  <button
                    type="button"
                    @click="toggleRowInventoryMode(idx)"
                    class="text-[10px] font-bold cursor-pointer hover:underline"
                    :class="prod.useInventory !== false ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'"
                  >
                    {{ prod.useInventory !== false ? '📦 مرتبط بالمخزون (تبديل لليدوي)' : '✍️ إدخال يدوي بدون مخزون (تبديل للمخزون)' }}
                  </button>
                </div>
              </div>

              <div class="col-span-2">
                <input
                  v-model.number="prod.quantity"
                  type="number"
                  step="any"
                  min="0.1"
                  placeholder="الكمية"
                  class="w-full px-2 py-1.5 rounded-lg border border-brand-gray/25 bg-transparent text-xs font-mono font-bold text-center text-brand-dark dark:text-white focus:border-brand-accent"
                />
              </div>

              <div class="col-span-2">
                <input
                  v-model.number="prod.unitPrice"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="السعر"
                  class="w-full px-2 py-1.5 rounded-lg border border-brand-gray/25 bg-transparent text-xs font-mono font-bold text-center text-brand-dark dark:text-white focus:border-brand-accent"
                />
              </div>

              <div class="col-span-2 text-center font-mono font-bold text-xs text-brand-dark dark:text-white">
                {{ ((prod.quantity || 0) * (prod.unitPrice || 0)).toLocaleString() }} ج.م
              </div>

              <div class="col-span-1 text-center">
                <button
                  type="button"
                  @click="removeProductRow(idx)"
                  class="p-1 text-red-500 hover:bg-red-500/10 rounded cursor-pointer"
                  title="حذف الصنف"
                >
                  <X class="w-3.5 h-3.5" />
                </button>
              </div>
              <div v-if="prod.useInventory !== false && inventoryStore.products.find(p => p.id === prod.productId)?.trackSerialNumbers" class="col-span-12 pt-1">
                <input
                  v-model="prod.serialsText"
                  type="text"
                  placeholder="أدخل الأرقام التسلسلية المختارة مفصولة بفاصلة (مطلوب لهذا الصنف)..."
                  class="w-full px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/5 text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Invoice Financial Totals (4-Column Grid) -->
        <div class="p-4 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-gray/15 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label class="block font-semibold mb-1">المجموع الفرعي (ج.م)</label>
              <div class="h-10 px-3 flex items-center rounded-xl bg-white dark:bg-brand-dark border border-brand-gray/20 font-mono font-bold text-brand-dark dark:text-white">
                {{ computedSubTotal.toLocaleString() }} ج.م
              </div>
            </div>

            <div>
              <label class="block font-semibold mb-1">الخصم (ج.م)</label>
              <input
                v-model.number="form.discount"
                type="number"
                min="0"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white font-mono text-xs focus:border-brand-accent transition-all"
              />
            </div>

            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="block font-semibold">
                  {{ form.isCompany ? 'ضريبة مبيعات (14%)' : 'الضريبة (ج.م)' }}
                </label>
                <span v-if="form.isCompany" class="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">14% شركات</span>
              </div>
              <div v-if="form.isCompany" class="h-10 px-3 flex items-center rounded-xl bg-amber-500/10 border border-amber-500/30 font-mono font-bold text-amber-600 dark:text-amber-400">
                + {{ computedTax.toLocaleString() }} ج.م
              </div>
              <input
                v-else
                v-model.number="form.tax"
                type="number"
                min="0"
                placeholder="0"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white font-mono text-xs focus:border-brand-accent transition-all"
              />
            </div>

            <div>
              <label class="block font-semibold mb-1">الصافي المطلوب (ج.م)</label>
              <div class="h-10 px-3 flex items-center rounded-xl bg-brand-accent/15 border border-brand-accent/40 font-mono font-bold text-sm text-brand-accent">
                {{ computedTotalAmount.toLocaleString() }} ج.م
              </div>
            </div>
          </div>

          <!-- Initial Payment (Only for new jobs) -->
          <div v-if="!isEditing" class="space-y-3 pt-2 border-t border-brand-gray/10">
            <div>
              <label class="block font-semibold mb-1">المسدد نقداً / مقدماً الآن (ج.م)</label>
              <input
                v-model.number="form.initialPaidAmount"
                type="number"
                min="0"
                :max="computedTotalAmount"
                class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-brand-dark dark:text-white font-mono font-bold text-emerald-600 focus:border-brand-accent transition-all"
              />
            </div>

            <MultiPaymentMethodSelector
              v-if="form.initialPaidAmount > 0"
              v-model="form.splits"
              :total-amount="form.initialPaidAmount || 0"
              label="توزيع طرق سداد الدفعة المقدمة (متعدد)"
            />
          </div>
        </div>

        <!-- Notes -->
        <div>
          <label class="block font-semibold mb-1">ملاحظات أمر الشغل (اختياري)</label>
          <input
            v-model="form.notes"
            type="text"
            placeholder="شكوى العميل، ملاحظات الفني، تفاصيل الاستلام..."
            class="w-full px-3.5 py-2 rounded-xl border border-brand-gray/25 bg-brand-light/50 dark:bg-white/5 text-brand-dark dark:text-white text-xs focus:border-brand-accent transition-all"
          />
        </div>
        <div v-if="isEditing && editingJobWasPosted" class="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
          <label class="block font-semibold mb-1.5">سبب تعديل الفاتورة *</label>
          <textarea
            v-model.trim="form.revisionReason"
            required
            maxlength="500"
            rows="2"
            placeholder="مثال: عودة السيارة لنفس العطل، إضافة قطعة غيار، أو طلب العميل"
            class="w-full px-3 py-2 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark"
          ></textarea>
          <p class="mt-1 text-[10px] text-brand-gray">يتطلب التعديل المرحّل صلاحية مدير أو مسؤول، ويسجل في سجل التدقيق.</p>
          <div class="mt-2 rounded-lg bg-white/70 dark:bg-black/10 p-2 text-[11px]">
            <div>الإجمالي بعد التعديل: <strong>{{ computedTotalAmount.toLocaleString() }} ج.م</strong></div>
            <div>المدفوع المسجل: <strong>{{ editingJobOriginalPaid.toLocaleString() }} ج.م</strong></div>
            <div>المتبقي بعد التعديل: <strong>{{ revisionPreviewRemaining.toLocaleString() }} ج.م</strong></div>
            <div v-if="revisionPreviewDelta > 0" class="mt-1 font-bold text-amber-700 dark:text-amber-300">
              سيزيد رصيد الفاتورة {{ revisionPreviewDelta.toLocaleString() }} ج.م؛ يُحصّل من زر السداد المعتاد.
            </div>
            <div v-else-if="computedTotalAmount < editingJobOriginalTotal" class="mt-1 font-bold text-red-600">
              تخفيض قيمة الفاتورة يُسوى من مسار المرتجعات المعتمد، وليس بتعديل الدفعة السابقة.
            </div>
            <div v-else-if="revisionPreviewRemaining === 0" class="mt-1 font-bold text-emerald-700 dark:text-emerald-300">
              ستظل الفاتورة مسددة بالكامل.
            </div>
          </div>
        </div>
      </form>

      <template #footer="{ close }">
        <button
          type="button"
          @click="close"
          class="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white transition cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="submit"
          form="jobForm"
          :disabled="savingJob"
          class="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-accent hover:bg-brand-accent/90 text-brand-dark flex items-center gap-2 cursor-pointer shadow-sm transition-all disabled:opacity-50"
        >
          <RefreshCw v-if="savingJob" class="w-4 h-4 animate-spin" />
          <span>{{ isEditing ? 'حفظ التعديلات' : 'إنشاء أمر الشغل' }}</span>
        </button>
      </template>
    </OhdaModal>

    <!-- 2. Printable Invoice Modal using OhdaModal -->
    <OhdaModal
      :visible="showInvoiceModal"
      @close="showInvoiceModal = false"
      :title="`فاتورة أمر الشغل: ${targetJobForInvoice?.jobNumber || ''}`"
      description="معاينة وطباعة الفاتورة الضريبية أو إيصال الكاشير الحراري"
      :icon="Printer"
      max-width="max-w-2xl"
    >
      <div v-if="targetJobForInvoice" class="space-y-4">
        <!-- Toolbar: Switch between A4 & 80mm Receipt, Print Button -->
        <div class="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-white/10 print:hidden">
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="invoicePrintMode = 'a4'"
              class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border"
              :class="invoicePrintMode === 'a4' ? 'bg-brand-accent text-brand-dark border-brand-accent' : 'bg-gray-100 dark:bg-white/5 border-gray-200'"
            >
              فاتورة ضريبية A4
            </button>
            <button
              type="button"
              @click="invoicePrintMode = 'receipt'"
              class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border"
              :class="invoicePrintMode === 'receipt' ? 'bg-brand-accent text-brand-dark border-brand-accent' : 'bg-gray-100 dark:bg-white/5 border-gray-200'"
            >
              إيصال كاشير 80mm
            </button>
            <span class="mx-1 h-5 w-px bg-gray-200 dark:bg-white/10"></span>
            <select
              v-model="invoiceType"
              class="px-2.5 py-1.5 rounded-xl text-xs font-bold border border-gray-200 bg-gray-100 dark:bg-white/5 dark:border-white/10 cursor-pointer"
              title="نوع الفاتورة (حسب إعدادات كل نوع في صفحة إعدادات المركز)"
            >
              <option value="client">فاتورة العميل</option>
              <option value="company">فاتورة الشركة</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="sendWhatsAppInvoice(targetJobForInvoice)"
              class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border border-emerald-500/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 shadow-2xs active:scale-95"
              title="إرسال الفاتورة مع رابط PDF للعميل عبر واتساب"
            >
              <MessageCircle class="w-3.5 h-3.5" />
              <span>إرسال عبر واتساب</span>
            </button>
            <button
              type="button"
              @click="printDocument"
              class="px-3.5 py-1.5 rounded-xl bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
          </div>
        </div>

        <!-- Printable Invoice Area -->
        <div id="printableInvoiceArea" class="bg-white text-black p-6 rounded-2xl border border-gray-200 text-xs shadow-xs">
          <!-- Invoice Header -->
          <div class="flex justify-between items-start border-b pb-4 mb-4">
            <div>
              <h2 class="text-base font-bold text-gray-900">مركز الصيانة والعناية بالسيارات</h2>
              <p class="text-[11px] text-gray-500 mt-0.5">خدمات صيانة ميكانيكية، كهرباء، تغيير زيوت، وعناية شاملة</p>
            </div>
            <div class="text-end">
              <span class="font-mono font-bold text-sm block">{{ targetJobForInvoice.jobNumber }}</span>
              <span class="text-[10px] text-gray-400 block font-mono">{{ formatDateTime(targetJobForInvoice.insertDate) }}</span>
            </div>
          </div>

          <!-- Customer & Car Details -->
          <div class="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl mb-4 border border-gray-100 text-xs">
            <div>
              <span class="text-gray-400 block text-[10px]">العميل:</span>
              <span class="font-bold text-gray-800">{{ targetJobForInvoice.customerName }}</span>
              <span class="text-gray-500 font-mono text-[11px] block">{{ targetJobForInvoice.customerPhone || '—' }}</span>
              <span class="text-gray-400 text-[10px] block mt-1">الفني: {{ targetJobForInvoice.technicianName || '—' }}</span>
            </div>
            <div>
              <span class="text-gray-400 block text-[10px]">السيارة واللوحة:</span>
              <span class="font-bold text-gray-800 font-mono">{{ targetJobForInvoice.carPlate }}</span>
              <span class="text-gray-600 text-[11px] block">{{ targetJobForInvoice.carModel }}</span>
              <span v-if="targetJobForInvoice.carColor" class="text-gray-500 text-[10px] block">اللون: {{ targetJobForInvoice.carColor }}</span>
            </div>
            <div>
              <span class="text-gray-400 block text-[10px]">العداد والتواريخ:</span>
              <span class="font-bold text-gray-800 font-mono">{{ targetJobForInvoice.odometer ? Number(targetJobForInvoice.odometer).toLocaleString() + ' كم' : '—' }}</span>
              <span class="text-gray-500 text-[10px] block font-mono">دخول: {{ formatDateTime(targetJobForInvoice.insertDate) }}</span>
              <span v-if="targetJobForInvoice.closedDate" class="text-gray-500 text-[10px] block font-mono">خروج: {{ formatDateTime(targetJobForInvoice.closedDate) }}</span>
            </div>
          </div>

          <!-- Items Table -->
          <table class="w-full text-right text-xs border-collapse mb-4">
            <thead>
              <tr class="border-b border-gray-200 text-gray-500 text-[10px] font-bold">
                <th class="py-2 text-start">النوع</th>
                <th class="py-2 text-start">البند / البيان</th>
                <th class="py-2 text-center">الكمية</th>
                <th class="py-2 text-start">السعر</th>
                <th class="py-2 text-end">الإجمالي</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <!-- Services & External Work -->
              <tr v-for="s in targetJobForInvoice.services" :key="'s-' + s.id">
                <td class="py-2 font-medium">
                  <span v-if="isExternalWork(s)" class="text-amber-600 font-bold">أعمال خارجية</span>
                  <span v-else>خدمة ومصنعية</span>
                </td>
                <td class="py-2 font-medium">
                  {{ s.serviceName }}
                  <span v-if="s.notes" class="text-gray-500 text-[10px] block font-normal">({{ s.notes }})</span>
                </td>
                <td class="py-2 text-center font-mono">1</td>
                <td class="py-2 font-mono">{{ Number(s.price).toLocaleString() }} ج.م</td>
                <td class="py-2 text-end font-mono font-bold">{{ Number(s.price).toLocaleString() }} ج.م</td>
              </tr>

              <!-- Default "أعمال خارجية" row if none added to jobcard -->
              <tr v-if="!targetJobForInvoice.services?.some(s => isExternalWork(s))" class="text-gray-400">
                <td class="py-2 font-medium">أعمال خارجية</td>
                <td class="py-2">أعمال خارجية (لا يوجد أعمال خارجية منفذة)</td>
                <td class="py-2 text-center font-mono">—</td>
                <td class="py-2 font-mono">0.00 ج.م</td>
                <td class="py-2 text-end font-mono font-bold">0.00 ج.م</td>
              </tr>

              <!-- Products: Spare parts & Oils -->
              <tr v-for="p in targetJobForInvoice.products" :key="'p-' + p.id">
                <td class="py-2 font-medium">
                  <span v-if="(p.productName || '').includes('زيت') || (p.productName || '').includes('شحم') || (p.productName || '').toLowerCase().includes('oil')" class="text-blue-600">
                    زيوت وشحوم
                  </span>
                  <span v-else>قطع غيار</span>
                </td>
                <td class="py-2 font-medium">{{ p.productName }}</td>
                <td class="py-2 text-center font-mono">{{ p.quantity }}</td>
                <td class="py-2 font-mono">{{ Number(p.unitPrice).toLocaleString() }} ج.م</td>
                <td class="py-2 text-end font-mono font-bold">{{ ((p.quantity || 0) * (p.unitPrice || 0)).toLocaleString() }} ج.م</td>
              </tr>
            </tbody>
          </table>

          <!-- Financial Summary -->
          <div class="border-t pt-3 space-y-1.5 text-xs font-mono">
            <div class="flex justify-between">
              <span class="text-gray-500">الإجمالي الأصلي:</span>
              <span class="font-bold">{{ targetJobForInvoice.totalAmount.toLocaleString() }} ج.م</span>
            </div>
            <div v-if="targetJobForInvoice.returnedAmount > 0" class="flex justify-between text-purple-600">
              <span>إجمالي المرتجعات / إشعار دائن:</span>
              <span class="font-bold">- {{ targetJobForInvoice.returnedAmount.toLocaleString() }} ج.م</span>
            </div>
            <div v-if="targetJobForInvoice.returnedAmount > 0" class="flex justify-between font-extrabold border-t pt-1">
              <span>الصافي بعد المرتجع:</span>
              <span>{{ Math.max(0, targetJobForInvoice.totalAmount - targetJobForInvoice.returnedAmount).toLocaleString() }} ج.م</span>
            </div>
            <div class="flex justify-between text-emerald-600">
              <span>المدفوع:</span>
              <span class="font-bold">{{ targetJobForInvoice.paidAmount.toLocaleString() }} ج.م</span>
            </div>
            <div v-if="targetJobForInvoice.remainingBalance > 0" class="flex justify-between text-red-500 font-bold border-t pt-1">
              <span>المتبقي المطلوب:</span>
              <span>{{ targetJobForInvoice.remainingBalance.toLocaleString() }} ج.م</span>
            </div>
          </div>

          <!-- Invoice QR Code -->
          <div v-if="targetJobForInvoice.documentToken" class="mt-4 pt-3 border-t border-dashed border-gray-300 flex items-center justify-between gap-3">
            <div class="text-[10px] text-gray-500">
              <p class="font-bold text-gray-700">رمز التحقق والمرتجع السريع (QR)</p>
              <p>امسح الرمز ضوئياً للتحقق من الفاتورة أو إجراء مرتجع سريع داخل الفرع.</p>
            </div>
            <QrCodeCanvas :value="targetJobForInvoice.documentToken" :size="76" />
          </div>
        </div>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          @click="close"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-light dark:bg-white/5 text-brand-dark dark:text-white border border-brand-gray/20 cursor-pointer"
        >
          إغلاق
        </button>
        <button
          type="button"
          @click="downloadServerPdf(`/api/ReportsPdf/jobcard/${targetJobForInvoice?.id}?paperSize=${invoicePrintMode === 'receipt' ? 'Thermal80mm' : 'A4'}&invoiceType=${invoiceType}`, `JobCard_${targetJobForInvoice?.jobNumber || 'invoice'}.pdf`)"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 flex items-center gap-1.5 cursor-pointer"
        >
          <Download class="w-4 h-4" />
          <span>تنزيل PDF</span>
        </button>
        <button
          type="button"
          @click="triggerPrint"
          class="px-5 py-2 rounded-xl text-xs font-bold bg-brand-accent text-brand-dark flex items-center gap-2 cursor-pointer shadow-sm hover:bg-brand-accent/90"
        >
          <Printer class="w-4 h-4" />
          <span>طباعة الفاتورة</span>
        </button>
      </template>
    </OhdaModal>

    <!-- 3. Payment Modal using OhdaModal -->
    <OhdaModal
      :visible="showPaymentModal"
      @close="showPaymentModal = false"
      title="تسجيل دفعة سداد جديدة"
      description="تسجيل سداد نقدي أو بنكي وتحديث رصيد العميل فوراً"
      :icon="Coins"
      max-width="max-w-md"
    >
      <div v-if="targetJobForPayment" class="space-y-4 text-xs">
        <div class="p-3 bg-brand-light/60 dark:bg-white/5 rounded-2xl border border-brand-gray/10 flex items-center justify-between">
          <div>
            <span class="font-bold text-brand-dark dark:text-white block">{{ targetJobForPayment.customerName }}</span>
            <span class="text-[10px] text-brand-accent font-mono">{{ targetJobForPayment.jobNumber }} ({{ targetJobForPayment.carPlate }})</span>
          </div>
          <div class="text-end">
            <span class="text-[10px] text-gray-400 block">المتبقي المطلوب:</span>
            <span class="font-mono font-bold text-sm text-red-500">{{ targetJobForPayment.remainingBalance.toLocaleString() }} ج.م</span>
          </div>
        </div>

        <div>
          <label class="block font-semibold mb-1.5">المبلغ المدفوع (ج.م) <span class="text-red-500">*</span></label>
          <input
            v-model.number="paymentForm.amount"
            type="number"
            step="any"
            min="1"
            :max="targetJobForPayment.remainingBalance"
            class="w-full px-3.5 py-2.5 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs font-mono font-bold text-emerald-600 focus:border-brand-accent transition-all"
            autofocus
          />
        </div>

        <!-- Multi Payment Method & Split Distribution -->
        <MultiPaymentMethodSelector
          v-model="paymentForm.splits"
          :total-amount="paymentForm.amount || 0"
          @update:valid="isPaymentSplitValid = $event"
        />

        <div>
          <label class="block font-semibold mb-1.5">رقم الإيصال / الحوالة (اختياري)</label>
          <input
            v-model="paymentForm.reference"
            type="text"
            placeholder="مثال: رقم مرجع إنستاباي، إيصال ماكينة الفيزا..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs text-brand-dark dark:text-white focus:border-brand-accent transition-all"
          />
        </div>

        <div>
          <label class="block font-semibold mb-1.5">ملاحظات (اختياري)</label>
          <input
            v-model="paymentForm.notes"
            type="text"
            placeholder="أي تفاصيل حول السداد..."
            class="w-full px-3.5 py-2.5 rounded-xl border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs text-brand-dark dark:text-white focus:border-brand-accent transition-all"
          />
        </div>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          @click="close"
          class="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          @click="submitPayment"
          :disabled="savingPayment"
          class="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
        >
          <RefreshCw v-if="savingPayment" class="w-4 h-4 animate-spin" />
          <span>تأكيد السداد</span>
        </button>
      </template>
    </OhdaModal>

    <OhdaModal
      :visible="showCustomerDetailsModal"
      @close="showCustomerDetailsModal = false"
      title="تعديل بيانات العميل في الفاتورة"
      description="يُحدّث هذا بيانات العميل والسيارة الظاهرة على هذه الفاتورة فقط؛ لا يغيّر البنود أو المبالغ أو المخزون."
      :icon="User"
      max-width="max-w-2xl"
    >
      <form class="space-y-4 text-xs" @submit.prevent="saveCustomerDetails">
        <div v-if="customerDetailsJob" class="rounded-xl border border-brand-gray/15 bg-brand-light/50 dark:bg-white/5 p-3">
          <div class="font-bold">{{ customerDetailsJob.jobNumber }} · {{ customerDetailsJob.statusText }}</div>
          <div class="mt-1 text-brand-gray">التاريخ: {{ formatDateTime(customerDetailsJob.closedDate || customerDetailsJob.insertDate) }}</div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="space-y-1">
            <span class="font-semibold">اسم العميل *</span>
            <input v-model.trim="customerDetailsForm.customerName" required maxlength="150" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2" />
          </label>
          <label class="space-y-1">
            <span class="font-semibold">رقم الهاتف</span>
            <input v-model.trim="customerDetailsForm.customerPhone" maxlength="50" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2" />
          </label>
          <label class="space-y-1">
            <span class="font-semibold">رقم اللوحة *</span>
            <input v-model.trim="customerDetailsForm.carPlate" required maxlength="50" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2" />
          </label>
          <label class="space-y-1">
            <span class="font-semibold">موديل السيارة</span>
            <input v-model.trim="customerDetailsForm.carModel" maxlength="100" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2" />
          </label>
          <label class="space-y-1">
            <span class="font-semibold">قراءة العداد</span>
            <input v-model.number="customerDetailsForm.odometer" type="number" min="0" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2" />
          </label>
          <label class="space-y-1 sm:col-span-2">
            <span class="font-semibold">سبب التعديل *</span>
            <textarea v-model.trim="customerDetailsForm.reason" required maxlength="500" rows="2" placeholder="مثال: تصحيح رقم الهاتف بطلب العميل" class="w-full rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark px-3 py-2"></textarea>
          </label>
        </div>
      </form>
      <template #footer="{ close }">
        <button type="button" @click="close" class="rounded-xl border border-brand-gray/20 px-4 py-2 text-xs font-bold">إلغاء</button>
        <button type="button" @click="saveCustomerDetails" :disabled="savingCustomerDetails" class="rounded-xl bg-brand-accent px-5 py-2 text-xs font-bold text-brand-dark disabled:opacity-50">
          {{ savingCustomerDetails ? 'جارٍ الحفظ...' : 'حفظ بيانات العميل' }}
        </button>
      </template>
    </OhdaModal>

    <!-- 5. Batch Invoices Import Modal -->
    <InvoiceBatchImportModal
      :visible="showBatchImportModal"
      @update:visible="showBatchImportModal = $event"
      @close="showBatchImportModal = false"
      @imported="onInvoicesBatchImported"
    />

    <!-- 6. Blank Workshop Job Order Sheet Modal -->
    <OhdaModal
      :visible="showBlankJobOrderModal"
      @close="showBlankJobOrderModal = false"
      title="طباعة نموذج أمر شغل الورشة (فارغ للفني)"
      description="اختر العميل والسيارة لطباعة أو تنزيل استمارة أمر الشغل الفارغة (Excel / طباعة) ليكتب بها المهندس أو الفني الأعطال وقطع الغيار"
      :icon="ClipboardList"
      max-width="max-w-2xl"
    >
      <div class="space-y-4 text-xs">
        <!-- Client & Vehicle Picker -->
        <div class="p-3.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-brand-dark dark:text-white mb-1">اختيار العميل</label>
              <SearchableDropdown
                v-model="blankJobForm.selectedClientId"
                :options="blankJobClientOptions"
                label-key="name"
                value-key="id"
                secondary-key="phone"
                :filter-keys="['name', 'phone', 'plateSearch']"
                placeholder="-- ابحث واختر العميل --"
                search-placeholder="ابحث باسم العميل أو الهاتف أو اللوحة..."
                @change="onBlankOrderClientSelected"
              />
            </div>

            <div>
              <label class="block font-bold text-brand-dark dark:text-white mb-1">اختيار سيارة العميل</label>
              <select
                v-model="blankJobForm.selectedVehicleId"
                @change="onBlankOrderVehicleSelected"
                class="w-full px-3 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
                :disabled="!selectedBlankClientVehicles.length"
              >
                <option :value="null">
                  {{ selectedBlankClientVehicles.length ? '-- اختر سيارة من سيارات العميل --' : 'لا توجد سيارات مسجلة (أو أدخل يدوياً)' }}
                </option>
                <option v-for="v in selectedBlankClientVehicles" :key="v.id" :value="v.id">
                  {{ v.plateNumber }} — {{ [v.brandName || v.brand, v.model, v.year].filter(Boolean).join(' ') }}
                </option>
              </select>
            </div>
          </div>
        </div>

        <!-- Editable Sheet Header Fields -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label class="block font-semibold text-brand-gray mb-1">JOB NO.</label>
            <input
              v-model="blankJobForm.jobNumber"
              type="text"
              placeholder="مثال: JOB-2612-0001"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">INV NO.</label>
            <input
              v-model="blankJobForm.invNumber"
              type="text"
              placeholder="رقم الفاتورة"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">CODE</label>
            <input
              v-model="blankJobForm.clientCode"
              type="text"
              placeholder="كود العميل"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">عدد الصفوف الفارغة</label>
            <input
              v-model.number="blankJobForm.rowCount"
              type="number"
              min="8"
              max="30"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-brand-gray mb-1">الاسم</label>
            <input
              v-model="blankJobForm.clientName"
              type="text"
              placeholder="اسم العميل"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">رقم اللوحات</label>
            <input
              v-model="blankJobForm.plateNumber"
              type="text"
              placeholder="رقم اللوحة"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">قراءة العداد</label>
            <input
              v-model="blankJobForm.odometer"
              type="number"
              placeholder="كم"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label class="block font-semibold text-brand-gray mb-1">الماركة</label>
            <input
              v-model="blankJobForm.brand"
              type="text"
              placeholder="مثال: تويوتا"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">الموديل</label>
            <input
              v-model="blankJobForm.model"
              type="text"
              placeholder="مثال: كورولا"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">سنة الصنع</label>
            <input
              v-model="blankJobForm.year"
              type="text"
              placeholder="مثال: 2020"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark font-mono text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">اللون</label>
            <input
              v-model="blankJobForm.color"
              type="text"
              placeholder="اللون"
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-brand-gray mb-1">شكوى العميل</label>
            <textarea
              v-model="blankJobForm.complaint"
              rows="2"
              placeholder="اختياري: شكوى العميل عند الدخول..."
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            ></textarea>
          </div>
          <div>
            <label class="block font-semibold text-brand-gray mb-1">التشخيص المبدئي</label>
            <textarea
              v-model="blankJobForm.initialDiagnosis"
              rows="2"
              placeholder="اختياري: التشخيص المبدئي..."
              class="w-full px-2.5 py-1.5 rounded-lg border border-brand-gray/25 bg-white dark:bg-brand-dark text-xs focus:border-brand-accent focus:outline-none"
            ></textarea>
          </div>
        </div>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          @click="close"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-brand-light dark:bg-white/5 text-brand-dark dark:text-white border border-brand-gray/20 cursor-pointer"
        >
          إغلاق
        </button>
        <button
          type="button"
          @click="downloadBlankJobOrderExcel"
          class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer"
        >
          <FileSpreadsheet class="w-4 h-4" />
          <span>تنزيل Excel</span>
        </button>
        <button
          type="button"
          @click="printBlankJobOrder"
          class="px-5 py-2 rounded-xl text-xs font-bold bg-brand-accent hover:bg-brand-accent/90 text-brand-dark flex items-center gap-2 cursor-pointer shadow-sm"
        >
          <Printer class="w-4 h-4" />
          <span>طباعة أمر الشغل</span>
        </button>
      </template>
    </OhdaModal>

    <!-- Vehicle & Client History Modal -->
    <VehicleHistoryModal
      v-model:visible="showJobHistoryModal"
      :vehicle-id="activeHistoryVehicleId"
      :vehicle-data="activeHistoryVehicleData"
      :fallback-visits="activeHistoryFallbackVisits"
      @close="showJobHistoryModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useOhdaJobCardStore } from "../stores/useOhdaJobCardStore";
import { useOhdaServiceStore } from "../stores/useOhdaServiceStore";
import { useOhdaInventoryStore } from "../stores/useOhdaInventoryStore";
import { useOhdaClientStore } from "../stores/useOhdaClientStore";
import { useOhdaAuthStore } from "../stores/useOhdaAuthStore";
import { useOhdaFinanceStore } from "../stores/useOhdaFinanceStore";
import { useToastStore } from "@/stores/toastStore";
import apiClient from "@/utilities/apiClient";
import OhdaDataTable from "../components/OhdaDataTable.vue";
import OhdaModal from "../components/OhdaModal.vue";
import InvoiceBatchImportModal from "../components/InvoiceBatchImportModal.vue";
import MultiPaymentMethodSelector from "../components/MultiPaymentMethodSelector.vue";
import VehicleHistoryModal from "../components/VehicleHistoryModal.vue";
import QrCodeCanvas from "../components/QrCodeCanvas.vue";
import { downloadServerPdf, printServerPdf } from "../utils/pdfHelper";
import { buildBlankJobOrderHtml, printHtmlDocument, downloadExcelHtml } from "../utils/printHelper";
import SearchableDropdown from "@/components/SearchableDropdown.vue";
import searchField from "@/components/searchField.vue";
import LoadingSkeleton from "@/components/LoadingSkeleton.vue";
import { exportToExcelCsv } from "../utils/excelHelper";
import { filterPhone, isValidPhone, allowOnlyNumbers } from "@/utilities/validations";

import {
  FileText,
  ClipboardList,
  Plus,
  Edit,
  Clock,
  CheckCircle,
  AlertCircle,
  Check,
  Car,
  User,
  Wrench,
  Package,
  Printer,
  Coins,
  RefreshCw,
  Download,
  MessageCircle,
  ExternalLink,
  FileSpreadsheet,
  History,
  X,
} from "lucide-vue-next";

const popularCarBrands = [
  "تويوتا",
  "هيونداي",
  "نيسان",
  "كيا",
  "ميتسوبيشي",
  "شيفروليه",
  "مرسيدس",
  "بي إم دبليو",
  "شيري",
  "إم جي",
  "رينو",
  "فيات",
  "بيجو",
  "فورد",
  "جيب",
  "فولكس فاجن",
  "سوزوكي",
  "هوندا",
  "مازدا",
  "سكودا",
  "أوبل",
  "سوبارو",
  "جيلي",
  "هافال"
];

const jobStore = useOhdaJobCardStore();
const serviceStore = useOhdaServiceStore();
const inventoryStore = useOhdaInventoryStore();
const clientStore = useOhdaClientStore();
const authStore = useOhdaAuthStore();
const toastStore = useToastStore();
const financeStore = useOhdaFinanceStore();
const drawerChecked = ref(false);

// Blank Workshop Job Order Sheet State
const showBlankJobOrderModal = ref(false);
const blankJobForm = ref({
  selectedClientId: null,
  selectedVehicleId: null,
  jobNumber: "",
  invNumber: "",
  clientCode: "",
  clientName: "",
  brand: "",
  model: "",
  year: "",
  plateNumber: "",
  odometer: "",
  color: "",
  complaint: "",
  initialDiagnosis: "",
  rowCount: 16
});
const form = ref({
  customerName: "",
  customerPhone: "",
  carPlate: "",
  carType: "سيدان",
  carModel: "",
  odometer: null,
  isCompany: false,
  discount: 0,
  tax: 0,
  revisionReason: "",
  initialPaidAmount: 0,
  paymentMethod: 1,
  notes: "",
  services: [],
  products: []
});
const blankJobClientOptions = computed(() => {
  return (clientStore.clients || []).map(c => ({
    ...c,
    plateSearch: (c.vehicles || []).map(v => v.plateNumber).join(" ")
  }));
});

const selectedBlankClientVehicles = computed(() => {
  if (!blankJobForm.value.selectedClientId) return [];
  const client = (clientStore.clients || []).find(c => c.id === blankJobForm.value.selectedClientId);
  return client?.vehicles || [];
});

const route = useRoute();
const { t } = useI18n();
const searchQuery = ref("");
const statusFilter = ref(null);
const unpaidOnly = ref(false);
const invoiceYearFilter = ref("");
const invoiceMonthFilter = ref("");
const invoiceDayFilter = ref("");
const savingStatusJobId = ref(null);
const showReopenStatusModal = ref(false);
const pendingStatusChange = ref(null);
const reopenStatusReason = ref("");

const paymentMethodOptions = [
  { value: 1, label: "نقدي (كاش)" },
  { value: 2, label: "بطاقة بنكية (فيزا / ماستركارد)" },
  { value: 3, label: "إنستاباي / محفظة إلكترونية" },
  { value: 4, label: "تحويل بنكي" },
  { value: 5, label: "أخرى" }
];

const jobColumns = [
  { field: "jobNumber", header: "رقم الأمر", sortable: true, width: "13%" },
  { field: "customerName", header: "العميل", sortable: true, width: "16%" },
  { field: "carPlate", header: "بيانات السيارة", sortable: true, width: "16%" },
  { field: "items", header: "البنود", align: "center", width: "10%" },
  { field: "totalAmount", header: "الإجمالي", sortable: true, width: "12%" },
  { field: "payment", header: "السداد", width: "15%" },
  { field: "status", header: "الحالة", align: "center", sortable: true, width: "10%" },
  { field: "actions", header: "الإجراءات", align: "center", width: "16%" }
];

// Add/Edit State
const showJobModal = ref(false);
const showBatchImportModal = ref(false);
const useInventoryParts = ref(false);
const isEditing = ref(false);
const editingJobId = ref(null);
const editingJobNumber = ref("");
const editingJobWasPosted = ref(false);
const editingJobOriginalTotal = ref(0);
const editingJobOriginalPaid = ref(0);
const savingJob = ref(false);

// Car & Client History Modal + Create/Edit Inline History State
const showJobHistoryModal = ref(false);
const activeHistoryVehicleId = ref(null);
const activeHistoryVehicleData = ref(null);
const activeHistoryFallbackVisits = ref([]);

const formPlateLookup = ref(null);
const formHistoryLoading = ref(false);
const showFormInlineHistory = ref(true);
let plateLookupTimer = null;

function normalizePlateKey(plate) {
  return (plate || "").replace(/\s+/g, "").toLowerCase();
}

function getMatchingVisitsForJobOrForm({ clientId = null, plateNumber = "", customerName = "", customerPhone = "" }, excludeJobId = null) {
  const normPlate = normalizePlateKey(plateNumber);
  const normPhone = (customerPhone || "").trim();
  const normName = (customerName || "").trim().toLowerCase();

  return (jobStore.jobs || [])
    .filter(j => {
      if (!j || (excludeJobId && j.id === excludeJobId)) return false;
      if (clientId && j.clientId && j.clientId === clientId) return true;
      const jPlate = normalizePlateKey(j.carPlate);
      if (normPlate && normPlate !== "—" && jPlate && jPlate === normPlate) return true;
      if (normPhone && normPhone.length >= 6 && j.customerPhone && j.customerPhone.trim() === normPhone) return true;
      if (normName && normName.length >= 3 && j.customerName && j.customerName.trim().toLowerCase() === normName) return true;
      return false;
    })
    .sort((a, b) => new Date(b.closedDate || b.insertDate || 0) - new Date(a.closedDate || a.insertDate || 0));
}

function getJobVisitsCount(job) {
  if (!job) return 0;
  return getMatchingVisitsForJobOrForm({
    clientId: job.clientId,
    plateNumber: job.carPlate,
    customerName: job.customerName,
    customerPhone: job.customerPhone
  }).length;
}

function openJobHistoryModal(job) {
  if (!job) return;
  activeHistoryVehicleId.value = job.vehicleId || null;
  activeHistoryVehicleData.value = {
    plateNumber: job.carPlate || "",
    model: job.carModel || "",
    clientName: job.customerName || "",
    clientPhone: job.customerPhone || ""
  };
  activeHistoryFallbackVisits.value = getMatchingVisitsForJobOrForm({
    clientId: job.clientId,
    plateNumber: job.carPlate,
    customerName: job.customerName,
    customerPhone: job.customerPhone
  });
  showJobHistoryModal.value = true;
}

async function runFormPlateLookup(plateRaw) {
  const plate = (plateRaw || "").trim();
  if (!plate || plate.length < 2 || plate === "—") {
    formPlateLookup.value = null;
    return;
  }
  formHistoryLoading.value = true;
  try {
    const res = await apiClient.get(`/api/Clients/vehicles/by-plate/${encodeURIComponent(plate)}/lookup`);
    const data = res.data?.singleObject || res.data;
    if (data && data.found) {
      formPlateLookup.value = data;
      if (!isEditing.value) {
        if (!form.value.customerName && data.client?.name) form.value.customerName = data.client.name;
        if (!form.value.customerPhone && data.client?.phone) form.value.customerPhone = data.client.phone;
        if (!form.value.carModel && (data.vehicle?.model || data.client?.carModel)) {
          form.value.carModel = [data.vehicle?.brand, data.vehicle?.model || data.client?.carModel].filter(Boolean).join(" ").trim();
        }
      }
    } else {
      formPlateLookup.value = null;
    }
  } catch {
    formPlateLookup.value = null;
  } finally {
    formHistoryLoading.value = false;
  }
}

watch(
  () => form.value?.carPlate,
  (newPlate) => {
    if (!showJobModal.value) return;
    if (plateLookupTimer) clearTimeout(plateLookupTimer);
    plateLookupTimer = setTimeout(() => {
      runFormPlateLookup(newPlate);
    }, 450);
  }
);

const formHistoryVisits = computed(() => {
  const apiVisits = (formPlateLookup.value?.lastVisits || []).map(v => ({
    id: v.id,
    jobNumber: v.jobNumber,
    date: v.date,
    odometer: v.odometer,
    totalAmount: v.amount ?? 0,
    isHistorical: !!v.isHistorical,
    services: v.services || [],
    products: v.products || [],
    notes: v.notes || ""
  }));

  const localVisits = getMatchingVisitsForJobOrForm({
    plateNumber: form.value.carPlate,
    customerName: form.value.customerName,
    customerPhone: form.value.customerPhone
  }, isEditing.value ? editingJobId.value : null);

  const merged = [];
  const seen = new Set();
  for (const v of [...apiVisits, ...localVisits]) {
    if (isEditing.value && editingJobId.value && v.id === editingJobId.value) continue;
    const key = v.jobNumber || String(v.id);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      id: v.id,
      jobNumber: v.jobNumber,
      date: v.date || v.closedDate || v.insertDate,
      odometer: v.odometer,
      totalAmount: v.totalAmount ?? v.amount ?? 0,
      isHistorical: !!v.isHistorical,
      services: v.services || [],
      products: v.products || [],
      notes: v.notes || ""
    });
  }
  return merged.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
});

const formLastMileage = computed(() => {
  if (formPlateLookup.value?.lastOdometer) return formPlateLookup.value.lastOdometer;
  if (formPlateLookup.value?.vehicle?.currentMileage) return formPlateLookup.value.vehicle.currentMileage;
  const maxLocal = formHistoryVisits.value.reduce((m, v) => Math.max(m, Number(v.odometer) || 0), 0);
  return maxLocal || null;
});

function openFormHistoryModal() {
  activeHistoryVehicleId.value = formPlateLookup.value?.vehicle?.id || null;
  activeHistoryVehicleData.value = {
    plateNumber: form.value.carPlate || formPlateLookup.value?.vehicle?.plateNumber || "",
    model: form.value.carModel || formPlateLookup.value?.vehicle?.model || "",
    clientName: form.value.customerName || formPlateLookup.value?.client?.name || "",
    clientPhone: form.value.customerPhone || formPlateLookup.value?.client?.phone || ""
  };
  activeHistoryFallbackVisits.value = formHistoryVisits.value;
  showJobHistoryModal.value = true;
}

function formatDateShort(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "—";
  }
}

function formatVisitSummary(v) {
  const svcs = (v.services || []).map(s => typeof s === "string" ? s : s.serviceName).filter(Boolean);
  const parts = (v.products || []).map(p => typeof p === "string" ? p : p.productName).filter(Boolean);
  const combined = [...svcs, ...parts].join(" • ");
  return combined || v.notes || "صيانة وفحص";
}



// Invoice Modal State
const showInvoiceModal = ref(false);
const targetJobForInvoice = ref(null);
const invoicePrintMode = ref("a4"); // "a4" or "receipt"
const invoiceType = ref("client"); // "client" or "company" — print profile from branch settings
const showCustomerDetailsModal = ref(false);
const customerDetailsJob = ref(null);
const savingCustomerDetails = ref(false);
const customerDetailsForm = ref({
  customerName: "",
  customerPhone: "",
  carPlate: "",
  carModel: "",
  odometer: null,
  reason: ""
});

// Payment Modal State
const showPaymentModal = ref(false);
const targetJobForPayment = ref(null);
const savingPayment = ref(false);
const isPaymentSplitValid = ref(true);
const paymentForm = ref({
  amount: 0,
  paymentMethod: 1,
  splits: [],
  reference: "",
  notes: ""
});

// Delete Modal State

function applyJobRouteFilter() {
  const q = typeof route.query.search === "string" ? route.query.search.trim() : "";
  if (q) {
    statusFilter.value = null;
    searchQuery.value = q;
  }
}

watch(
  () => [route.query.search, route.query.id],
  () => applyJobRouteFilter(),
  { immediate: true }
);

onMounted(async () => {
  applyJobRouteFilter();
  await Promise.all([
    jobStore.fetchJobs(),
    serviceStore.fetchServices(),
    inventoryStore.fetchProducts(),
    clientStore.fetchClients(),
    financeStore.fetchCurrentDrawerSession()
  ]);
  drawerChecked.value = true;
});

const unpaidJobCount = computed(() => (jobStore.jobs || []).filter(j => Number(j.remainingBalance) > 0 && j.status !== 4).length);

const filteredJobs = computed(() => {
  let list = jobStore.jobs || [];

  if (statusFilter.value !== null) {
    list = list.filter(j => j.status === statusFilter.value);
  }
  if (unpaidOnly.value) {
    list = list.filter(j => Number(j.remainingBalance) > 0 && j.status !== 4);
  }

  if (searchQuery.value && searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(j =>
      (j.jobNumber && j.jobNumber.toLowerCase().includes(q)) ||
      (j.customerName && j.customerName.toLowerCase().includes(q)) ||
      (j.customerPhone && j.customerPhone.toLowerCase().includes(q)) ||
      (j.carPlate && j.carPlate.toLowerCase().includes(q)) ||
      (j.carModel && j.carModel.toLowerCase().includes(q))
    );
  }

  if (invoiceYearFilter.value || invoiceMonthFilter.value || invoiceDayFilter.value) {
    list = list.filter(job => {
      const parts = getInvoiceDateParts(job);
      if (!parts) return false;
      return (!invoiceYearFilter.value || parts.year === Number(invoiceYearFilter.value)) &&
        (!invoiceMonthFilter.value || parts.month === Number(invoiceMonthFilter.value)) &&
        (!invoiceDayFilter.value || parts.day === Number(invoiceDayFilter.value));
    });
  }

  return list;
});

const invoiceYears = computed(() => [...new Set(
  (jobStore.jobs || [])
    .map(getInvoiceDateParts)
    .filter(Boolean)
    .map(parts => parts.year)
)].sort((a, b) => b - a));

const invoiceMonths = computed(() => {
  const months = [...new Set(
    (jobStore.jobs || [])
      .map(getInvoiceDateParts)
      .filter(parts => parts && (!invoiceYearFilter.value || parts.year === Number(invoiceYearFilter.value)))
      .map(parts => parts.month)
  )].sort((a, b) => a - b);

  return months.map(month => ({
    value: month,
    label: new Intl.DateTimeFormat("ar-EG", { month: "long", timeZone: "UTC" })
      .format(new Date(Date.UTC(2020, month - 1, 15)))
  }));
});

const invoiceDays = computed(() => [...new Set(
  (jobStore.jobs || [])
    .map(getInvoiceDateParts)
    .filter(parts =>
      parts &&
      (!invoiceYearFilter.value || parts.year === Number(invoiceYearFilter.value)) &&
      (!invoiceMonthFilter.value || parts.month === Number(invoiceMonthFilter.value))
    )
    .map(parts => parts.day)
)].sort((a, b) => a - b));

watch(invoiceYearFilter, () => {
  invoiceMonthFilter.value = "";
  invoiceDayFilter.value = "";
});

watch(invoiceMonthFilter, () => {
  invoiceDayFilter.value = "";
});

function clearInvoiceDateFilters() {
  invoiceYearFilter.value = "";
  invoiceMonthFilter.value = "";
  invoiceDayFilter.value = "";
}

function getInvoiceDateParts(job) {
  const rawDate = job?.closedDate || job?.insertDate;
  if (!rawDate) return null;

  const rawText = String(rawDate);
  const localDate = rawText.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/);
  if (localDate) {
    return {
      year: Number(localDate[1]),
      month: Number(localDate[2]),
      day: Number(localDate[3])
    };
  }

  const date = new Date(rawText);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "numeric",
    day: "numeric"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day)
  };
}

function onCustomerNameInput() {
  const name = (form.value.customerName || "").toLowerCase();
  if (!form.value.isCompany && /شرك|مؤسس|سياح|مقاول|تجارة|توكيل|نقل/.test(name)) {
    form.value.isCompany = true;
  }
}

const computedSubTotal = computed(() => {
  const sTotal = form.value.services.reduce((acc, s) => acc + (Number(s.price) || 0), 0);
  const pTotal = form.value.products.reduce((acc, p) => acc + ((Number(p.quantity) || 0) * (Number(p.unitPrice) || 0)), 0);
  return sTotal + pTotal;
});

const computedTax = computed(() => {
  if (!form.value.isCompany) return Number(form.value.tax) || 0;
  const taxable = Math.max(0, computedSubTotal.value - (Number(form.value.discount) || 0));
  return Math.round(taxable * 0.14 * 100) / 100;
});

const computedTotalAmount = computed(() => {
  const tax = form.value.isCompany ? computedTax.value : (Number(form.value.tax) || 0);
  return Math.max(0, computedSubTotal.value - (Number(form.value.discount) || 0) + tax);
});
const revisionPreviewDelta = computed(() => Math.max(0, computedTotalAmount.value - editingJobOriginalTotal.value));
const revisionPreviewRemaining = computed(() => Math.max(0, computedTotalAmount.value - editingJobOriginalPaid.value));

function getStatusBadgeClass(status) {
  switch (status) {
    case 1:
      return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25";
    case 2:
      return "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/25";
    case 3:
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25";
    case 4:
      return "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/25";
    default:
      return "bg-slate-500/15 text-slate-700 border border-slate-500/25";
  }
}

function formatDateTime(dtStr) {
  if (!dtStr) return "-";
  try {
    const rawText = String(dtStr);
    const localDate = rawText.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/);
    const hasTime = Boolean(localDate?.[4]);
    const d = localDate
      ? new Date(Date.UTC(
          Number(localDate[1]),
          Number(localDate[2]) - 1,
          Number(localDate[3]),
          Number(localDate[4] || 0),
          Number(localDate[5] || 0),
          Number(localDate[6] || 0)
        ))
      : new Date(rawText);

    if (Number.isNaN(d.getTime())) return dtStr;
    const formatOptions = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    };
    if (!hasTime && localDate) {
      delete formatOptions.hour;
      delete formatOptions.minute;
    }

    return d.toLocaleString("ar-EG", {
      ...formatOptions,
      timeZone: localDate ? "UTC" : "Africa/Cairo"
    });
  } catch {
    return dtStr;
  }
}

async function onInvoicesBatchImported() {
  await jobStore.fetchJobs();
}

function openCustomerDetailsModal(job) {
  customerDetailsJob.value = job;
  customerDetailsForm.value = {
    customerName: job.customerName || "",
    customerPhone: job.customerPhone || "",
    carPlate: job.carPlate || "",
    carModel: job.carModel || "",
    odometer: job.odometer ?? null,
    reason: ""
  };
  showCustomerDetailsModal.value = true;
}

async function saveCustomerDetails() {
  if (!customerDetailsJob.value || !customerDetailsForm.value.customerName.trim() ||
      !customerDetailsForm.value.carPlate.trim() || !customerDetailsForm.value.reason.trim()) {
    toastStore.addErrorToast("اسم العميل ورقم اللوحة وسبب التعديل مطلوبة.");
    return;
  }

  savingCustomerDetails.value = true;
  try {
    const result = await jobStore.updateCustomerDetails(customerDetailsJob.value.id, customerDetailsForm.value);
    if (!result.success) {
      toastStore.addErrorToast(result.message);
      return;
    }

    toastStore.addSuccessToast(result.message);
    showCustomerDetailsModal.value = false;
    customerDetailsJob.value = null;
  } finally {
    savingCustomerDetails.value = false;
  }
}

// Modal open
function openCreateModal() {
  isEditing.value = false;
  editingJobId.value = null;
  editingJobWasPosted.value = false;
  editingJobOriginalTotal.value = 0;
  editingJobOriginalPaid.value = 0;
  useInventoryParts.value = (inventoryStore.products || []).length > 0;
  form.value = {
    customerName: "",
    customerPhone: "",
    carPlate: "",
    carType: "سيدان",
    carModel: "",
    odometer: null,
    isCompany: false,
    discount: 0,
    tax: 0,
    revisionReason: "",
    initialPaidAmount: 0,
    paymentMethod: 1,
    splits: [],
    notes: "",
    services: [],
    products: []
  };
  addServiceRow();
  formPlateLookup.value = null;
  showFormInlineHistory.value = true;
  showJobModal.value = true;
}

function openEditModal(job) {
  isEditing.value = true;
  editingJobId.value = job.id;
  editingJobNumber.value = job.jobNumber;
  editingJobWasPosted.value = Boolean(job.isStockDeducted || job.status === 2 || job.status === 3);
  editingJobOriginalTotal.value = Number(job.totalAmount) || 0;
  editingJobOriginalPaid.value = Number(job.paidAmount) || 0;
  const isComp = (Number(job.tax) > 0) || (job.client?.type === 2) || /شرك|مؤسس|سياح|مقاول|تجارة/.test(job.customerName || "");
  const mappedProducts = (job.products || []).map(p => ({
    useInventory: !!(p.productId && p.productId > 0),
    productId: p.productId || null,
    productName: p.productName || "",
    unit: p.unit || "قطعة",
    quantity: p.quantity,
    unitPrice: p.unitPrice,
    serialsText: Array.isArray(p.serialNumbers) ? p.serialNumbers.join(", ") : "",
    notes: p.notes
  }));
  useInventoryParts.value = mappedProducts.length > 0
    ? mappedProducts.some(p => p.useInventory)
    : (inventoryStore.products || []).length > 0;

  form.value = {
    customerName: job.customerName,
    customerPhone: job.customerPhone,
    carPlate: job.carPlate,
    carType: job.carType || "سيدان",
    carModel: job.carModel,
    odometer: job.odometer,
    isCompany: isComp,
    discount: job.discount || 0,
    tax: job.tax || 0,
    revisionReason: "",
    initialPaidAmount: 0,
    paymentMethod: 1,
    splits: [],
    notes: job.notes || "",
    services: (job.services || []).map(s => ({
      workshopServiceId: s.workshopServiceId,
      serviceName: s.serviceName,
      category: s.category,
      price: s.price,
      notes: s.notes
    })),
    products: mappedProducts
  };
  showFormInlineHistory.value = true;
  showJobModal.value = true;
  runFormPlateLookup(job.carPlate);
}

// Excel Export
function exportJobsToExcel() {
  const exportCols = [
    { key: "jobNumber", label: "رقم أمر الشغل" },
    { key: "insertDate", label: "تاريخ الإنشاء" },
    { key: "customerName", label: "اسم العميل" },
    { key: "customerPhone", label: "رقم الهاتف" },
    { key: "carPlate", label: "رقم اللوحة" },
    { key: "carModel", label: "الموديل والسيارة" },
    { key: "odometer", label: "العداد (كم)" },
    { key: "totalAmount", label: "الإجمالي (ج.م)" },
    { key: "paidAmount", label: "المدفوع (ج.م)" },
    { key: "remainingBalance", label: "المتبقي (ج.م)" },
    { key: "statusText", label: "الحالة" }
  ];

  const exportData = (jobStore.jobs || []).map(j => ({
    jobNumber: j.jobNumber || "",
    insertDate: formatDateTime(j.closedDate || j.insertDate),
    customerName: j.customerName || "",
    customerPhone: j.customerPhone || "",
    carPlate: j.carPlate || "",
    carModel: j.carModel || "",
    odometer: j.odometer || 0,
    totalAmount: j.totalAmount || 0,
    paidAmount: j.paidAmount || 0,
    remainingBalance: j.remainingBalance || 0,
    statusText: j.statusText || ""
  }));

  exportToExcelCsv("أوامر_شغل_الورشة.csv", exportCols, exportData);
  toastStore.addSuccessToast(`تم تصدير ${exportData.length} أمر شغل إلى Excel بنجاح`);
}

// Row Handlers & Helpers
function isExternalWork(svc) {
  if (!svc) return false;
  return (
    svc.category === "أعمال خارجية" ||
    (svc.serviceName || "").includes("خارج") ||
    (svc.notes || "").includes("خارج")
  );
}

function addServiceRow() {
  const firstSvc = serviceStore.services[0];
  form.value.services.push({
    workshopServiceId: firstSvc?.id || null,
    serviceName: firstSvc?.name || "",
    category: firstSvc?.category || "ميكانيكا",
    price: Number(firstSvc?.price) || 0,
    notes: ""
  });
}

function addExternalServiceRow() {
  const externalSvc = serviceStore.services.find(
    s => s.name === "أعمال خارجية" || s.category === "أعمال خارجية"
  );
  form.value.services.push({
    workshopServiceId: externalSvc?.id || null,
    serviceName: externalSvc?.name || "أعمال خارجية",
    category: "أعمال خارجية",
    price: Number(externalSvc?.price) || 0,
    notes: ""
  });
}

function onServiceCatalogSelected(idx, selected) {
  if (!form.value.services[idx]) return;
  if (!selected) {
    form.value.services[idx].workshopServiceId = null;
    return;
  }
  form.value.services[idx].workshopServiceId = selected.id;
  form.value.services[idx].serviceName = selected.name;
  form.value.services[idx].category = selected.category || "ميكانيكا";
  form.value.services[idx].price = Number(selected.price) || 0;
}

function onCustomServiceEntered(idx, text) {
  if (form.value.services[idx]) {
    form.value.services[idx].workshopServiceId = null;
    form.value.services[idx].serviceName = text;
    form.value.services[idx].category = "أعمال أخرى";
  }
}

function removeServiceRow(idx) {
  form.value.services.splice(idx, 1);
}

function togglePartsInventoryMode() {
  useInventoryParts.value = !useInventoryParts.value;
  // Sync existing empty/uncommitted rows with the switched mode so the user sees immediate change
  form.value.products.forEach(p => {
    if (useInventoryParts.value) {
      if (!p.productId && !p.productName?.trim()) {
        p.useInventory = true;
      }
    } else {
      if (!p.productId) {
        p.useInventory = false;
      }
    }
  });
  if (!form.value.products.length) {
    addProductRow();
  }
}

function toggleRowInventoryMode(idx) {
  const row = form.value.products[idx];
  if (!row) return;
  row.useInventory = row.useInventory === false;
  if (!row.useInventory) {
    row.productId = null;
  }
}

function addProductRow() {
  const useInv = useInventoryParts.value;
  form.value.products.push({
    useInventory: useInv,
    productId: null,
    productName: "",
    unit: "قطعة",
    quantity: 1,
    unitPrice: 0,
    serialsText: "",
    notes: ""
  });
}

function onProductCatalogSelected(idx, selected) {
  if (!form.value.products[idx]) return;
  if (!selected) {
    form.value.products[idx].productId = null;
    return;
  }
  form.value.products[idx].productId = selected.id;
  form.value.products[idx].productName = selected.name;
  form.value.products[idx].unit = selected.unit || "قطعة";
  form.value.products[idx].unitPrice = Number(selected.sellingPrice ?? selected.unitPrice) || 0;
}

function removeProductRow(idx) {
  form.value.products.splice(idx, 1);
}

// Submit Create/Edit
async function saveJobCard() {
  if (!form.value.customerName?.trim() || !form.value.carPlate?.trim()) {
    toastStore.addErrorToast("اسم العميل ورقم اللوحة مطلوبان");
    return;
  }

  savingJob.value = true;
  try {
    const payload = {
      customerName: form.value.customerName.trim(),
      customerPhone: form.value.customerPhone?.trim() || "",
      carPlate: form.value.carPlate.trim(),
      carModel: form.value.carModel?.trim() || "",
      odometer: form.value.odometer,
      discount: form.value.discount || 0,
      tax: form.value.isCompany ? computedTax.value : (Number(form.value.tax) || 0),
      revisionReason: form.value.revisionReason?.trim() || null,
      notes: form.value.notes?.trim() || null,
      services: form.value.services.filter(s => s.serviceName?.trim()),
      products: form.value.products
        .filter(p => {
          const qty = Number(p.quantity) || 0;
          if (qty <= 0) return false;
          return p.useInventory !== false ? !!(p.productId && p.productId > 0) : !!p.productName?.trim();
        })
        .map(p => ({
          productId: p.useInventory !== false ? p.productId : null,
          productName: p.productName?.trim() || "قطعة غيار",
          unit: p.unit || "قطعة",
          quantity: Number(p.quantity) || 1,
          unitPrice: Number(p.unitPrice) || 0,
          serialNumbers: p.useInventory !== false && p.serialsText
            ? p.serialsText.split(/[,،;\n]+/).map(s => s.trim()).filter(Boolean)
            : [],
          notes: p.notes?.trim() || null
        }))
    };

    let res;
    if (isEditing.value) {
      payload.id = editingJobId.value;
      res = await jobStore.updateJob(editingJobId.value, payload);
    } else {
      payload.initialPaidAmount = form.value.initialPaidAmount || 0;
      payload.paymentMethod = form.value.splits?.[0]?.method || form.value.paymentMethod || 1;
      payload.splits = form.value.splits || [];
      res = await jobStore.createJob(payload);
    }

    if (res.success) {
      toastStore.addSuccessToast(res.message || "تم حفظ أمر الشغل بنجاح");
      showJobModal.value = false;
      await inventoryStore.fetchProducts();
    } else {
      toastStore.addErrorToast(res.message || "فشلت العملية");
    }
  } catch (err) {
    toastStore.addErrorToast("حدث خطأ أثناء حفظ أمر الشغل");
  } finally {
    savingJob.value = false;
  }
}

// Status Updates
async function changeJobStatus(job, event) {
  const nextStatus = Number(event.target.value);
  if (nextStatus === job.status) return;

  if ((job.status === 2 || job.status === 3) && nextStatus === 1) {
    event.target.value = String(job.status);
    pendingStatusChange.value = { job, nextStatus };
    reopenStatusReason.value = "";
    showReopenStatusModal.value = true;
    return;
  }

  await submitJobStatusChange(job, nextStatus, null, event);
}

function closeReopenStatusModal() {
  if (savingStatusJobId.value !== null) return;
  showReopenStatusModal.value = false;
  pendingStatusChange.value = null;
  reopenStatusReason.value = "";
}

async function confirmReopenStatus() {
  if (!pendingStatusChange.value || !reopenStatusReason.value.trim()) return;
  const { job, nextStatus } = pendingStatusChange.value;
  await submitJobStatusChange(job, nextStatus, reopenStatusReason.value.trim(), null);
}

async function submitJobStatusChange(job, nextStatus, reason, event) {
  savingStatusJobId.value = job.id;
  try {
    const result = await jobStore.updateStatus(job.id, nextStatus, reason);
    if (!result.success) {
      toastStore.addErrorToast(result.message || "فشل تحديث الحالة");
      if (event?.target) event.target.value = String(job.status);
      return;
    }

    toastStore.addSuccessToast(result.message || "تم تحديث الحالة");
    if (nextStatus === 2) await inventoryStore.fetchProducts();
    if (nextStatus === 1) {
      showReopenStatusModal.value = false;
      pendingStatusChange.value = null;
      reopenStatusReason.value = "";
    }
  } finally {
    savingStatusJobId.value = null;
  }
}

async function sendWhatsAppInvoice(job) {
  if (!job || !job.id) return;
  try {
    // Automatically trigger PDF download so the user can directly attach the PDF document to the WhatsApp chat!
    downloadServerPdf(`/api/ReportsPdf/jobcard/${job.id}?invoiceType=client`, `Invoice_${job.jobNumber || 'receipt'}.pdf`);

    const res = await apiClient.get(`/api/WhatsApp/jobcard/${job.id}/invoice-preview`);
    if (res.data?.isDone && res.data?.singleObject) {
      const waUrl = res.data.singleObject.whatsAppUrl;
      if (waUrl) {
        window.open(waUrl, "_blank");
        toastStore.addSuccessToast("تم تنزيل فاتورة PDF وتجهيز محادثة واتساب لإرفاق الفاتورة مباشرة للعميل.");
        apiClient.post(`/api/WhatsApp/jobcard/${job.id}/invoice-send`).catch(() => {});
        return;
      }
    }
    if (job.whatsAppInvoiceUrl) {
      window.open(job.whatsAppInvoiceUrl, "_blank");
      toastStore.addSuccessToast("تم تنزيل فاتورة PDF وفتح محادثة واتساب للعميل.");
    }
  } catch (err) {
    if (job.whatsAppInvoiceUrl) {
      window.open(job.whatsAppInvoiceUrl, "_blank");
    } else {
      toastStore.addErrorToast("تعذر تجهيز رابط واتساب للفاتورة.");
    }
  }
}

// Payment Handlers
function openPaymentModal(job) {
  targetJobForPayment.value = job;
  paymentForm.value = {
    amount: job.remainingBalance || 0,
    paymentMethod: 1, // Cash default
    splits: [{ method: 1, amount: job.remainingBalance || 0 }],
    reference: "",
    notes: ""
  };
  showPaymentModal.value = true;
}

async function submitPayment() {
  if (!targetJobForPayment.value) return;
  if (paymentForm.value.amount <= 0) {
    toastStore.addErrorToast("المبلغ يجب أن يكون أكبر من صفر");
    return;
  }
  if (!isPaymentSplitValid.value) {
    toastStore.addErrorToast("توزيع مبالغ طرق الدفع غير مطابق لإجمالي المبلغ المدفوع");
    return;
  }

  savingPayment.value = true;
  try {
    const payload = {
      jobCardId: targetJobForPayment.value.id,
      amount: paymentForm.value.amount,
      paymentMethod: paymentForm.value.splits?.[0]?.method || paymentForm.value.paymentMethod || 1,
      splits: paymentForm.value.splits || [],
      reference: paymentForm.value.reference?.trim() || null,
      notes: paymentForm.value.notes?.trim() || null
    };

    const res = await jobStore.addPayment(payload);
    if (res.success) {
      toastStore.addSuccessToast(res.message || "تم تسجيل السداد بنجاح");
      showPaymentModal.value = false;
      await inventoryStore.fetchProducts();
    } else {
      toastStore.addErrorToast(res.message || "فشل تسجيل الدفعة");
    }
  } catch (err) {
    toastStore.addErrorToast("حدث خطأ أثناء تسجيل الدفعة");
  } finally {
    savingPayment.value = false;
  }
}

// Invoice & Print
function openInvoiceModal(job) {
  targetJobForInvoice.value = job;
  showInvoiceModal.value = true;
}

function triggerPrint() {
  printDocument();
}

function printDocument() {
  if (!targetJobForInvoice.value?.id) return;
  const paper = invoicePrintMode.value === "receipt" ? "Thermal80mm" : "A4";
  printServerPdf(
    `/api/ReportsPdf/jobcard/${targetJobForInvoice.value.id}?paperSize=${paper}&invoiceType=${invoiceType.value}`,
    `Invoice_${targetJobForInvoice.value.jobNumber || "job"}.pdf`
  );
}

function applyVehicleToBlankForm(vehicle) {
  if (!vehicle) return;
  blankJobForm.value.plateNumber = vehicle.plateNumber || "";
  blankJobForm.value.brand = vehicle.brandName || vehicle.brand || "";
  blankJobForm.value.model = vehicle.model || "";
  blankJobForm.value.year = vehicle.year ? String(vehicle.year) : "";
  blankJobForm.value.color = vehicle.colorName || vehicle.color || "";
  if (vehicle.currentMileage && !blankJobForm.value.odometer) {
    blankJobForm.value.odometer = String(vehicle.currentMileage);
  }
}

function onBlankOrderClientSelected(client) {
  if (!client) {
    blankJobForm.value.selectedVehicleId = null;
    blankJobForm.value.clientCode = "";
    blankJobForm.value.clientName = "";
    return;
  }
  blankJobForm.value.clientCode = client.id ? String(client.id) : "";
  blankJobForm.value.clientName = client.name || "";
  const vehicles = client.vehicles || [];
  if (vehicles.length > 0) {
    blankJobForm.value.selectedVehicleId = vehicles[0].id;
    blankJobForm.value.odometer = vehicles[0].currentMileage ? String(vehicles[0].currentMileage) : "";
    applyVehicleToBlankForm(vehicles[0]);
  } else {
    blankJobForm.value.selectedVehicleId = null;
    blankJobForm.value.plateNumber = client.carPlate || "";
    blankJobForm.value.model = client.carModel || "";
    blankJobForm.value.brand = "";
    blankJobForm.value.year = "";
    blankJobForm.value.color = "";
    blankJobForm.value.odometer = "";
  }
}

function onBlankOrderVehicleSelected() {
  const v = selectedBlankClientVehicles.value.find(x => x.id === blankJobForm.value.selectedVehicleId);
  if (v) {
    blankJobForm.value.odometer = v.currentMileage ? String(v.currentMileage) : "";
    applyVehicleToBlankForm(v);
  }
}

async function openBlankJobOrderModal(job = null) {
  if (!clientStore.clients || clientStore.clients.length === 0) {
    await clientStore.fetchClients();
  }

  if (job) {
    const matchedClient = (clientStore.clients || []).find(
      c => (job.clientId && c.id === job.clientId) || (job.customerPhone && c.phone === job.customerPhone)
    );
    const matchedVehicle = matchedClient?.vehicles?.find(
      v => (job.vehicleId && v.id === job.vehicleId) || (job.carPlate && v.plateNumber === job.carPlate)
    ) || matchedClient?.vehicles?.[0];

    blankJobForm.value = {
      selectedClientId: matchedClient?.id || job.clientId || null,
      selectedVehicleId: matchedVehicle?.id || job.vehicleId || null,
      jobNumber: job.jobNumber || "",
      invNumber: "",
      clientCode: matchedClient?.id ? String(matchedClient.id) : (job.clientId ? String(job.clientId) : ""),
      clientName: job.customerName || matchedClient?.name || "",
      brand: matchedVehicle?.brandName || matchedVehicle?.brand || "",
      model: matchedVehicle?.model || job.carModel || "",
      year: matchedVehicle?.year ? String(matchedVehicle.year) : "",
      plateNumber: job.carPlate || matchedVehicle?.plateNumber || "",
      odometer: job.odometer ? String(job.odometer) : (matchedVehicle?.currentMileage ? String(matchedVehicle.currentMileage) : ""),
      color: matchedVehicle?.colorName || matchedVehicle?.color || "",
      complaint: job.notes || "",
      initialDiagnosis: "",
      rowCount: 16
    };
  } else {
    blankJobForm.value = {
      selectedClientId: null,
      selectedVehicleId: null,
      jobNumber: "",
      invNumber: "",
      clientCode: "",
      clientName: "",
      brand: "",
      model: "",
      year: "",
      plateNumber: "",
      odometer: "",
      color: "",
      complaint: "",
      initialDiagnosis: "",
      rowCount: 16
    };
  }

  showBlankJobOrderModal.value = true;
}

function getBlankJobOrderHtml() {
  return buildBlankJobOrderHtml({
    branchName: authStore.branchName || "Car Clinic",
    ...blankJobForm.value
  });
}

function printBlankJobOrder() {
  const html = getBlankJobOrderHtml();
  printHtmlDocument(html, `Job_Order_${blankJobForm.value.jobNumber || blankJobForm.value.clientName || "Blank"}`);
}

function downloadBlankJobOrderExcel() {
  const html = getBlankJobOrderHtml();
  const nameSuffix = blankJobForm.value.jobNumber || blankJobForm.value.plateNumber || blankJobForm.value.clientName || "Workshop";
  downloadExcelHtml(`Job_Order_${nameSuffix}.xls`, html);
  toastStore.addSuccessToast("تم تنزيل نموذج أمر الشغل بصيغة Excel بنجاح.");
}
</script>
