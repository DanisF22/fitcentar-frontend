<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  buttonText: { type: String, default: '' },
  buttonIcon: { type: String, default: 'mdi-plus' },
})

defineEmits(['action'])
</script>

<template>
  <div class="d-flex flex-wrap ga-4 align-center justify-space-between mb-6">
    <div>
      <h1 class="page-title text-h4 mb-1">{{ title }}</h1>
      <p class="page-subtitle ma-0">{{ subtitle }}</p>
    </div>
    <v-btn
      v-if="buttonText"
      color="primary"
      size="large"
      :prepend-icon="buttonIcon"
      rounded="lg"
      @click="$emit('action')"
    >
      {{ buttonText }}
    </v-btn>
  </div>
</template>

