# FitCentar - frontend

Vue 3 + Vuetify 3 frontend za studentski projekt evidencije fitness centra. Sadrži dashboard i četiri CRUD stranice: članovi, treneri, treninzi i rezervacije.

## Pokretanje

Potrebno je imati instaliran Node.js. U ovom folderu pokrenuti:

```powershell
npm install
npm run dev
```

Frontend se otvara na `http://localhost:5173` i očekuje backend na `http://127.0.0.1:5000/api`.

Ako backend radi na drugoj adresi, kopirati `.env.example` u `.env.local` i promijeniti `VITE_API_URL`.

## Ako profesor obriše generirane foldere

Ako su obrisani `node_modules`, `dist`, `.vite` ili `.vite-temp`, ne vraćaju se ručno. Dovoljno je:

```powershell
npm install
npm run dev
```

`package.json` i `package-lock.json` se ne brišu jer iz njih `npm install` zna koje pakete treba ponovno instalirati.

## Što se vidi u projektu

- `v-model` povezuje inpute i podatke forme.
- `v-if` uvjetno prikazuje poruke i loading stanje.
- `@click` pokreće dodavanje, uređivanje i brisanje.
- `ref` čuva jednostavne reaktivne vrijednosti, a `reactive` cijelu formu ili snackbar.
- `fetch` se nalazi u `src/services/api.js`.
- `v-dialog` prikazuje forme i potvrdu brisanja.
- `v-snackbar` prikazuje uspjeh ili grešku.
- Vuetify grid koristi `v-container`, `v-row`, `v-col` te `cols`, `sm`, `md` i `lg`.
- Dropdownovi za `trener_id`, `clan_id` i `trening_id` sprječavaju ručni unos stranih ključeva.

## GitHub predaja

Ovaj folder ide u poseban GitHub repozitorij, npr. `fitcentar-frontend`. Ne slati `node_modules`, `dist` ni Vite cache foldere.

