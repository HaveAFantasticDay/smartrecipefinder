<template>
  <div class="meal-planner fade-in">
    <div class="container">
      <header class="page-header mb-6">
        <h1>Meal Planner</h1>
        <div class="week-navigation">
          <button class="btn btn-secondary" @click="previousWeek">
            <ChevronLeft />
          </button>
          <span class="week-display">{{ weekDisplayText }}</span>
          <button class="btn btn-secondary" @click="nextWeek">
            <ChevronRight />
          </button>
        </div>
      </header>

      <div class="meal-planner-grid">
        <div class="day-column" v-for="(day, index) in weekDays" :key="day">
          <div class="day-header">
            <h3>{{ day }}</h3>
            <span class="day-date">{{ formatDayDate(index) }}</span>
          </div>
          
          <div class="meal-slots">
            <div 
              v-for="mealType in mealTypes" 
              :key="mealType"
              class="meal-slot"
              :class="{ 'has-meal': getMeal(index, mealType) }"
              @drop="onDrop($event, index, mealType)"
              @dragover.prevent
              @dragenter.prevent
            >
              <div class="meal-header">
                <span class="meal-type">{{ mealType }}</span>
                <button 
                  v-if="getMeal(index, mealType)"
                  class="remove-meal-btn"
                  @click="removeMeal(index, mealType)"
                >
                  <X />
                </button>
              </div>
              
              <div v-if="getMeal(index, mealType)" class="planned-meal">
                <img :src="getMeal(index, mealType)?.image" :alt="getMeal(index, mealType)?.title" class="meal-image" />
                <div class="meal-info">
                  <h4>{{ getMeal(index, mealType)?.title }}</h4>
                  <div class="meal-meta">
                    <span>{{ getMeal(index, mealType)?.readyInMinutes }} min</span>
                    <span>{{ getMeal(index, mealType)?.nutrition.calories }} cal</span>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-meal-slot">
                <Plus class="plus-icon" />
                <span>Add {{ mealType.toLowerCase() }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="recipe-suggestions card mt-6">
        <h2 class="mb-4">Available Recipes</h2>
        <div class="suggestions-grid">
          <div 
            v-for="recipe in recipeStore.recipes" 
            :key="recipe.id"
            class="suggestion-card"
            draggable="true"
            @dragstart="onDragStart($event, recipe)"
          >
            <img :src="recipe.image" :alt="recipe.title" class="suggestion-image" />
            <div class="suggestion-info">
              <h4>{{ recipe.title }}</h4>
              <div class="suggestion-meta">
                <span>{{ recipe.readyInMinutes }} min</span>
                <span>{{ recipe.nutrition.calories }} cal</span>
              </div>
              <div class="suggestion-tags">
                <span v-for="tag in recipe.tags.slice(0, 2)" :key="tag" class="tag">
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="meal-plan-actions card mt-6">
        <h2 class="mb-4">Meal Plan Actions</h2>
        <div class="actions-grid">
          <button class="btn btn-primary" @click="generateShoppingList">
            <ShoppingCart />
            Generate Shopping List
          </button>
          <button class="btn btn-secondary" @click="exportMealPlan">
            <Download />
            Export Meal Plan
          </button>
          <button class="btn btn-secondary" @click="clearWeekPlan">
            <Trash2 />
            Clear Week
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, Plus, X, ShoppingCart, Download, Trash2 } from 'lucide-vue-next'
import { useRecipeStore, type Recipe } from '../stores/recipes'
import { useMealPlanStore } from '../stores/mealPlan'
import { useShoppingListStore } from '../stores/shoppingList'

const recipeStore = useRecipeStore()
const mealPlanStore = useMealPlanStore()
const shoppingListStore = useShoppingListStore()

const currentWeekStart = ref(getMonday(new Date()))
const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack']

const weekDisplayText = computed(() => {
  const start = new Date(currentWeekStart.value)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  
  return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
})

const weekPlans = computed(() => {
  return mealPlanStore.getWeekMealPlans(currentWeekStart.value)
})

