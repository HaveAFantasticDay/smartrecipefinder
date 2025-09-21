interface SpoonacularRecipe {
  id: number
  title: string
  image: string
  readyInMinutes: number
  servings: number
  usedIngredients: Array<{
    id: number
    name: string
    amount: number
    unit: string
  }>
  missedIngredients: Array<{
    id: number
    name: string
    amount: number
    unit: string
  }>
  nutrition?: {
    calories: number
    protein: string
    carbs: string
    fat: string
  }
}

interface RecipeDetails {
  id: number
  title: string
  image: string
  readyInMinutes: number
  servings: number
  extendedIngredients: Array<{
    id: number
    name: string
    amount: number
    unit: string
    original: string
  }>
  analyzedInstructions: Array<{
    steps: Array<{
      number: number
      step: string
    }>
  }>
  nutrition?: {
    nutrients: Array<{
      name: string
      amount: number
      unit: string
    }>
  }
}

class RecipeApiService {
  private apiKey: string
  private baseUrl = 'https://api.spoonacular.com/recipes'

  constructor() {
    this.apiKey = import.meta.env.VITE_SPOONACULAR_API_KEY || ''
    if (!this.apiKey) {
      console.warn('Spoonacular API key not found. Please add VITE_SPOONACULAR_API_KEY to your .env file')
    }
  }

  async findRecipesByIngredients(ingredients: string[], number: number = 12): Promise<SpoonacularRecipe[]> {
    if (!this.apiKey) {
      console.warn('API key not available, returning empty results')
      return []
    }

    try {
      const ingredientList = ingredients.join(',')
      const response = await fetch(
        `${this.baseUrl}/findByIngredients?ingredients=${encodeURIComponent(ingredientList)}&number=${number}&ranking=1&ignorePantry=true&apiKey=${this.apiKey}`
      )

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching recipes by ingredients:', error)
      return []
    }
  }

  async getRecipeDetails(recipeId: number): Promise<RecipeDetails | null> {
    if (!this.apiKey) {
      console.warn('API key not available')
      return null
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/${recipeId}/information?includeNutrition=true&apiKey=${this.apiKey}`
      )

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error fetching recipe details:', error)
      return null
    }
  }

  async searchRecipes(query: string, number: number = 12): Promise<any> {
    if (!this.apiKey) {
      console.warn('API key not available')
      return { results: [] }
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/complexSearch?query=${encodeURIComponent(query)}&number=${number}&addRecipeInformation=true&fillIngredients=true&apiKey=${this.apiKey}`
      )

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error searching recipes:', error)
      return { results: [] }
    }
  }

  // Convert Spoonacular recipe to our internal format
  convertToInternalFormat(spoonacularRecipe: SpoonacularRecipe, details?: RecipeDetails): any {
    const nutrition = details?.nutrition?.nutrients || []
    const calories = nutrition.find(n => n.name === 'Calories')?.amount || 0
    const protein = nutrition.find(n => n.name === 'Protein')?.amount || 0
    const carbs = nutrition.find(n => n.name === 'Carbohydrates')?.amount || 0
    const fat = nutrition.find(n => n.name === 'Fat')?.amount || 0

    const instructions = details?.analyzedInstructions?.[0]?.steps?.map(step => step.step) || []
    const ingredients = details?.extendedIngredients?.map(ing => ing.original) || 
                       spoonacularRecipe.usedIngredients?.map(ing => ing.name) || []

    // Generate tags based on recipe properties
    const tags = []
    if (spoonacularRecipe.readyInMinutes <= 30) tags.push('Quick')
    if (protein > 20) tags.push('High Protein')
    if (spoonacularRecipe.missedIngredients?.length === 0) tags.push('Complete Match')
    if (spoonacularRecipe.usedIngredients?.length > spoonacularRecipe.missedIngredients?.length) {
      tags.push('Mostly Available')
    }

    return {
      id: spoonacularRecipe.id.toString(),
      title: spoonacularRecipe.title,
      image: spoonacularRecipe.image,
      readyInMinutes: spoonacularRecipe.readyInMinutes,
      servings: spoonacularRecipe.servings,
      ingredients,
      instructions,
      nutrition: {
        calories: Math.round(calories),
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat)
      },
      tags,
      usedIngredients: spoonacularRecipe.usedIngredients || [],
      missedIngredients: spoonacularRecipe.missedIngredients || []
    }
  }
}

export const recipeApiService = new RecipeApiService()
export type { SpoonacularRecipe, RecipeDetails }
