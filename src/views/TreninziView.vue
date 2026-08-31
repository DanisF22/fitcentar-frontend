<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import { apiRequest } from '../services/api'

const headers = [
  { title: 'Trening', key: 'naziv' },
  { title: 'Datum', key: 'datum' },
  { title: 'Vrijeme', key: 'vrijeme' },
  { title: 'Trener', key: 'trener.puno_ime' },
  { title: 'Popunjenost', key: 'popunjenost', sortable: false },
  { title: 'Akcije', key: 'actions', sortable: false, align: 'end' },
]

const treninzi = ref([])
const treneri = ref([])
const loading = ref(false)
const search = ref('')
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const dialog = ref(false)
const deleteDialog = ref(false)
const saving = ref(false)
const deleting = ref(false)
const odabrani = ref(null)
const snackbar = reactive({ show: false, text: '', color: 'success' })

const praznaForma = () => ({
  id: null,
  naziv: '',
  datum: new Date().toISOString().slice(0, 10),
  vrijeme: '18:00',
  kapacitet: 12,
  trener_id: null,
})
const forma = reactive(praznaForma())

function poruka(text, color = 'success') {
  Object.assign(snackbar, { show: true, text, color })
}

async function ucitajTreninge() {
  loading.value = true
  try {
    const params = new URLSearchParams({ q: search.value, page: page.value, per_page: 10 })
    const data = await apiRequest(`/treninzi?${params}`)
    treninzi.value = data.items
    pages.value = Math.max(data.pages, 1)
    total.value = data.total
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    loading.value = false
  }
}

async function ucitajTrenere() {
  try {
    const data = await apiRequest('/treneri?page=1&per_page=100')
    treneri.value = data.items
  } catch (error) {
    poruka(error.message, 'error')
  }
}

function noviTrening() {
  Object.assign(forma, praznaForma())
  dialog.value = true
}

function urediTrening(trening) {
  Object.assign(forma, {
    id: trening.id,
    naziv: trening.naziv,
    datum: trening.datum,
    vrijeme: trening.vrijeme,
    kapacitet: trening.kapacitet,
    trener_id: trening.trener_id,
  })
  dialog.value = true
}

async function spremiTrening() {
  saving.value = true
  try {
    await apiRequest(forma.id ? `/treninzi/${forma.id}` : '/treninzi', {
      method: forma.id ? 'PUT' : 'POST',
      body: { ...forma },
    })
    dialog.value = false
    poruka(forma.id ? 'Trening je uređen.' : 'Trening je dodan.')
    await ucitajTreninge()
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    saving.value = false
  }
}

function potvrdiBrisanje(trening) {
  odabrani.value = trening
  deleteDialog.value = true
}

async function obrisiTrening() {
  deleting.value = true
  try {
    await apiRequest(`/treninzi/${odabrani.value.id}`, { method: 'DELETE' })
    deleteDialog.value = false
    poruka('Trening je obrisan.')
    await ucitajTreninge()
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    deleting.value = false
  }
}

let searchTimer
watch(search, () => {
  clearTimeout(searchTimer)
  page.value = 1
  searchTimer = setTimeout(ucitajTreninge, 350)
})
watch(page, ucitajTreninge)
onMounted(async () => {
  await Promise.all([ucitajTreninge(), ucitajTrenere()])
})
</script>

<template>
  <v-container class="page-shell py-8">
    <PageHeader
      title="Treninzi"
      subtitle="Raspored treninga i povezivanje svakog treninga s trenerom."
      button-text="Dodaj trening"
      @action="noviTrening"
    />

    <v-card class="content-card" flat>
      <v-card-text class="pa-5">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-text-field v-model="search" label="Pretraži treninge ili trenere" prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details clearable />
          </v-col>
          <v-col cols="12" md="6" class="text-md-right text-medium-emphasis">Ukupno zapisa: {{ total }}</v-col>
        </v-row>
      </v-card-text>

      <v-data-table :headers="headers" :items="treninzi" :loading="loading" :items-per-page="10" hide-default-footer>
        <template #item.popunjenost="{ item }">
          <v-chip size="small" color="primary" variant="tonal">
            {{ item.broj_rezervacija }} / {{ item.kapacitet }}
          </v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="table-actions">
            <v-btn icon="mdi-pencil-outline" variant="text" color="primary" @click="urediTrening(item)" />
            <v-btn icon="mdi-delete-outline" variant="text" color="error" @click="potvrdiBrisanje(item)" />
          </div>
        </template>
      </v-data-table>
      <v-divider />
      <div class="d-flex justify-center pa-4">
        <v-pagination v-model="page" :length="pages" :total-visible="6" rounded="circle" />
      </div>
    </v-card>

    <v-dialog v-model="dialog" max-width="680">
      <v-card rounded="xl">
        <v-card-title class="text-h6 pa-6 pb-2">{{ forma.id ? 'Uredi trening' : 'Novi trening' }}</v-card-title>
        <v-form @submit.prevent="spremiTrening">
          <v-card-text class="px-6">
            <v-row>
              <v-col cols="12">
                <v-text-field v-model="forma.naziv" label="Naziv treninga" prepend-inner-icon="mdi-dumbbell" required />
              </v-col>
              <v-col cols="12">
                <v-select
                  v-model="forma.trener_id"
                  :items="treneri"
                  item-title="puno_ime"
                  item-value="id"
                  label="Trener"
                  prepend-inner-icon="mdi-whistle-outline"
                  required
                />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field v-model="forma.datum" label="Datum" type="date" prepend-inner-icon="mdi-calendar" required />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field v-model="forma.vrijeme" label="Vrijeme" type="time" prepend-inner-icon="mdi-clock-outline" required />
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field v-model.number="forma.kapacitet" label="Kapacitet" type="number" min="1" prepend-inner-icon="mdi-account-multiple-outline" required />
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="px-6 pb-6">
            <v-spacer />
            <v-btn variant="text" @click="dialog = false">Odustani</v-btn>
            <v-btn type="submit" color="primary" :loading="saving">Spremi</v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="deleteDialog"
      :message="`Želiš li sigurno obrisati trening ${odabrani?.naziv || ''}?`"
      :loading="deleting"
      @confirm="obrisiTrening"
    />
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500">{{ snackbar.text }}</v-snackbar>
  </v-container>
</template>

