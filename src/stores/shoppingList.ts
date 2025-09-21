import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ShoppingItem {
  id: string
  name: string
  quantity: number
  unit: string
  category: string
  completed: boolean
  addedDate: string
}

export const useShoppingListStore = defineStore('shoppingList', () => {
  const items = ref<ShoppingItem[]>([
    {
      id: '1',
      name: 'Pasta',
      quantity: 2,
      unit: 'boxes',
      category: 'Grains',
      completed: false,
      addedDate: '2024-01-10'
    },
    {
      id: '2',
      name: 'Parmesan Cheese',
      quantity: 1,
      unit: 'block',
      category: 'Dairy',
      completed: false,
      addedDate: '2024-01-10'
    },
    {
      id: '3',
      name: 'Fresh Herbs',
      quantity: 1,
      unit: 'bunch',
      category: 'Vegetables',
      completed: true,
      addedDate: '2024-01-09'
    }
  ])

  function addItem(item: Omit<ShoppingItem, 'id' | 'addedDate' | 'completed'>) {
    const newItem: ShoppingItem = {
      ...item,
      id: Date.now().toString(),
      completed: false,
      addedDate: new Date().toISOString().split('T')[0]
    }
    items.value.push(newItem)
    saveToStorage()
  }

  function toggleCompleted(id: string) {
    const item = items.value.find(item => item.id === id)
    if (item) {
      item.completed = !item.completed
      saveToStorage()
    }
  }

  function removeItem(id: string) {
    items.value = items.value.filter(item => item.id !== id)
    saveToStorage()
  }

  function clearCompleted() {
    items.value = items.value.filter(item => !item.completed)
    saveToStorage()
  }

  function generateFromMealPlan(recipeIngredients: string[]) {
    recipeIngredients.forEach(ingredient => {
      const exists = items.value.some(item => 
        item.name.toLowerCase() === ingredient.toLowerCase()
      )
      if (!exists) {
        addItem({
          name: ingredient,
          quantity: 1,
          unit: 'item',
          category: 'Ingredients'
        })
      }
    })
  }

  function saveToStorage() {
    localStorage.setItem('shopping-list', JSON.stringify(items.value))
  }

  function loadFromStorage() {
    const stored = localStorage.getItem('shopping-list')
    if (stored) {
      items.value = JSON.parse(stored)
    }
  }

  loadFromStorage()

  return {
    items,
    addItem,
    toggleCompleted,
    removeItem,
    clearCompleted,
    generateFromMealPlan
  }
})
