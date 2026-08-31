import { createRouter, createWebHistory } from 'vue-router'

import ClanoviView from '../views/ClanoviView.vue'
import DashboardView from '../views/DashboardView.vue'
import RezervacijeView from '../views/RezervacijeView.vue'
import TreneriView from '../views/TreneriView.vue'
import TreninziView from '../views/TreninziView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'dashboard', component: DashboardView },
    { path: '/clanovi', name: 'clanovi', component: ClanoviView },
    { path: '/treneri', name: 'treneri', component: TreneriView },
    { path: '/treninzi', name: 'treninzi', component: TreninziView },
    { path: '/rezervacije', name: 'rezervacije', component: RezervacijeView },
  ],
})

export default router

