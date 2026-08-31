<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import { apiRequest } from '../services/api'

const headers = [
  { title: 'Član', key: 'clan.puno_ime' },
  { title: 'Trening', key: 'trening.naziv' },
  { title: 'Termin', key: 'termin', sortable: false },
  { title: 'Status', key: 'status' },
  { title: 'Rezervirano', key: 'datum_rezervacije' },
  { title: 'Akcije', key: 'actions', sortable: false, align: 'end' },
]

const rezervacije = ref([])
const clanovi = ref([])
const treninzi = ref([])
const loading = ref(false)
const search = ref('')
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const dialog = ref(false)
const deleteDialog = ref(false)
const saving = ref(false)
const deleting = ref(false)
const odabrana = ref(null)
const snackbar = reactive({ show: false, text: '', color: 'success' })
const statusi = [
  { title: 'Potvrđena', value: 'potvrdena' },
  { title: 'Otkazana', value: 'otkazana' },
  { title: 'Odradena', value: 'odradena' },
]
const praznaForma = () => ({ id: null, clan_id: null, trening_id: null, status: 'potvrdena' })
const forma = reactive(praznaForma())

function poruka(text, color = 'success') {
  Object.assign(snackbar, { show: true, text, color })
}

function bojaStatusa(status) {
  return { potvrdena: 'success', otkazana: 'error', odradena: 'primary' }[status] || 'default'
}

function nazivStatusa(status) {
  return statusi.find((stavka) => stavka.value === status)?.title || status
}

async function ucitajRezervacije() {
  loading.value = true
  try {
    const params = new URLSearchParams({ q: search.value, page: page.value, per_page: 10 })
    const data = await apiRequest(`/rezervacije?${params}`)
    rezervacije.value = data.items
    pages.value = Math.max(data.pages, 1)
    total.value = data.total
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    loading.value = false
  }
}

async function ucitajDropdownPodatke() {
  try {
    const [clanoviData, treninziData] = await Promise.all([
      apiRequest('/clanovi?page=1&per_page=100'),
      apiRequest('/treninzi?page=1&per_page=100'),
    ])
    clanovi.value = clanoviData.items.filter((clan) => clan.aktivan)
    treninzi.value = treninziData.items
  } catch (error) {
    poruka(error.message, 'error')
  }
}

function novaRezervacija() {
  Object.assign(forma, praznaForma())
  dialog.value = true
}

function urediRezervaciju(rezervacija) {
  Object.assign(forma, {
    id: rezervacija.id,
    clan_id: rezervacija.clan_id,
    trening_id: rezervacija.trening_id,
    status: rezervacija.status,
  })
  dialog.value = true
}

async function spremiRezervaciju() {
  saving.value = true
  try {
    await apiRequest(forma.id ? `/rezervacije/${forma.id}` : '/rezervacije', {
      method: forma.id ? 'PUT' : 'POST',
      body: { ...forma },
    })
    dialog.value = false
    poruka(forma.id ? 'Rezervacija je uređena.' : 'Rezervacija je dodana.')
    await Promise.all([ucitajRezervacije(), ucitajDropdownPodatke()])
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    saving.value = false
  }
}

function potvrdiBrisanje(rezervacija) {
  odabrana.value = rezervacija
  deleteDialog.value = true
}

async function obrisiRezervaciju() {
  deleting.value = true
  try {
    await apiRequest(`/rezervacije/${odabrana.value.id}`, { method: 'DELETE' })
    deleteDialog.value = false
    poruka('Rezervacija je obrisana.')
    await ucitajRezervacije()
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
  searchTimer = setTimeout(ucitajRezervacije, 350)
})
watch(page, ucitajRezervacije)
onMounted(async () => {
  await Promise.all([ucitajRezervacije(), ucitajDropdownPodatke()])
})
</script>

<template>
  <v-container class="page-shell py-8">
    <PageHeader
      title="Rezervacije"
      subtitle="Veza između članova i treninga preko stranih ključeva."
      button-text="Dodaj rezervaciju"
      @action="novaRezervacija"
    />

    <v-card class="content-card" flat>
      <v-card-text class="pa-5">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-text-field v-model="search" label="Pretraži člana, trening ili status" prepend-inner-icon="mdi-magnify" variant="outlined" density="comfortable" hide-details clearable />
          </v-col>
          <v-col cols="12" md="6" class="text-md-right text-medium-emphasis">Ukupno zapisa: {{ total }}</v-col>
        </v-row>
      </v-card-text>

      <v-data-table :headers="headers" :items="rezervacije" :loading="loading" :items-per-page="10" hide-default-footer>
        <template #item.termin="{ item }">
          {{ item.trening?.datum }} u {{ item.trening?.vrijeme }}
        </template>
        <template #item.status="{ item }">
          <v-chip :color="bojaStatusa(item.status)" size="small" variant="tonal">
            {{ nazivStatusa(item.status) }}
          </v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="table-actions">
            <v-btn icon="mdi-pencil-outline" variant="text" color="primary" @click="urediRezervaciju(item)" />
            <v-btn icon="mdi-delete-outline" variant="text" color="error" @click="potvrdiBrisanje(item)" />
          </div>
        </template>
      </v-data-table>
      <v-divider />
      <div class="d-flex justify-center pa-4">
        <v-pagination v-model="page" :length="pages" :total-visible="6" rounded="circle" />
      </div>
    </v-card>

    <v-dialog v-model="dialog" max-width="660">
      <v-card rounded="xl">
        <v-card-title class="text-h6 pa-6 pb-2">{{ forma.id ? 'Uredi rezervaciju' : 'Nova rezervacija' }}</v-card-title>
        <v-form @submit.prevent="spremiRezervaciju">
          <v-card-text class="px-6">
            <v-row>
              <v-col cols="12">
                <v-select
                  v-model="forma.clan_id"
                  :items="clanovi"
                  item-title="puno_ime"
                  item-value="id"
                  label="Član"
                  prepend-inner-icon="mdi-account-outline"
                  required
                />
              </v-col>
              <v-col cols="12">
                <v-select
                  v-model="forma.trening_id"
                  :items="treninzi"
                  item-title="naziv"
                  item-value="id"
                  label="Trening"
                  prepend-inner-icon="mdi-dumbbell"
                  required
                >
                  <template #item="{ props, item }">
                    <v-list-item
                      v-bind="props"
                      :subtitle="`${item.raw.datum} u ${item.raw.vrijeme} - ${item.raw.trener?.puno_ime}`"
                    />
                  </template>
                </v-select>
              </v-col>
              <v-col cols="12">
                <v-select v-model="forma.status" :items="statusi" label="Status" prepend-inner-icon="mdi-list-status" required />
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
      :message="`Želiš li sigurno obrisati rezervaciju za ${odabrana?.clan?.puno_ime || ''}?`"
      :loading="deleting"
      @confirm="obrisiRezervaciju"
    />
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500">{{ snackbar.text }}</v-snackbar>
  </v-container>
</template>

