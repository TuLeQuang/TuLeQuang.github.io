import { createApp } from 'vue'
import App from './App.vue'
import { i18n } from './i18n'
import { applyLocaleSideEffects } from './composables/useLocale'
import { initRouter } from './composables/useRouter'
import './style.css'

initRouter()

const app = createApp(App)
app.use(i18n)
applyLocaleSideEffects(i18n.global.locale.value)
app.mount('#app')
