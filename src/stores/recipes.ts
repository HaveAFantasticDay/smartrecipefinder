import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { recipeApiService } from '../services/recipeApi'

export interface Recipe {
  id: string
  title: string
  image: string
  readyInMinutes: number
  servings: number
  ingredients: string[]
  instructions: string[]
  nutrition: {
    calories: number
    protein: number
    carbs: number
    fat: number
  }
  tags: string[]
  usedIngredients?: Array<{
    id: number
    name: string
    amount: number
    unit: string
  }>
  missedIngredients?: Array<{
    id: number
    name: string
    amount: number
    unit: string
  }>
}

export const useRecipeStore = defineStore('recipes', () => {
  // Static recipes for fallback
  const staticRecipes = ref<Recipe[]>([
    {
      id: 'static-1',
      title: 'Chicken Tomato Rice Bowl',
      image: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400',
      readyInMinutes: 30,
      servings: 4,
      ingredients: ['Chicken Breast', 'Tomatoes', 'Rice', 'Onions', 'Garlic', 'Olive Oil'],
      instructions: [
        'Cook rice according to package instructions',
        'Season and cook chicken breast until golden',
        'Sauté onions and garlic until fragrant',
        'Add tomatoes and cook until soft',
        'Combine chicken with tomato mixture',
        'Serve over rice'
      ],
      nutrition: {
        calories: 420,
        protein: 35,
        carbs: 45,
        fat: 12
      },
      tags: ['High Protein', 'Gluten Free', 'One Bowl']
    },
    {
      id: 'static-2',
      title: 'Creamy Chicken Pasta',
      image: 'https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=400',
      readyInMinutes: 25,
      servings: 3,
      ingredients: ['Chicken Breast', 'Pasta', 'Milk', 'Garlic', 'Parmesan', 'Herbs'],
      instructions: [
        'Cook pasta according to package directions',
        'Season and cook chicken, then slice',
        'Make cream sauce with milk and garlic',
        'Add parmesan and herbs',
        'Combine pasta, chicken, and sauce',
        'Serve immediately'
      ],
      nutrition: {
        calories: 520,
        protein: 38,
        carbs: 52,
        fat: 18
      },
      tags: ['Comfort Food', 'Quick', 'Creamy']
    },
    {
      id: 'static-3',
      title: 'Mediterranean Rice Salad',
      image: 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=400',
      readyInMinutes: 20,
      servings: 4,
      ingredients: ['Rice', 'Tomatoes', 'Onions', 'Olive Oil', 'Lemon', 'Herbs'],
      instructions: [
        'Cook rice and let cool',
        'Dice tomatoes and onions',
        'Mix olive oil with lemon juice',
        'Combine all ingredients',
        'Season with herbs and salt',
        'Chill before serving'
      ],
      nutrition: {
        calories: 280,
        protein: 6,
        carbs: 48,
        fat: 8
      },
      tags: ['Vegetarian', 'Fresh', 'Mediterranean']
    }
  ])

  const apiRecipes = ref<Recipe[]>([])
  const favoriteRecipes = ref<string[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const recipes = computed(() => [...staticRecipes.value, ...apiRecipes.value])

  async function findRecipesByIngredients(ingredients: string[]) {
    if (ingredients.length === 0) return []

    isLoading.value = true
    error.value = null

    try {
      // First, find static recipes that match
      const staticMatches = staticRecipes.value.filter(recipe => 
        ingredients.some(ingredient => 
          recipe.ingredients.some(recipeIngredient => 
            recipeIngredient.toLowerCase().includes(ingredient.toLowerCase())
          )
        )
      )

      // Then fetch from API
      const spoonacularRecipes = await recipeApiService.findRecipesByIngredients(ingredients, 20)
      
      // Convert API recipes to our format
      const convertedRecipes = await Promise.all(
        spoonacularRecipes.map(async (spoonacularRecipe) => {
          // Get detailed information for better conversion
          const details = await recipeApiService.getRecipeDetails(spoonacularRecipe.id)
          return recipeApiService.convertToInternalFormat(spoonacularRecipe, details || undefined)
        })
      )

      // Update API recipes
      apiRecipes.value = convertedRecipes

      // Return combined results, prioritizing recipes with more matching ingredients
      const allMatches = [...staticMatches, ...convertedRecipes]
      
      return allMatches.sort((a, b) => {
        const aUsed = a.usedIngredients?.length || 0
        const bUsed = b.usedIngredients?.length || 0
        const aMissed = a.missedIngredients?.length || 0
        const bMissed = b.missedIngredients?.length || 0
        
        // Prioritize recipes with more used ingredients and fewer missed ingredients
        return (bUsed - aMissed) - (aUsed - bMissed)
      })

    } catch (err) {
      error.value = 'Failed to fetch recipes from API'
      console.error('Error finding recipes by ingredients:', err)
      
      // Return static matches as fallback
      return staticRecipes.value.filter(recipe => 
        ingredients.some(ingredient => 
          recipe.ingredients.some(recipeIngredient => 
            recipeIngredient.toLowerCase().includes(ingredient.toLowerCase())
          )
        )
      )
    } finally {
      isLoading.value = false
    }
  }

  async function searchRecipes(query: string) {
    if (!query.trim()) return []

    isLoading.value = true
    error.value = null

    try {
      const searchResults = await recipeApiService.searchRecipes(query, 15)
      
      const convertedRecipes = await Promise.all(
        searchResults.results.map(async (recipe: any) => {
          const details = await recipeApiService.getRecipeDetails(recipe.id)
          return recipeApiService.convertToInternalFormat(recipe, details || undefined)
        })
      )

      apiRecipes.value = convertedRecipes
      return convertedRecipes

    } catch (err) {
      error.value = 'Failed to search recipes'
      console.error('Error searching recipes:', err)
      return []
    } finally {
      isLoading.value = false
    }
  }

  function toggleFavorite(recipeId: string) {
    const index = favoriteRecipes.value.indexOf(recipeId)
    if (index === -1) {
      favoriteRecipes.value.push(recipeId)
    } else {
      favoriteRecipes.value.splice(index, 1)
    }
    saveToStorage()
  }

  function saveToStorage() {
    localStorage.setItem('favorite-recipes', JSON.stringify(favoriteRecipes.value))
  }

  function loadFromStorage() {
    const stored = localStorage.getItem('favorite-recipes')
    if (stored) {
      favoriteRecipes.value = JSON.parse(stored)
    }
  }

  loadFromStorage()

  return {
    recipes,
    staticRecipes,
    apiRecipes,
    favoriteRecipes,
    isLoading,
    error,
    toggleFavorite,
    findRecipesByIngredients,
    searchRecipes
  }
})
