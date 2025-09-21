<template>
  <div class="recipes fade-in">
    <div class="container">
      <header class="page-header mb-6">
        <h1>Recipe Discovery</h1>
        <div class="header-actions">
          <button class="btn btn-secondary" @click="showSuggestedOnly = !showSuggestedOnly">
            <Lightbulb />
            {{ showSuggestedOnly ? 'Show All' : 'Suggested' }}
          </button>
          <button class="btn btn-primary" @click="findPantryRecipes" :disabled="recipeStore.isLoading">
            <Search />
            {{ recipeStore.isLoading ? 'Searching...' : 'Find Recipes' }}
          </button>
        </div>
      </header>

      <div class="recipe-filters mb-6">
        <div class="filter-group">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search recipes..." 
            class="input search-input"
            @keyup.enter="performSearch"
          />
          <select v-model="selectedTag" class="input tag-select">
            <option value="">All Tags</option>
            <option v-for="tag in allTags" :key="tag" :value="tag">
              {{ tag }}
            </option>
          </select>
          <button class="btn btn-secondary" @click="performSearch" :disabled="recipeStore.isLoading">
            <Search />
            Search
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="recipeStore.isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Finding delicious recipes for you...</p>
      </div>

      <!-- Error State -->
      <div v-if="recipeStore.error" class="error-state card">
        <AlertCircle class="error-icon" />
        <h3>Oops! Something went wrong</h3>
        <p>{{ recipeStore.error }}</p>
        <button class="btn btn-primary" @click="retrySearch">Try Again</button>
      </div>

      <!-- Pantry-based suggestions -->
      <div v-if="showSuggestedOnly && suggestedRecipes.length > 0" class="suggested-section mb-6">
        <h2 class="flex items-center gap-2 mb-4">
          <Lightbulb class="text-warning" />
          Recipes You Can Make Now
        </h2>
        <p class="text-muted mb-4">Based on ingredients in your pantry ({{ pantryStore.items.length }} items available)</p>
        
        <div class="pantry-summary mb-4">
          <h3>Your Pantry Ingredients:</h3>
          <div class="ingredient-tags">
            <span v-for="item in pantryStore.items.slice(0, 10)" :key="item.id" class="ingredient-tag">
              {{ item.name }}
            </span>
            <span v-if="pantryStore.items.length > 10" class="ingredient-tag more">
              +{{ pantryStore.items.length - 10 }} more
            </span>
          </div>
        </div>
      </div>

      <div class="recipes-grid">
        <div 
          v-for="recipe in displayedRecipes" 
          :key="recipe.id"
          class="recipe-card card"
          :class="{ 'perfect-match': isPerfectMatch(recipe) }"
        >
          <div class="recipe-image-container">
            <img :src="recipe.image" :alt="recipe.title" class="recipe-image" />
            <button 
              class="favorite-btn"
              :class="{ active: recipeStore.favoriteRecipes.includes(recipe.id) }"
              @click="recipeStore.toggleFavorite(recipe.id)"
            >
              <Heart :fill="recipeStore.favoriteRecipes.includes(recipe.id) ? 'currentColor' : 'none'" />
            </button>
            
            <!-- Match indicator -->
            <div v-if="recipe.usedIngredients || recipe.missedIngredients" class="match-indicator">
              <div class="match-stats">
                <span v-if="recipe.usedIngredients?.length" class="used-ingredients">
                  ✓ {{ recipe.usedIngredients.length }} have
                </span>
                <span v-if="recipe.missedIngredients?.length" class="missed-ingredients">
                  ⚠ {{ recipe.missedIngredients.length }} need
                </span>
              </div>
            </div>
          </div>
          
          <div class="recipe-content">
            <h3>{{ recipe.title }}</h3>
            
            <div class="recipe-meta">
              <div class="meta-item">
                <Clock />
                <span>{{ recipe.readyInMinutes }} min</span>
              </div>
              <div class="meta-item">
                <Users />
                <span>{{ recipe.servings }} servings</span>
              </div>
            </div>
            
            <div class="recipe-tags">
              <span v-for="tag in recipe.tags" :key="tag" class="tag">
                {{ tag }}
              </span>
            </div>
            
            <!-- Ingredient match details -->
            <div v-if="recipe.usedIngredients?.length || recipe.missedIngredients?.length" class="ingredient-match">
              <div v-if="recipe.usedIngredients?.length" class="used-ingredients-list">
                <h4>✓ You have:</h4>
                <div class="ingredient-chips">
                  <span v-for="ing in recipe.usedIngredients.slice(0, 3)" :key="ing.id" class="ingredient-chip used">
                    {{ ing.name }}
                  </span>
                  <span v-if="recipe.usedIngredients.length > 3" class="ingredient-chip more">
                    +{{ recipe.usedIngredients.length - 3 }}
                  </span>
                </div>
              </div>
              
              <div v-if="recipe.missedIngredients?.length" class="missed-ingredients-list">
                <h4>⚠ You need:</h4>
                <div class="ingredient-chips">
                  <span v-for="ing in recipe.missedIngredients.slice(0, 3)" :key="ing.id" class="ingredient-chip missed">
                    {{ ing.name }}
                  </span>
                  <span v-if="recipe.missedIngredients.length > 3" class="ingredient-chip more">
                    +{{ recipe.missedIngredients.length - 3 }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="nutrition-info">
              <div class="nutrition-item">
                <span class="nutrition-label">Calories</span>
                <span class="nutrition-value">{{ recipe.nutrition.calories }}</span>
              </div>
              <div class="nutrition-item">
                <span class="nutrition-label">Protein</span>
                <span class="nutrition-value">{{ recipe.nutrition.protein }}g</span>
              </div>
            </div>
            
            <div class="recipe-actions">
              <button class="btn btn-primary" @click="viewRecipe(recipe)">
                <Eye />
                View Recipe
              </button>
              <button class="btn btn-secondary" @click="addToMealPlan(recipe)">
                <Calendar />
                Add to Plan
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!recipeStore.isLoading && displayedRecipes.length === 0" class="empty-state">
        <BookOpen class="empty-icon" />
        <h3>No recipes found</h3>
        <p v-if="searchQuery || selectedTag">Try adjusting your filters or search terms</p>
        <p v-else-if="showSuggestedOnly">
          No recipes match your pantry ingredients. Try adding more items to your pantry or search for specific recipes.
        </p>
        <p v-else>Click "Find Recipes" to discover meals based on your pantry ingredients!</p>
      </div>
    </div>

    <!-- Recipe Detail Modal -->
    <div v-if="selectedRecipe" class="modal-overlay" @click="closeRecipeModal">
      <div class="recipe-modal glass" @click.stop>
        <div class="modal-header">
          <h2>{{ selectedRecipe.title }}</h2>
          <button class="btn-icon" @click="closeRecipeModal">
            <X />
          </button>
        </div>
        
        <div class="recipe-detail">
          <img :src="selectedRecipe.image" :alt="selectedRecipe.title" class="detail-image" />
          
          <div class="recipe-info-grid">
            <div class="info-card">
              <Clock />
              <div>
                <span class="info-label">Prep Time</span>
                <span class="info-value">{{ selectedRecipe.readyInMinutes }} minutes</span>
              </div>
            </div>
            <div class="info-card">
              <Users />
              <div>
                <span class="info-label">Servings</span>
                <span class="info-value">{{ selectedRecipe.servings }}</span>
              </div>
            </div>
          </div>
          
          <div class="recipe-sections">
            <div class="ingredients-section">
              <h3>Ingredients</h3>
              <ul class="ingredients-list">
                <li v-for="ingredient in selectedRecipe.ingredients" :key="ingredient">
                  {{ ingredient }}
                </li>
              </ul>
            </div>
            
            <div class="instructions-section">
              <h3>Instructions</h3>
              <ol class="instructions-list">
                <li v-for="(instruction, index) in selectedRecipe.instructions" :key="index">
                  {{ instruction }}
                </li>
              </ol>
            </div>
            
            <div class="nutrition-section">
              <h3>Nutrition Information</h3>
              <div class="nutrition-grid">
                <div class="nutrition-card">
                  <span class="nutrition-number">{{ selectedRecipe.nutrition.calories }}</span>
                  <span class="nutrition-label">Calories</span>
                </div>
                <div class="nutrition-card">
                  <span class="nutrition-number">{{ selectedRecipe.nutrition.protein }}g</span>
                  <span class="nutrition-label">Protein</span>
                </div>
                <div class="nutrition-card">
                  <span class="nutrition-number">{{ selectedRecipe.nutrition.carbs }}g</span>
                  <span class="nutrition-label">Carbs</span>
                </div>
                <div class="nutrition-card">
                  <span class="nutrition-number">{{ selectedRecipe.nutrition.fat }}g</span>
                  <span class="nutrition-label">Fat</span>
                </div>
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
import { Lightbulb, Clock, Users, Heart, Eye, Calendar, BookOpen, X, Search, AlertCircle } from 'lucide-vue-next'
import { useRecipeStore, type Recipe } from '../stores/recipes'
import { usePantryStore } from '../stores/pantry'

const recipeStore = useRecipeStore()
const pantryStore = usePantryStore()

const searchQuery = ref('')
const selectedTag = ref('')
const showSuggestedOnly = ref(false)
const selectedRecipe = ref<Recipe | null>(null)
const suggestedRecipes = ref<Recipe[]>([])

const allTags = computed(() => {
  const tags = new Set<string>()
  recipeStore.recipes.forEach(recipe => {
    recipe.tags.forEach(tag => tags.add(tag))
  })
  return Array.from(tags)
})

const filteredRecipes = computed(() => {
  let recipes = showSuggestedOnly.value ? suggestedRecipes.value : recipeStore.recipes
  
  if (searchQuery.value) {
    recipes = recipes.filter(recipe => 
      recipe.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      recipe.ingredients.some(ingredient => 
        ingredient.toLowerCase().includes(searchQuery.value.toLowerCase())
      )
    )
  }
  
  if (selectedTag.value) {
    recipes = recipes.filter(recipe => recipe.tags.includes(selectedTag.value))
  }
  
  return recipes
})

const displayedRecipes = computed(() => filteredRecipes.value)

function isPerfectMatch(recipe: Recipe) {
  return recipe.missedIngredients?.length === 0 && (recipe.usedIngredients?.length || 0) > 0
}

async function findPantryRecipes() {
  const pantryIngredients = pantryStore.items.map(item => item.name)
  if (pantryIngredients.length === 0) {
    alert('Please add some ingredients to your pantry first!')
    return
  }
  
  const recipes = await recipeStore.findRecipesByIngredients(pantryIngredients)
  suggestedRecipes.value = recipes
  showSuggestedOnly.value = true
}

async function performSearch() {
  if (!searchQuery.value.trim()) return
  
  await recipeStore.searchRecipes(searchQuery.value)
  showSuggestedOnly.value = false
}

function retrySearch() {
  if (showSuggestedOnly.value) {
    findPantryRecipes()
  } else if (searchQuery.value) {
    performSearch()
  }
}

function viewRecipe(recipe: Recipe) {
  selectedRecipe.value = recipe
}

function closeRecipeModal() {
  selectedRecipe.value = null
}

function addToMealPlan(recipe: Recipe) {
  alert(`"${recipe.title}" will be added to your meal plan!`)
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.recipe-filters {
  display: flex;
  justify-content: center;
}

.filter-group {
  display: flex;
  gap: 16px;
  max-width: 800px;
  width: 100%;
}

.search-input,
.tag-select {
  flex: 1;
}

.loading-state {
  text-align: center;
  padding: 64px 32px;
  color: var(--text-muted);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--glass-border);
  border-top: 3px solid var(--info);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  text-align: center;
  padding: 32px;
  color: var(--error);
}

.error-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 16px;
}

