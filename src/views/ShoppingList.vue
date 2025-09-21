<template>
  <div class="shopping-list fade-in">
    <div class="container">
      <header class="page-header mb-6">
        <h1>Shopping List</h1>
        <div class="header-actions">
          <button class="btn btn-secondary" @click="clearCompleted" v-if="completedItems.length > 0">
            <Trash2 />
            Clear Completed
          </button>
          <button class="btn btn-primary" @click="showAddModal = true">
            <Plus />
            Add Item
          </button>
        </div>
      </header>

      <div class="shopping-stats mb-6">
        <div class="stat-card card">
          <div class="stat-content">
            <h3>{{ totalItems }}</h3>
            <p>Total Items</p>
          </div>
        </div>
        <div class="stat-card card">
          <div class="stat-content">
            <h3>{{ completedItems.length }}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div class="stat-card card">
          <div class="stat-content">
            <h3>{{ pendingItems.length }}</h3>
            <p>Remaining</p>
          </div>
        </div>
      </div>

      <div class="shopping-filters mb-6">
        <div class="filter-group">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search items..." 
            class="input search-input"
          />
          <select v-model="selectedCategory" class="input category-select">
            <option value="">All Categories</option>
            <option v-for="category in categories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
          <select v-model="statusFilter" class="input status-select">
            <option value="all">All Items</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div class="shopping-sections">
        <div v-if="groupedItems.pending.length > 0" class="shopping-section">
          <h2 class="section-title">
            <ShoppingCart />
            Shopping List ({{ groupedItems.pending.length }})
          </h2>
          <div class="items-grid">
            <div 
              v-for="item in groupedItems.pending" 
              :key="item.id"
              class="shopping-item card"
              :class="{ completed: item.completed }"
            >
              <div class="item-checkbox">
                <input 
                  type="checkbox" 
                  :checked="item.completed"
                  @change="toggleCompleted(item.id)"
                  class="checkbox"
                />
              </div>
              
              <div class="item-content">
                <h3 :class="{ 'completed-text': item.completed }">{{ item.name }}</h3>
                <div class="item-details">
                  <span class="quantity">{{ item.quantity }} {{ item.unit }}</span>
                  <span class="category-badge">{{ item.category }}</span>
                </div>
                <div class="item-date">
                  Added: {{ formatDate(item.addedDate) }}
                </div>
              </div>
              
              <div class="item-actions">
                <button class="btn-icon danger" @click="removeItem(item.id)">
                  <Trash2 />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="groupedItems.completed.length > 0" class="shopping-section">
          <h2 class="section-title">
            <CheckCircle />
            Completed Items ({{ groupedItems.completed.length }})
          </h2>
          <div class="items-grid">
            <div 
              v-for="item in groupedItems.completed" 
              :key="item.id"
              class="shopping-item card completed"
            >
              <div class="item-checkbox">
                <input 
                  type="checkbox" 
                  :checked="item.completed"
                  @change="toggleCompleted(item.id)"
                  class="checkbox"
                />
              </div>
              
              <div class="item-content">
                <h3 class="completed-text">{{ item.name }}</h3>
                <div class="item-details">
                  <span class="quantity">{{ item.quantity }} {{ item.unit }}</span>
                  <span class="category-badge">{{ item.category }}</span>
                </div>
                <div class="item-date">
                  Added: {{ formatDate(item.addedDate) }}
                </div>
              </div>
              
              <div class="item-actions">
                <button class="btn-icon danger" @click="removeItem(item.id)">
                  <Trash2 />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredItems.length === 0" class="empty-state">
        <ShoppingCart class="empty-icon" />
        <h3>No items found</h3>
        <p>{{ searchQuery || selectedCategory ? 'Try adjusting your filters' : 'Start by adding items to your shopping list' }}</p>
      </div>
    </div>

    <!-- Add Item Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click="closeModal">
      <div class="modal glass" @click.stop>
        <div class="modal-header">
          <h2>Add Shopping Item</h2>
          <button class="btn-icon" @click="closeModal">
            <X />
          </button>
        </div>
        
        <form @submit.prevent="saveItem" class="modal-form">
          <div class="form-group">
            <label>Item Name</label>
            <input 
              v-model="itemForm.name"
              type="text" 
              class="input" 
              required
              placeholder="e.g., Milk"
            />
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Quantity</label>
              <input 
                v-model.number="itemForm.quantity"
                type="number" 
                class="input" 
                required
                min="1"
                step="1"
              />
            </div>
            <div class="form-group">
              <label>Unit</label>
              <select v-model="itemForm.unit" class="input" required>
                <option value="">Select unit</option>
                <option value="pieces">Pieces</option>
                <option value="kg">Kilograms</option>
                <option value="lbs">Pounds</option>
                <option value="liter">Liters</option>
                <option value="cups">Cups</option>
                <option value="boxes">Boxes</option>
                <option value="cans">Cans</option>
                <option value="bottles">Bottles</option>
              </select>
            </div>
          </div>
          
          <div class="form-group">
            <label>Category</label>
            <select v-model="itemForm.category" class="input" required>
              <option value="">Select category</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Meat">Meat</option>
              <option value="Dairy">Dairy</option>
              <option value="Grains">Grains</option>
              <option value="Spices">Spices</option>
              <option value="Canned">Canned Goods</option>
              <option value="Frozen">Frozen</option>
              <option value="Ingredients">Ingredients</option>
            </select>
          </div>
          
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary">
              Add Item
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { Plus, Trash2, ShoppingCart, CheckCircle, X } from 'lucide-vue-next'
import { useShoppingListStore } from '../stores/shoppingList'

