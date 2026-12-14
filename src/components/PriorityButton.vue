<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLang } from '../composables/useLang'
import { PRIORITIES } from '../composables/useTodos'

// Cada pulsación pasa a la siguiente prioridad: ninguna → baja → media → alta → ninguna.
// El icono (1 a 3 barras rellenas) indica el nivel por su forma, no solo por el color.
const props = defineProps({
  modelValue: { type: String, default: null },
})
const emit = defineEmits(['update:modelValue'])
const { t } = useLang()

const ORDER = [null, ...PRIORITIES] // null, 'low', 'med', 'high'
const level = computed(() => props.modelValue ?? 'none')
const label = computed(() => t('priorityLabel', { level: t(`priority_${level.value}`) }))

function next() {
  emit('update:modelValue', ORDER[(ORDER.indexOf(props.modelValue) + 1) % ORDER.length])
}
</script>

<template>
  <button
    type="button"
    class="priority-btn"
    :class="`priority-${level}`"
    :aria-label="label"
    :title="`${label} · ${t('priorityChange')}`"
    @click.stop="next">
    <AppIcon :name="`prio-${level}`" />
  </button>
</template>
