<template>
  <button
    type="button"
    :disabled="!validId"
    class="p-1.5 text-brand-accent hover:bg-brand-accent/10 rounded-lg cursor-pointer disabled:opacity-40"
    :title="labels.title"
    :aria-label="`${labels.title}: ${name}`"
    @click="visible = true"
  >
    <QrCode class="w-4 h-4" />
  </button>
  <Dialog v-model:visible="visible" modal :header="labels.title" :style="{ width: '24rem', maxWidth: '95vw' }">
    <div class="flex flex-col items-center gap-3 text-center">
      <p class="font-bold break-words">{{ name }}</p>
      <p class="text-sm">{{ kind === 'employee' ? labels.employee : labels.user }} #{{ personId }}</p>
      <img v-if="badgeUrl" :src="badgeUrl" :alt="`${labels.title}: ${name}`" class="w-full max-w-80 bg-white">
      <p v-else role="status">{{ error ? labels.error : labels.loading }}</p>
      <p class="text-xs text-brand-gray">{{ labels.help }}</p>
      <a
        v-if="badgeUrl"
        :href="badgeUrl"
        :download="`ohda-${kind}-${personId}-qr.png`"
        class="px-4 py-2 rounded-xl bg-brand-accent text-brand-dark font-bold"
      >
        {{ labels.download }}
      </a>
    </div>
  </Dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import Dialog from 'primevue/dialog';
import { QrCode } from 'lucide-vue-next';
import QRCode from 'qrcode';

const props = defineProps({
  personId: { type: [Number, String], required: true },
  name: { type: String, default: '' },
  kind: { type: String, required: true, validator: value => ['user', 'employee'].includes(value) },
});
const { locale } = useI18n();
const visible = ref(false);
const badgeUrl = ref('');
const error = ref(false);
const validId = computed(() => /^[1-9]\d*$/.test(String(props.personId)));
const labels = computed(() => String(locale.value).startsWith('ar') ? {
  title: 'بطاقة QR', employee: 'موظف', user: 'مستخدم', download: 'تحميل البطاقة PNG',
  loading: 'جارٍ إنشاء البطاقة...', error: 'تعذر إنشاء البطاقة. أغلق النافذة وحاول مرة أخرى.',
  help: 'امسح البطاقة من كاميرا كشف الحضور والانصراف. يجب ربط المستخدم بموظف نشط.',
} : {
  title: 'QR badge', employee: 'Employee', user: 'User', download: 'Download badge PNG',
  loading: 'Generating badge...', error: 'Could not generate the badge. Close and retry.',
  help: 'Scan on the attendance page. User badges must be linked to an active employee.',
});

// Versioned identification only, never an authentication token. Keep user and
// employee namespaces separate: their numeric IDs can overlap.
const payload = computed(() => JSON.stringify({
  type: 'ohda-person', version: 1, kind: props.kind, id: String(props.personId),
}));
let generation = 0;
watch([visible, payload, () => props.name, locale], async () => {
  const current = ++generation;
  badgeUrl.value = '';
  error.value = false;
  if (!visible.value || !validId.value) return;
  try {
    const qr = document.createElement('canvas');
    await QRCode.toCanvas(qr, payload.value, {
      width: 640, margin: 4, errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#ffffff' },
    });
    if (current !== generation) return;
    const badge = document.createElement('canvas');
    badge.width = 720;
    badge.height = 820;
    const context = badge.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, badge.width, badge.height);
    context.drawImage(qr, 40, 20);
    context.fillStyle = '#111827';
    context.textAlign = 'center';
    context.font = 'bold 30px sans-serif';
    context.fillText(props.name, 360, 710, 640);
    context.font = '24px sans-serif';
    context.fillText(`${props.kind === 'employee' ? labels.value.employee : labels.value.user} #${props.personId}`, 360, 760, 640);
    badgeUrl.value = badge.toDataURL('image/png');
  } catch {
    if (current === generation) error.value = true;
  }
});
</script>
