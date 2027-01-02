<template>
  <input
    type="text"
    inputmode="numeric"
    autocomplete="off"
    dir="ltr"
    :value="text"
    @input="onInput"
    @blur="text = format(modelValue)"
  />
</template>

<script setup>
import { ref, watch } from "vue";

// A number input silently returns nothing for Arabic digits or "65,000", and the mouse wheel changes it.
// This one accepts them all and always gives the form a whole number, or null when empty.
const props = defineProps({ modelValue: { type: [Number, String], default: null } });
const emit = defineEmits(["update:modelValue"]);

const format = (value) => (value === null || value === undefined ? "" : String(value));
const text = ref(format(props.modelValue));

function parse(raw) {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .split(/[.٫]/)[0]
    .replace(/\D/g, "")
    .slice(0, 9);
  return digits ? Number(digits) : null;
}

function onInput(event) {
  text.value = event.target.value;
  emit("update:modelValue", parse(text.value));
}

watch(
  () => props.modelValue,
  (value) => {
    if (parse(text.value) !== parse(format(value))) text.value = format(value);
  }
);
</script>
