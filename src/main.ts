import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import './style.css'
import App from './App.vue'

// Import components
import Dashboard from './views/Dashboard.vue'
import Pantry from './views/Pantry.vue'
import Recipes from './views/Recipes.vue'
import MealPlanner from './views/MealPlanner.vue'
import ShoppingList from './views/ShoppingList.vue'

const routes = [
  { path: '/', component: Dashboard },
  { path: '/pantry', component: Pantry },
  { path: '/recipes', component: Recipes },
  { path: '/meal-planner', component: MealPlanner },
  { path: '/shopping-list', component: ShoppingList }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)
app.mount('#app')
