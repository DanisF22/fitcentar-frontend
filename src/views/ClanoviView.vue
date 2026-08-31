<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import { apiRequest } from '../services/api'

const headers = [
  { title: 'Član', key: 'puno_ime' },
  { title: 'Email', key: 'email' },
  { title: 'Telefon', key: 'telefon' },
  { title: 'Učlanjenje', key: 'datum_uclanjenja' },
  { title: 'Status', key: 'aktivan', sortable: false },
  { title: 'Akcije', key: 'actions', sortable: false, align: 'end' },
]

const clanovi = ref([])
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
  ime: '',
  prezime: '',
  email: '',
  telefon: '',
  datum_uclanjenja: new Date().toISOString().slice(0, 10),
  aktivan: true,
})
const forma = reactive(praznaForma())

function poruka(text, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.show = true
}

async function ucitajClanove() {
  loading.value = true
  try {
    const params = new URLSearchParams({
      q: search.value,
      page: page.value,
      per_page: 10,
    })
    const data = await apiRequest(`/clanovi?${params}`)
    clanovi.value = data.items
    pages.value = Math.max(data.pages, 1)
    total.value = data.total
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    loading.value = false
  }
}

function noviClan() {
  Object.assign(forma, praznaForma())
  dialog.value = true
}

function urediClan(clan) {
  Object.assign(forma, {
    id: clan.id,
    ime: clan.ime,
    prezime: clan.prezime,
    email: clan.email,
    telefon: clan.telefon || '',
    datum_uclanjenja: clan.datum_uclanjenja,
    aktivan: clan.aktivan,
  })
  dialog.value = true
}

async function spremiClana() {
  saving.value = true
  try {
    const method = forma.id ? 'PUT' : 'POST'
    const path = forma.id ? `/clanovi/${forma.id}` : '/clanovi'
    await apiRequest(path, { method, body: { ...forma } })
    dialog.value = false
    poruka(forma.id ? 'Član je uređen.' : 'Član je dodan.')
    await ucitajClanove()
  } catch (error) {
    poruka(error.message, 'error')
  } finally {
    saving.value = false
  }
}

function potvrdiBrisanje(clan) {
  odabrani.value = clan
  deleteDialog.value = true
}

async function obrisiClana() {
  deleting.value = true
  try {
    await apiRequest(`/clanovi/${odabrani.value.id}`, { method: 'DELETE' })
    deleteDialog.value = false
    poruka('Član je obrisan.')
    await ucitajClanove()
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
  searchTimer = setTimeout(ucitajClanove, 350)
})

watch(page, ucitajClanove)
onMounted(ucitajClanove)
</script>

<template>
  <v-container class="page-shell py-8">
    <PageHeader
      title="Članovi"
      subtitle="Dodavanje, pregled, uređivanje i brisanje članova."
      button-text="Dodaj člana"
      @action="noviClan"
    />

    <v-card class="content-card" flat>
      <v-card-text class="pa-5">
        <v-row align="center">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="search"
              label="Pretraži članove"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="comfortable"
              hide-details
              clearable
            />
          </v-col>
          <v-col cols="12" md="6" class="text-md-right text-medium-emphasis">
            Ukupno zapisa: {{ total }}
          </v-col>
        </v-row>
      </v-card-text>

      <v-data-table
        :headers="headers"
        :items="clanovi"
        :loading="loading"
        :items-per-page="10"
        hide-default-footer
      >
        <template #item.aktivan="{ item }">
          <v-chip :color="item.aktivan ? 'success' : 'default'" size="small" variant="tonal">
            {{ item.aktivan ? 'Aktivan' : 'Neaktivan' }}
          </v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="table-actions">
            <v-btn icon="mdi-pencil-outline" variant="text" color="primary" @click="urediClan(item)" />
            <v-btn icon="mdi-delete-outline" variant="text" color="error" @click="potvrdiBrisanje(item)" />
          </div>
        </template>
      </v-data-table>

      <v-divider />
      <div class="d-flex justify-center pa-4">
        <v-pagination v-model="page" :length="pages" :total-visible="6" rounded="circle" />
      </div>
    </v-card>

    <v-dialog v-model="dialog" max-width="640">
      <v-card rounded="xl">
        <v-card-title class="text-h6 pa-6 pb-2">
          {{ forma.id ? 'Uredi člana' : 'Novi član' }}
        </v-card-title>
        <v-form @submit.prevent="spremiClana">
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
              <v-col cols="12" sm="6">
                <v-text-field v-model="forma.telefon" label="Telefon" prepend-inner-icon="mdi-phone-outline" />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field v-model="forma.datum_uclanjenja" label="Datum učlanjenja" type="date" prepend-inner-icon="mdi-calendar" required />
              </v-col>
              <v-col cols="12">
                <v-switch v-model="forma.aktivan" label="Aktivan član" color="primary" hide-details />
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
      :message="`Želiš li sigurno obrisati člana ${odabrani?.puno_ime || ''}?`"
      :loading="deleting"
      @confirm="obrisiClana"
    />

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3500">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