.suggested-section h2 {
  color: var(--text-light);
}

.pantry-summary h3 {
  margin-bottom: 12px;
  font-size: 1rem;
  color: var(--text-light);
}

.ingredient-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ingredient-tag {
  padding: 4px 8px;
  background: var(--glass-bg-light);
  border-radius: 8px;
  font-size: 0.75rem;
  color: var(--text-light);
  border: 1px solid var(--glass-border);
}

.ingredient-tag.more {
  background: var(--info);
  color: white;
}

.recipes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 24px;
}

.recipe-card {
  overflow: hidden;
  transition: all 0.3s ease;
}

.recipe-card.perfect-match {
  border-color: var(--success);
  box-shadow: 0 0 20px rgba(72, 187, 120, 0.3);
}

.recipe-image-container {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.recipe-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.recipe-card:hover .recipe-image {
  transform: scale(1.05);
}

.favorite-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 8px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  color: var(--text-light);
  cursor: pointer;
  transition: all 0.3s ease;
}

.favorite-btn:hover,
.favorite-btn.active {
  color: #f56565;
  background: var(--glass-bg-light);
}

.match-indicator {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
}

.match-stats {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.used-ingredients,
.missed-ingredients {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.used-ingredients {
  background: rgba(72, 187, 120, 0.9);
  color: white;
}

.missed-ingredients {
  background: rgba(237, 137, 54, 0.9);
  color: white;
}

.recipe-content {
  padding: 20px;
}

.recipe-content h3 {
  margin: 0 0 16px 0;
  font-size: 1.25rem;
}

.recipe-meta {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.meta-item svg {
  width: 16px;
  height: 16px;
}

.recipe-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.tag {
  padding: 4px 8px;
  background: var(--accent-bg);
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
}

.ingredient-match {
  margin-bottom: 16px;
  padding: 12px;
  background: var(--glass-bg-dark);
  border-radius: 8px;
}

.ingredient-match h4 {
  margin: 0 0 8px 0;
  font-size: 0.875rem;
  font-weight: 600;
}

.ingredient-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.ingredient-chip {
  padding: 2px 6px;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
}

.ingredient-chip.used {
  background: rgba(72, 187, 120, 0.2);
  color: var(--success);
}

.ingredient-chip.missed {
  background: rgba(237, 137, 54, 0.2);
  color: var(--warning);
}

.ingredient-chip.more {
  background: var(--glass-bg-light);
  color: var(--text-muted);
}

.nutrition-info {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  padding: 12px;
  background: var(--glass-bg-dark);
  border-radius: 8px;
}

.nutrition-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.nutrition-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.nutrition-value {
  font-weight: 600;
  color: var(--info);
}

.recipe-actions {
  display: flex;
  gap: 12px;
}

.recipe-actions .btn {
  flex: 1;
  justify-content: center;
}

.empty-state {
  text-align: center;
  padding: 64px 32px;
  color: var(--text-muted);
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  opacity: 0.5;
}

.recipe-modal {
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-header h2 {
  margin: 0;
}

.detail-image {
  width: 100%;
  height: 250px;
  object-fit: cover;
  border-radius: 12px;
  margin-bottom: 24px;
}

.recipe-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--glass-bg-dark);
  border-radius: 12px;
}

.info-card svg {
  width: 24px;
  height: 24px;
  color: var(--info);
}

.info-label {
  display: block;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.info-value {
  display: block;
  font-weight: 600;
  color: var(--text-light);
}

.recipe-sections {
  display: grid;
  gap: 32px;
}

.ingredients-section h3,
.instructions-section h3,
.nutrition-section h3 {
  margin-bottom: 16px;
  color: var(--text-light);
}

.ingredients-list,
.instructions-list {
  padding-left: 20px;
  color: var(--text-muted);
  line-height: 1.6;
}

.ingredients-list li,
.instructions-list li {
  margin-bottom: 8px;
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.nutrition-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: var(--glass-bg-dark);
  border-radius: 12px;
  text-align: center;
}

.nutrition-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--info);
  margin-bottom: 4px;
}

.nutrition-card .nutrition-label {
  font-size: 0.875rem;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .filter-group {
    flex-direction: column;
  }
  
  .recipes-grid {
    grid-template-columns: 1fr;
  }
  
  .recipe-actions {
    flex-direction: column;
  }
  
  .recipe-info-grid {
    grid-template-columns: 1fr;
  }
  
  .nutrition-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
