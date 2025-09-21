<template>
  <div class="dashboard fade-in">
    <div class="container">
      <header class="dashboard-header mb-6">
        <h1>Welcome to Your Kitchen</h1>
        <p class="text-lg text-muted">Manage your pantry, discover recipes, and plan your meals</p>
      </header>

      <div class="grid grid-3 mb-6">
        <div class="stat-card card">
          <div class="stat-icon">
            <Package />
          </div>
          <div class="stat-content">
            <h3>{{ pantryStore.items.length }}</h3>
            <p>Pantry Items</p>
          </div>
        </div>

        <div class="stat-card card">
          <div class="stat-icon">
            <BookOpen />
          </div>
          <div class="stat-content">
            <h3>{{ recipeStore.recipes.length }}</h3>
            <p>Available Recipes</p>
          </div>
        </div>

        <div class="stat-card card">
          <div class="stat-icon warning">
            <AlertTriangle />
          </div>
          <div class="stat-content">
            <h3>{{ pantryStore.expiringItems.length }}</h3>
            <p>Items Expiring Soon</p>
          </div>
        </div>
      </div>

      <div class="grid grid-2 gap-6">
        <div class="card">
          <h2 class="flex items-center gap-2 mb-4">
            <AlertTriangle class="text-warning" />
            Expiring Soon
          </h2>
          <div v-if="pantryStore.expiringItems.length === 0" class="empty-state">
            <p class="text-muted">No items expiring soon! 🎉</p>
          </div>
          <div v-else class="expiring-items">
            <div 
              v-for="item in pantryStore.expiringItems" 
              :key="item.id"
              class="expiring-item"
            >
              <div class="item-info">
                <h4>{{ item.name }}</h4>
                <p class="text-sm text-muted">Expires: {{ formatDate(item.expiryDate!) }}</p>
              </div>
              <div class="item-quantity">
                {{ item.quantity }} {{ item.unit }}
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="recipe-header">
            <h2 class="flex items-center gap-2 mb-4">
              <Lightbulb />
              Recipe Suggestions
            </h2>
            <button 
              class="btn btn-primary btn-sm" 
              @click="findRecipesFromPantry"
              :disabled="recipeStore.isLoading"
            >
              <Search />
              {{ recipeStore.isLoading ? 'Finding...' : 'Find Recipes' }}
            </button>
          </div>
          
          <div v-if="recipeStore.isLoading" class="loading-recipes">
            <div class="loading-spinner-small"></div>
            <p>Finding recipes with your ingredients...</p>
          </div>
          
          <div v-else-if="suggestedRecipes.length === 0" class="no-suggestions">
            <p class="text-muted">Click "Find Recipes" to discover meals you can make with your pantry ingredients!</p>
          </div>
          
          <div v-else class="recipe-suggestions">
            <div 
              v-for="recipe in suggestedRecipes.slice(0, 3)" 
              :key="recipe.id"
              class="recipe-suggestion"
              @click="$router.push('/recipes')"
            >
              <img :src="recipe.image" :alt="recipe.title" class="recipe-image" />
              <div class="recipe-info">
                <h4>{{ recipe.title }}</h4>
                <p class="text-sm text-muted">{{ recipe.readyInMinutes }} min • {{ recipe.servings }} servings</p>
                
                <!-- Ingredient match info -->
                <div v-if="recipe.usedIngredients || recipe.missedIngredients" class="match-info">
                  <span v-if="recipe.usedIngredients?.length" class="match-stat used">
                    ✓ {{ recipe.usedIngredients.length }} have
                  </span>
                  <span v-if="recipe.missedIngredients?.length" class="match-stat missed">
                    ⚠ {{ recipe.missedIngredients.length }} need
                  </span>
                </div>
                
                <div class="recipe-tags">
                  <span v-for="tag in recipe.tags.slice(0, 2)" :key="tag" class="tag">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
            
            <div v-if="suggestedRecipes.length > 3" class="view-more">
              <button class="btn btn-secondary" @click="$router.push('/recipes')">
                View All {{ suggestedRecipes.length }} Recipes
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-6">
        <h2 class="flex items-center gap-2 mb-4">
          <Calendar />
          This Week's Meal Plan
        </h2>
        <div class="week-overview">
          <div 
            v-for="(day, index) in weekDays" 
            :key="day"
            class="day-card glass-light"
          >
            <h4>{{ day }}</h4>
            <div class="day-meals">
              <div class="meal-slot">
                <span class="meal-type">Breakfast</span>
                <span class="meal-name">{{ getMealName(index, 'breakfast') }}</span>
              </div>
              <div class="meal-slot">
                <span class="meal-type">Lunch</span>
                <span class="meal-name">{{ getMealName(index, 'lunch') }}</span>
              </div>
              <div class="meal-slot">
                <span class="meal-type">Dinner</span>
                <span class="meal-name">{{ getMealName(index, 'dinner') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Package, BookOpen, AlertTriangle, Lightbulb, Calendar, Search } from 'lucide-vue-next'
import { usePantryStore } from '../stores/pantry'
import { useRecipeStore } from '../stores/recipes'
import { useMealPlanStore } from '../stores/mealPlan'

const pantryStore = usePantryStore()
const recipeStore = useRecipeStore()
const mealPlanStore = useMealPlanStore()

const suggestedRecipes = ref<any[]>([])

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const weekPlans = computed(() => {
  const today = new Date()
  const monday = new Date(today.setDate(today.getDate() - today.getDay() + 1))
  return mealPlanStore.getWeekMealPlans(monday)
})

async function findRecipesFromPantry() {
  const pantryIngredients = pantryStore.items.map(item => item.name)
  if (pantryIngredients.length === 0) {
    alert('Please add some ingredients to your pantry first!')
    return
  }
  
  const recipes = await recipeStore.findRecipesByIngredients(pantryIngredients)
  suggestedRecipes.value = recipes
}

function getMealName(dayIndex: number, mealType: string) {
  const plan = weekPlans.value[dayIndex]
  const recipeId = (plan as any)[mealType]
  if (!recipeId) return 'Not planned'
  
  const recipe = recipeStore.recipes.find(r => r.id === recipeId)
  return recipe ? recipe.title : 'Not planned'
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}
</script>

<style scoped>
.dashboard-header {
  text-align: center;
  margin-bottom: 48px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--accent-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.warning {
  background: var(--warning);
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-content p {
  color: var(--text-muted);
  margin: 0;
}

.expiring-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.expiring-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: var(--glass-bg-dark);
  border-radius: 8px;
}

.item-info h4 {
  margin: 0 0 4px 0;
  font-size: 1rem;
}

.item-quantity {
  font-weight: 600;
  color: var(--warning);
}

.recipe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.recipe-header h2 {
  margin-bottom: 0;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 0.875rem;
}

.loading-recipes {
  text-align: center;
  padding: 32px;
  color: var(--text-muted);
}

.loading-spinner-small {
  width: 24px;
  height: 24px;
  border: 2px solid var(--glass-border);
  border-top: 2px solid var(--info);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px;
}

.no-suggestions {
  text-align: center;
  padding: 32px;
}

.recipe-suggestions {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recipe-suggestion {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: var(--glass-bg-dark);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recipe-suggestion:hover {
  background: var(--glass-bg-light);
  transform: translateY(-2px);
}

.recipe-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.recipe-info h4 {
  margin: 0 0 8px 0;
  font-size: 1rem;
}

.match-info {
  display: flex;
  gap: 8px;
  margin: 8px 0;
}

.match-stat {
  padding: 2px 6px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 600;
}

.match-stat.used {
  background: rgba(72, 187, 120, 0.2);
  color: var(--success);
}

.match-stat.missed {
  background: rgba(237, 137, 54, 0.2);
  color: var(--warning);
}

.recipe-tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.tag {
  padding: 4px 8px;
  background: var(--accent-bg);
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
}

.view-more {
  text-align: center;
  margin-top: 8px;
}

.week-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.day-card {
  padding: 16px;
  border-radius: 12px;
  text-align: center;
}

.day-card h4 {
  margin-bottom: 12px;
  font-size: 1rem;
}

.day-meals {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meal-slot {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meal-type {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 500;
}

.meal-name {
  font-size: 0.875rem;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 32px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .recipe-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .week-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .recipe-suggestion {
    flex-direction: column;
    text-align: center;
  }
  
  .recipe-image {
    width: 100%;
    height: 120px;
  }
}
</style>
