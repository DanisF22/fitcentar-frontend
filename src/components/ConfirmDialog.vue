<script setup>
const props = defineProps({
  modelValue: { type: Boolean, required: true },
  title: { type: String, default: 'Potvrda brisanja' },
  message: { type: String, required: true },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

function zatvori() {
  if (!props.loading) emit('update:modelValue', false)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="460"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center ga-3 pt-6 px-6">
        <v-avatar color="error" variant="tonal">
          <v-icon icon="mdi-alert-outline" />
        </v-avatar>
        {{ title }}
      </v-card-title>
      <v-card-text class="px-6 text-body-1">{{ message }}</v-card-text>
      <v-card-actions class="px-6 pb-6">
        <v-spacer />
        <v-btn variant="text" :disabled="loading" @click="zatvori">Odustani</v-btn>
        <v-btn color="error" :loading="loading" @click="$emit('confirm')">Obriši</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

