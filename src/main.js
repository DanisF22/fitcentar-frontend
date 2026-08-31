import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import './styles.css'

import App from './App.vue'
import router from './router'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'fitTheme',
    themes: {
      fitTheme: {
        dark: false,
        colors: {
          primary: '#2563EB',
          secondary: '#0F766E',
          accent: '#F59E0B',
          background: '#F4F7FB',
          surface: '#FFFFFF',
          error: '#DC2626',
        },
      },
    },
  },
})

createApp(App).use(router).use(vuetify).mount('#app')