function getMonday(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

function formatDayDate(dayIndex: number) {
  const date = new Date(currentWeekStart.value)
  date.setDate(currentWeekStart.value.getDate() + dayIndex)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function previousWeek() {
  const newDate = new Date(currentWeekStart.value)
  newDate.setDate(newDate.getDate() - 7)
  currentWeekStart.value = newDate
}

function nextWeek() {
  const newDate = new Date(currentWeekStart.value)
  newDate.setDate(newDate.getDate() + 7)
  currentWeekStart.value = newDate
}

function getMeal(dayIndex: number, mealType: string): Recipe | null {
  const plan = weekPlans.value[dayIndex]
  const recipeId = (plan as any)[mealType.toLowerCase()]
  if (!recipeId) return null
  
  return recipeStore.recipes.find(r => r.id === recipeId) || null
}

function onDragStart(event: DragEvent, recipe: Recipe) {
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', recipe.id)
  }
}

function onDrop(event: DragEvent, dayIndex: number, mealType: string) {
  event.preventDefault()
  if (event.dataTransfer) {
    const recipeId = event.dataTransfer.getData('text/plain')
    const date = new Date(currentWeekStart.value)
    date.setDate(date.getDate() + dayIndex)
    const dateString = date.toISOString().split('T')[0]
    
    mealPlanStore.updateMealPlan(dateString, mealType.toLowerCase(), recipeId)
  }
}

function removeMeal(dayIndex: number, mealType: string) {
  const date = new Date(currentWeekStart.value)
  date.setDate(date.getDate() + dayIndex)
  const dateString = date.toISOString().split('T')[0]
  
  mealPlanStore.removeMeal(dateString, mealType.toLowerCase())
}

function generateShoppingList() {
  const allIngredients: string[] = []
  
  weekPlans.value.forEach(plan => {
    Object.values(plan).forEach(recipeId => {
      if (typeof recipeId === 'string') {
        const recipe = recipeStore.recipes.find(r => r.id === recipeId)
        if (recipe) {
          allIngredients.push(...recipe.ingredients)
        }
      }
    })
  })
  
  shoppingListStore.generateFromMealPlan(allIngredients)
  alert('Shopping list generated! Check the Shopping List page.')
}

function exportMealPlan() {
  const planData = weekPlans.value.map((plan, index) => ({
    day: weekDays[index],
    date: formatDayDate(index),
    meals: {
      breakfast: getMeal(index, 'Breakfast')?.title || 'Not planned',
      lunch: getMeal(index, 'Lunch')?.title || 'Not planned',
      dinner: getMeal(index, 'Dinner')?.title || 'Not planned',
      snack: getMeal(index, 'Snack')?.title || 'Not planned'
    }
  }))
  
  const dataStr = JSON.stringify(planData, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `meal-plan-${weekDisplayText.value}.json`
  link.click()
}

function clearWeekPlan() {
  if (confirm('Are you sure you want to clear this week\'s meal plan?')) {
    weekPlans.value.forEach((plan, index) => {
      const date = new Date(currentWeekStart.value)
      date.setDate(date.getDate() + index)
      const dateString = date.toISOString().split('T')[0]
      
      mealTypes.forEach(mealType => {
        mealPlanStore.removeMeal(dateString, mealType.toLowerCase())
      })
    })
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.week-navigation {
  display: flex;
  align-items: center;
  gap: 16px;
}

.week-display {
  font-weight: 600;
  color: var(--text-light);
  min-width: 200px;
  text-align: center;
}

.meal-planner-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.day-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.day-header {
  text-align: center;
  padding: 16px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
}

.day-header h3 {
  margin: 0 0 4px 0;
  font-size: 1rem;
}

.day-date {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.meal-slots {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.meal-slot {
  min-height: 120px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 2px dashed var(--glass-border);
  border-radius: 12px;
  padding: 12px;
  transition: all 0.3s ease;
}

.meal-slot:hover {
  border-color: var(--info);
  background: var(--glass-bg-light);
}

.meal-slot.has-meal {
  border-style: solid;
  border-color: var(--success);
}

.meal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.meal-type {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
}

.remove-meal-btn {
  padding: 4px;
  background: rgba(245, 101, 101, 0.8);
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.remove-meal-btn:hover {
  background: rgba(245, 101, 101, 1);
}

.planned-meal {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meal-image {
  width: 100%;
  height: 60px;
  object-fit: cover;
  border-radius: 8px;
}

.meal-info h4 {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.2;
}

.meal-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.empty-meal-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 80px;
  color: var(--text-muted);
  text-align: center;
}

.plus-icon {
  width: 24px;
  height: 24px;
  margin-bottom: 8px;
  opacity: 0.5;
}

.suggestions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.suggestion-card {
  background: var(--glass-bg-dark);
  border-radius: 12px;
  padding: 12px;
  cursor: grab;
  transition: all 0.3s ease;
}

.suggestion-card:hover {
  background: var(--glass-bg-light);
  transform: translateY(-2px);
}

.suggestion-card:active {
  cursor: grabbing;
}

.suggestion-image {
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 8px;
}

.suggestion-info h4 {
  margin: 0 0 8px 0;
  font-size: 0.875rem;
  line-height: 1.2;
}

.suggestion-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.suggestion-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.tag {
  padding: 2px 6px;
  background: var(--accent-bg);
  border-radius: 8px;
  font-size: 0.625rem;
  color: white;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.actions-grid .btn {
  justify-content: center;
}

@media (max-width: 1024px) {
  .meal-planner-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .meal-planner-grid {
    grid-template-columns: 1fr;
  }
  
  .suggestions-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
}
</style>
