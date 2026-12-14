import { createApp } from 'vue'
import App from './App.vue'
import './styles/normalize.css'
import './styles/tokens.scss'
// Todos los temas de styles/themes/: añadir un tema no requiere tocar este archivo.
import.meta.glob('./styles/themes/*.scss', { eager: true })
import './styles/base.scss'

createApp(App).mount('#todo-app')
