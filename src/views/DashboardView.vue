<script setup>
import { onMounted, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import { apiRequest } from '../services/api'

const loading = ref(true)
const greska = ref('')
const podaci = ref({
  broj_clanova: 0,
  aktivni_clanovi: 0,
  broj_trenera: 0,
  broj_treninga: 0,
  broj_rezervacija: 0,
  sljedeci_treninzi: [],
})

const kartice = [
  { key: 'broj_clanova', label: 'Ukupno članova', icon: 'mdi-account-group', color: 'primary' },
  { key: 'aktivni_clanovi', label: 'Aktivni članovi', icon: 'mdi-account-check', color: 'secondary' },
  { key: 'broj_treninga', label: 'Treninzi', icon: 'mdi-dumbbell', color: 'accent' },
  { key: 'broj_rezervacija', label: 'Rezervacije', icon: 'mdi-calendar-check', color: 'primary' },
]

async function ucitajDashboard() {
  loading.value = true
  greska.value = ''
  try {
    podaci.value = await apiRequest('/dashboard')
  } catch (error) {
    greska.value = error.message
  } finally {
    loading.value = false
  }
}

onMounted(ucitajDashboard)
</script>

<template>
  <v-container class="page-shell py-8">
    <PageHeader
      title="Dashboard"
      subtitle="Kratki pregled najvažnijih podataka iz baze."
    />

    <v-alert v-if="greska" type="error" variant="tonal" class="mb-6" closable>
      {{ greska }}
    </v-alert>

    <div v-if="loading" class="d-flex justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="52" />
    </div>

    <template v-else>
      <v-row>
        <v-col v-for="kartica in kartice" :key="kartica.key" cols="12" sm="6" lg="3">
          <v-card class="metric-card pa-5" flat>
            <div class="d-flex align-start justify-space-between">
              <div>
                <div class="metric-label">{{ kartica.label }}</div>
                <div class="metric-value mt-2">{{ podaci[kartica.key] }}</div>
              </div>
              <v-avatar :color="kartica.color" variant="tonal" rounded="lg">
                <v-icon :icon="kartica.icon" />
              </v-avatar>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-card class="content-card mt-6" flat>
        <v-card-title class="d-flex align-center ga-3 pa-6">
          <v-icon icon="mdi-calendar-clock" color="primary" />
          Sljedeći treninzi
        </v-card-title>
        <v-divider />
        <v-table>
          <thead>
            <tr>
              <th>Naziv</th>
              <th>Datum</th>
              <th>Vrijeme</th>
              <th>Trener</th>
              <th>Rezervacije</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="trening in podaci.sljedeci_treninzi" :key="trening.id">
              <td class="font-weight-medium">{{ trening.naziv }}</td>
              <td>{{ trening.datum }}</td>
              <td>{{ trening.vrijeme }}</td>
              <td>{{ trening.trener?.puno_ime }}</td>
              <td>{{ trening.broj_rezervacija }} / {{ trening.kapacitet }}</td>
            </tr>
            <tr v-if="podaci.sljedeci_treninzi.length === 0">
              <td colspan="5" class="text-center text-medium-emphasis py-8">
                Nema nadolazećih treninga.
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </template>
  </v-container>
</template>

