<template>
  <section class="p-4 rounded-2xl border border-brand-gray/20 bg-brand-white space-y-3">
    <div class="flex flex-wrap items-center gap-3">
      <strong>مسح QR للحضور والانصراف</strong>
      <select v-model="action" :disabled="busy" class="p-2 rounded-lg border bg-brand-white" aria-label="نوع الحركة">
        <option value="checkIn">
          تسجيل حضور
        </option>
        <option value="checkOut">
          تسجيل انصراف
        </option>
      </select>
      <select
        v-if="cameras.length > 1"
        v-model="cameraId"
        :disabled="starting || busy"
        class="p-2 rounded-lg border bg-brand-white"
        aria-label="الكاميرا"
        @change="switchCamera"
      >
        <option v-for="camera in cameras" :key="camera.id" :value="camera.id">
          {{ camera.label || 'Camera' }}
        </option>
      </select>
      <button type="button" class="px-3 py-2 border rounded-lg" @click="$emit('close')">
        إغلاق الكاميرا
      </button>
    </div>
    <p class="text-xs text-brand-gray">الحركة تُحفظ تلقائياً بتاريخ ووقت الفرع الحالي، وليس بتاريخ الكشف المحدد. اعرض بطاقة الموظف أو المستخدم المرتبط بموظف أمام الكاميرا.</p>
    <div :id="readerId" class="max-w-lg mx-auto overflow-hidden rounded-xl bg-white" />
    <p role="status" aria-live="polite" :class="failed ? 'text-red-600' : 'text-emerald-600'">{{ message }}</p>
    <button
      v-if="paused && running"
      type="button"
      :disabled="busy"
      class="px-4 py-2 rounded-xl bg-brand-accent text-brand-dark"
      @click="resume"
    >
      مسح البطاقة التالية
    </button>
    <button v-if="!running && !starting" type="button" class="px-4 py-2 rounded-xl bg-brand-accent text-brand-dark" @click="start">
      تشغيل الكاميرا
    </button>
  </section>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, useId } from 'vue';
import { apiPost } from '@/utilities/fetchApi';
const emit = defineEmits(['close', 'recorded']);
const readerId = `attendance-qr-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
const action = ref('checkIn');
const cameraId = ref('');
const cameras = ref([]);
const starting = ref(false);
const running = ref(false);
const paused = ref(false);
const busy = ref(false);
const failed = ref(false);
const message = ref('');
let scanner;
let disposed = false;

async function stop() {
  if (scanner?.isScanning) await scanner.stop();
  scanner?.clear();
  running.value = false;
  paused.value = false;
}

async function start() {
  if (starting.value || running.value || disposed) return;
  starting.value = true;
  failed.value = false;
  message.value = 'جارٍ تشغيل الكاميرا... اسمح بالوصول إليها في المتصفح.';
  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
      throw new Error('افتح الصفحة عبر HTTPS أو localhost لاستخدام الكاميرا.');
    const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
    if (disposed) return;
    scanner = new Html5Qrcode(readerId, { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
    await scanner.start(cameraId.value || { facingMode: 'user' }, { fps: 8 }, scanned, () => {});
    if (disposed) { await stop(); return; }
    running.value = true;
    message.value = 'الكاميرا جاهزة. اعرض بطاقة QR بوضوح.';
    cameras.value = await Html5Qrcode.getCameras();
    if (!disposed) cameraId.value = scanner.getRunningTrackSettings().deviceId || cameras.value[0]?.id || '';
  } catch (error) {
    if (disposed) return;
    failed.value = true;
    message.value = error?.name === 'NotAllowedError'
      ? 'تم رفض إذن الكاميرا. اسمح بالكاميرا من إعدادات الموقع ثم حاول مرة أخرى.'
      : error?.name === 'NotFoundError' ? 'لم يتم العثور على كاميرا متصلة.'
        : error?.name === 'NotReadableError' ? 'الكاميرا مشغولة. أغلق التطبيقات التي تستخدمها ثم حاول مرة أخرى.'
          : error?.message || 'تعذر تشغيل الكاميرا. تحقق من الإذن واتصال الكاميرا.';
  } finally { starting.value = false; }
}

async function switchCamera() {
  try { await stop(); await start(); }
  catch { failed.value = true; message.value = 'تعذر تبديل الكاميرا. أغلق الماسح وحاول مرة أخرى.'; }
}

function resume() {
  if (busy.value || !running.value) return;
  scanner.resume();
  paused.value = false;
  failed.value = false;
  message.value = 'اعرض البطاقة التالية أمام الكاميرا.';
}

async function scanned(text) {
  if (busy.value || paused.value || disposed) return;
  busy.value = true;
  paused.value = true;
  scanner.pause(true);
  failed.value = false;
  try {
    let badge;
    try { badge = JSON.parse(text); } catch { throw new Error('هذا الرمز ليس بطاقة مستخدم أو موظف من النظام.'); }
    if (badge?.type !== 'ohda-person' || badge.version !== 1 ||
      !['user', 'employee'].includes(badge.kind) || !/^[1-9]\d*$/.test(String(badge.id)))
      throw new Error('بطاقة QR غير صالحة. استخدم البطاقة الصادرة من صفحة المستخدمين أو الموظفين.');
    message.value = 'جارٍ حفظ الحركة...';
    const response = await apiPost('/api/Employee/attendance/scan', {
      type: badge.type, version: badge.version, kind: badge.kind, id: String(badge.id), action: action.value,
    });
    if (!response?.data?.isDone) throw new Error(response?.data?.returnMessage || 'لم يتم حفظ الحركة.');
    const record = response.data.singleObject;
    if (!disposed) {
      message.value = `${record.employeeName}: ${response.data.returnMessage} (${record.date} ${record.action === 'checkIn' ? record.checkInTime : record.checkOutTime})`;
      emit('recorded', record);
    }
  } catch (error) {
    if (!disposed) {
      failed.value = true;
      message.value = error?.response?.data?.returnMessage || error?.message || 'تعذر حفظ الحركة. حاول مرة أخرى.';
    }
  } finally { busy.value = false; }
}

onMounted(start);
onBeforeUnmount(() => { disposed = true; void stop().catch(() => {}); });
</script>
