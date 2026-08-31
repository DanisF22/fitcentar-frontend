<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import { apiRequest } from '../services/api'

const headers = [
  { title: 'Trener', key: 'puno_ime' },
  { title: 'Email', key: 'email' },
  { title: 'Specijalizacija', key: 'specijalizacija' },
  { title: 'Akcije', key: 'actions', sortable: false, align: 'end' },
]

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
const praznaForma = () => ({ id: null, ime: '', prezime: '', email: '', specijalizacija: '' })
const forma = reactive(praznaForma())

function poruka(text, color = 'success') {
  Object.assign(snackbar, { show: true, text, color })
}

async function ucitajTrenere() {
  loading.value = true
  try {
    const params = new URLSearchParams({ q: search.value, page: page.value, per_page: 10 })
    const data = await apiRequest(`/treneri?${params}`)
    treneri.value = data.items
    pages.value = Math.max(data.pages, 1)
    total.value = data.total
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    loading.value = false
  }
}

function noviTrener() {
  Object.assign(forma, praznaForma())
  dialog.value = true
}

function urediTrenera(trener) {
  Object.assign(forma, trener)
  dialog.value = true
}

async function spremiTrenera() {
  saving.value = true
  try {
    await apiRequest(forma.id ? `/treneri/${forma.id}` : '/treneri', {
      method: forma.id ? 'PUT' : 'POST',
      body: { ...forma },
    })
    dialog.value = false
    poruka(forma.id ? 'Trener je uređen.' : 'Trener je dodan.')
    await ucitajTrenere()
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    saving.value = false
  }
}

function potvrdiBrisanje(trener) {
  odabrani.value = trener
  deleteDialog.value = true
}

async function obrisiTrenera() {
  deleting.value = true
  try {
    await apiRequest(`/treneri/${odabrani.value.id}`, { method: 'DELETE' })
    deleteDialog.value = false
    poruka('Trener je obrisan.')
    await ucitajTrenere()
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
  searchTimer = setTimeout(ucitajTrenere, 350)
})
watch(page, ucitajTrenere)
onMounted(ucitajTrenere)
</script>

<template>
  <v-container class="page-shell py-8">
    <PageHeader
      title="Treneri"
      subtitle="Evidencija trenera i njihovih specijalizacija."
      button-text="Dodaj trenera"
      @action="noviTrener"
    />

    <v-card class="content-card" flat>
      <v-card-text class="pa-5">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-text-field v-model="search" label="Pretraži trenere" prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details clearable />
          </v-col>
          <v-col cols="12" md="6" class="text-md-right text-medium-emphasis">Ukupno zapisa: {{ total }}</v-col>
        </v-row>
      </v-card-text>

      <v-data-table :headers="headers" :items="treneri" :loading="loading" :items-per-page="10" hide-default-footer>
        <template #item.actions="{ item }">
          <div class="table-actions">
            <v-btn icon="mdi-pencil-outline" variant="text" color="primary" @click="urediTrenera(item)" />
            <v-btn icon="mdi-delete-outline" variant="text" color="error" @click="potvrdiBrisanje(item)" />
          </div>
        </template>
      </v-data-table>
      <v-divider />
      <div class="d-flex justify-center pa-4">
        <v-pagination v-model="page" :length="pages" :total-visible="6" rounded="circle" />
      </div>
    </v-card>

    <v-dialog v-model="dialog" max-width="620">
      <v-card rounded="xl">
        <v-card-title class="text-h6 pa-6 pb-2">{{ forma.id ? 'Uredi trenera' : 'Novi trener' }}</v-card-title>
        <v-form @submit.prevent="spremiTrenera">
          <v-card-text class="px-6">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="forma.ime" label="Ime" prepend-inner-icon="mdi-account" required />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="forma.prezime" label="Prezime" prepend-inner-icon="mdi-account" required />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="forma.email" label="Email" type="email" prepend-inner-icon="mdi-email-outline" required />
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="forma.specijalizacija" label="Specijalizacija" prepend-inner-icon="mdi-certificate-outline" required />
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
      :message="`Želiš li sigurno obrisati trenera ${odabrani?.puno_ime || ''}?`"
      :loading="deleting"
      @confirm="obrisiTrenera"
    />
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500">{{ snackbar.text }}</v-snackbar>
  </v-container>
</template>

