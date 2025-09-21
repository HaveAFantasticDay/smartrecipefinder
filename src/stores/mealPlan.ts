import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface MealPlan {
  id: string
  date: string
  breakfast?: string
  lunch?: string
  dinner?: string
  snack?: string
}

export const useMealPlanStore = defineStore('mealPlan', () => {
  const mealPlans = ref<MealPlan[]>([])

  function getMealPlan(date: string): MealPlan {
    let plan = mealPlans.value.find(p => p.date === date)
    if (!plan) {
      plan = {
        id: Date.now().toString(),
        date
      }
      mealPlans.value.push(plan)
    }
    return plan
  }

  function updateMealPlan(date: string, mealType: string, recipeId: string) {
    const plan = getMealPlan(date)
    ;(plan as any)[mealType] = recipeId
    saveToStorage()
  }

  function removeMeal(date: string, mealType: string) {
    const plan = getMealPlan(date)
    ;(plan as any)[mealType] = undefined
    saveToStorage()
  }

  function getWeekMealPlans(startDate: Date) {
    const plans = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      const dateString = date.toISOString().split('T')[0]
      plans.push(getMealPlan(dateString))
    }
    return plans
  }

  function saveToStorage() {
    localStorage.setItem('meal-plans', JSON.stringify(mealPlans.value))
  }

  function loadFromStorage() {
    const stored = localStorage.getItem('meal-plans')
    if (stored) {
      mealPlans.value = JSON.parse(stored)
    }
  }

  loadFromStorage()

  return {
    mealPlans,
    getMealPlan,
    updateMealPlan,
    removeMeal,
    getWeekMealPlans
  }
})