const shoppingListStore = useShoppingListStore()

const searchQuery = ref('')
const selectedCategory = ref('')
const statusFilter = ref('all')
const showAddModal = ref(false)

const itemForm = reactive({
  name: '',
  quantity: 1,
  unit: '',
  category: ''
})

const filteredItems = computed(() => {
  let items = shoppingListStore.items
  
  if (searchQuery.value) {
    items = items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  if (selectedCategory.value) {
    items = items.filter(item => item.category === selectedCategory.value)
  }
  
  if (statusFilter.value === 'pending') {
    items = items.filter(item => !item.completed)
  } else if (statusFilter.value === 'completed') {
    items = items.filter(item => item.completed)
  }
  
  return items
})

const groupedItems = computed(() => {
  const pending = filteredItems.value.filter(item => !item.completed)
  const completed = filteredItems.value.filter(item => item.completed)
  
  return { pending, completed }
})

const categories = computed(() => {
  const cats = new Set(shoppingListStore.items.map(item => item.category))
  return Array.from(cats)
})

const totalItems = computed(() => shoppingListStore.items.length)
const completedItems = computed(() => shoppingListStore.items.filter(item => item.completed))
const pendingItems = computed(() => shoppingListStore.items.filter(item => !item.completed))

function toggleCompleted(id: string) {
  shoppingListStore.toggleCompleted(id)
}

function removeItem(id: string) {
  if (confirm('Are you sure you want to remove this item?')) {
    shoppingListStore.removeItem(id)
  }
}

function clearCompleted() {
  if (confirm('Are you sure you want to clear all completed items?')) {
    shoppingListStore.clearCompleted()
  }
}

function saveItem() {
  shoppingListStore.addItem({
    name: itemForm.name,
    quantity: itemForm.quantity,
    unit: itemForm.unit,
    category: itemForm.category
  })
  closeModal()
}

function closeModal() {
  showAddModal.value = false
  Object.assign(itemForm, {
    name: '',
    quantity: 1,
    unit: '',
    category: ''
  })
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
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

.shopping-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.stat-card {
  text-align: center;
  padding: 24px;
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--info);
}

.stat-content p {
  color: var(--text-muted);
  margin: 0;
}

.shopping-filters {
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
.category-select,
.status-select {
  flex: 1;
}

.shopping-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  color: var(--text-light);
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 16px;
}

.shopping-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  transition: all 0.3s ease;
}

.shopping-item.completed {
  opacity: 0.7;
  background: var(--glass-bg-dark);
}

.item-checkbox {
  flex-shrink: 0;
}

.checkbox {
  width: 20px;
  height: 20px;
  accent-color: var(--success);
  cursor: pointer;
}

.item-content {
  flex: 1;
}

.item-content h3 {
  margin: 0 0 8px 0;
  font-size: 1.125rem;
}

.completed-text {
  text-decoration: line-through;
  color: var(--text-muted);
}

.item-details {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.quantity {
  font-weight: 600;
  color: var(--info);
}

.category-badge {
  padding: 4px 8px;
  background: var(--accent-bg);
  border-radius: 8px;
  font-size: 0.75rem;
  color: white;
}

.item-date {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.item-actions {
  flex-shrink: 0;
}

.btn-icon {
  padding: 8px;
  border: none;
  background: var(--glass-bg);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--text-light);
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-icon:hover {
  background: var(--glass-bg-light);
  transform: scale(1.1);
}

.btn-icon.danger:hover {
  background: rgba(245, 101, 101, 0.8);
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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  width: 100%;
  max-width: 500px;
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

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group label {
  font-weight: 500;
  color: var(--text-light);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .header-actions {
    flex-direction: column;
    width: 100%;
  }
  
  .filter-group {
    flex-direction: column;
  }
  
  .items-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>
