<script setup>
import { ref } from 'vue'
import { useDisplay } from 'vuetify'

const ladica = ref(true)
const { mdAndUp } = useDisplay()

const navigacija = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard-outline', to: '/' },
  { title: 'Članovi', icon: 'mdi-account-group-outline', to: '/clanovi' },
  { title: 'Treneri', icon: 'mdi-whistle-outline', to: '/treneri' },
  { title: 'Treninzi', icon: 'mdi-dumbbell', to: '/treninzi' },
  { title: 'Rezervacije', icon: 'mdi-calendar-check-outline', to: '/rezervacije' },
]
</script>

<template>
  <v-app>
    <v-navigation-drawer v-model="ladica" :permanent="mdAndUp" color="#101828" theme="dark">
      <div class="pa-6 d-flex align-center ga-3">
        <v-avatar color="primary" rounded="lg">
          <v-icon icon="mdi-lightning-bolt" />
        </v-avatar>
        <div>
          <div class="font-weight-bold text-h6">FitCentar</div>
          <div class="text-caption text-medium-emphasis">Evidencija treninga</div>
        </div>
      </div>

      <v-divider class="mb-3" />

      <v-list nav density="comfortable" class="px-3">
        <v-list-item
          v-for="stavka in navigacija"
          :key="stavka.to"
          :to="stavka.to"
          :title="stavka.title"
          :prepend-icon="stavka.icon"
          rounded="lg"
          color="primary"
        />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar flat border color="surface">
      <v-app-bar-nav-icon v-if="!mdAndUp" @click="ladica = !ladica" />
      <v-app-bar-title class="font-weight-bold">Studentski projekt</v-app-bar-title>
      <template #append>
        <v-chip color="secondary" variant="tonal" class="mr-4">
          Flask + Vue + Vuetify
        </v-chip>
      </template>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

