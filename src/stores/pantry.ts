import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface PantryItem {
  id: string
  name: string
  quantity: number
  unit: string
  category: string
  expiryDate?: string
  addedDate: string
}

export const usePantryStore = defineStore('pantry', () => {
  const items = ref<PantryItem[]>([
    {
      id: '1',
      name: 'Chicken Breast',
      quantity: 2,
      unit: 'lbs',
      category: 'Meat',
      expiryDate: '2024-01-15',
      addedDate: '2024-01-10'
    },
    {
      id: '2',
      name: 'Tomatoes',
      quantity: 6,
      unit: 'pieces',
      category: 'Vegetables',
      expiryDate: '2024-01-12',
      addedDate: '2024-01-08'
    },
    {
      id: '3',
      name: 'Rice',
      quantity: 1,
      unit: 'kg',
      category: 'Grains',
      addedDate: '2024-01-05'
    },
    {
      id: '4',
      name: 'Milk',
      quantity: 1,
      unit: 'liter',
      category: 'Dairy',
      expiryDate: '2024-01-14',
      addedDate: '2024-01-09'
    },
    {
      id: '5',
      name: 'Onions',
      quantity: 3,
      unit: 'pieces',
      category: 'Vegetables',
      addedDate: '2024-01-07'
    }
  ])

  const categories = computed(() => {
    const cats = new Set(items.value.map(item => item.category))
    return Array.from(cats)
  })

  const expiringItems = computed(() => {
    const today = new Date()
    const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
    
    return items.value.filter(item => {
      if (!item.expiryDate) return false
      const expiryDate = new Date(item.expiryDate)
      return expiryDate <= threeDaysFromNow
    })
  })

  function addItem(item: Omit<PantryItem, 'id' | 'addedDate'>) {
    const newItem: PantryItem = {
      ...item,
      id: Date.now().toString(),
      addedDate: new Date().toISOString().split('T')[0]
    }
    items.value.push(newItem)
    saveToStorage()
  }

  function updateItem(id: string, updates: Partial<PantryItem>) {
    const index = items.value.findIndex(item => item.id === id)
    if (index !== -1) {
      items.value[index] = { ...items.value[index], ...updates }
      saveToStorage()
    }
  }

  function removeItem(id: string) {
    items.value = items.value.filter(item => item.id !== id)
    saveToStorage()
  }

  function saveToStorage() {
    localStorage.setItem('pantry-items', JSON.stringify(items.value))
  }

  function loadFromStorage() {
    const stored = localStorage.getItem('pantry-items')
    if (stored) {
      items.value = JSON.parse(stored)
    }
  }

  // Load from storage on initialization
  loadFromStorage()

  return {
    items,
    categories,
    expiringItems,
    addItem,
    updateItem,
    removeItem
  }
})
