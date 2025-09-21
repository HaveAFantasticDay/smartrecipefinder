<template>
  <div class="pantry fade-in">
    <div class="container">
      <header class="page-header mb-6">
        <h1>My Pantry</h1>
        <button class="btn btn-primary" @click="showAddModal = true">
          <Plus />
          Add Item
        </button>
      </header>

      <div class="pantry-filters mb-6">
        <div class="filter-group">
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search items..." 
            class="input search-input"
          />
          <select v-model="selectedCategory" class="input category-select">
            <option value="">All Categories</option>
            <option v-for="category in pantryStore.categories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </div>
      </div>

      <div class="pantry-grid">
        <div 
          v-for="item in filteredItems" 
          :key="item.id"
          class="pantry-item card"
          :class="{ 'expiring': isExpiringSoon(item.expiryDate) }"
        >
          <div class="item-header">
            <h3>{{ item.name }}</h3>
            <div class="item-actions">
              <button class="btn-icon" @click="editItem(item)">
                <Edit2 />
              </button>
              <button class="btn-icon danger" @click="removeItem(item.id)">
                <Trash2 />
              </button>
            </div>
          </div>
          
          <div class="item-details">
            <div class="quantity">
              <span class="quantity-value">{{ item.quantity }}</span>
              <span class="quantity-unit">{{ item.unit }}</span>
            </div>
            <div class="category-badge">{{ item.category }}</div>
          </div>
          
          <div v-if="item.expiryDate" class="expiry-info">
            <Calendar class="expiry-icon" />
            <span :class="{ 'expiring-text': isExpiringSoon(item.expiryDate) }">
              Expires: {{ formatDate(item.expiryDate) }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="filteredItems.length === 0" class="empty-state">
        <Package class="empty-icon" />
        <h3>No items found</h3>
        <p>{{ searchQuery || selectedCategory ? 'Try adjusting your filters' : 'Start by adding some items to your pantry' }}</p>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal || editingItem" class="modal-overlay" @click="closeModal">
      <div class="modal glass" @click.stop>
        <div class="modal-header">
          <h2>{{ editingItem ? 'Edit Item' : 'Add New Item' }}</h2>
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
              placeholder="e.g., Chicken Breast"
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
                min="0"
                step="0.1"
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
                <option value="tbsp">Tablespoons</option>
                <option value="tsp">Teaspoons</option>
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
            </select>
          </div>
          
          <div class="form-group">
            <label>Expiry Date (Optional)</label>
            <input 
              v-model="itemForm.expiryDate"
              type="date" 
              class="input"
            />
          </div>
          
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary">
              {{ editingItem ? 'Update' : 'Add' }} Item
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { Plus, Edit2, Trash2, Calendar, Package, X } from 'lucide-vue-next'
import { usePantryStore, type PantryItem } from '../stores/pantry'

const pantryStore = usePantryStore()

const searchQuery = ref('')
const selectedCategory = ref('')
const showAddModal = ref(false)
const editingItem = ref<PantryItem | null>(null)

const itemForm = reactive({
  name: '',
  quantity: 1,
  unit: '',
  category: '',
  expiryDate: ''
})

const filteredItems = computed(() => {
  let items = pantryStore.items
  
  if (searchQuery.value) {
    items = items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  if (selectedCategory.value) {
    items = items.filter(item => item.category === selectedCategory.value)
  }
  
  return items
})

function isExpiringSoon(expiryDate?: string) {
  if (!expiryDate) return false
  const today = new Date()
  const expiry = new Date(expiryDate)
  const threeDaysFromNow = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000)
  return expiry <= threeDaysFromNow
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString()
}

function editItem(item: PantryItem) {
  editingItem.value = item
  Object.assign(itemForm, {
    name: item.name,
    quantity: item.quantity,
    unit: item.unit,
    category: item.category,
    expiryDate: item.expiryDate || ''
  })
}

function removeItem(id: string) {
  if (confirm('Are you sure you want to remove this item?')) {
    pantryStore.removeItem(id)
  }
}

function saveItem() {
  if (editingItem.value) {
    pantryStore.updateItem(editingItem.value.id, {
      name: itemForm.name,
      quantity: itemForm.quantity,
      unit: itemForm.unit,
      category: itemForm.category,
      expiryDate: itemForm.expiryDate || undefined
    })
  } else {
    pantryStore.addItem({
      name: itemForm.name,
      quantity: itemForm.quantity,
      unit: itemForm.unit,
      category: itemForm.category,
      expiryDate: itemForm.expiryDate || undefined
    })
  }
  closeModal()
}

function closeModal() {
  showAddModal.value = false
  editingItem.value = null
  Object.assign(itemForm, {
    name: '',
    quantity: 1,
    unit: '',
    category: '',
    expiryDate: ''
  })
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pantry-filters {
  display: flex;
  justify-content: center;
}

.filter-group {
  display: flex;
  gap: 16px;
  max-width: 600px;
  width: 100%;
}

.search-input,
.category-select {
  flex: 1;
}

.pantry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.pantry-item {
  position: relative;
  transition: all 0.3s ease;
}

.pantry-item.expiring {
  border-color: var(--warning);
  box-shadow: 0 0 20px rgba(237, 137, 54, 0.3);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.item-header h3 {
  margin: 0;
  font-size: 1.25rem;
}

.item-actions {
  display: flex;
  gap: 8px;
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

.item-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.quantity {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.quantity-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--info);
}

.quantity-unit {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.category-badge {
  padding: 4px 12px;
  background: var(--accent-bg);
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}

.expiry-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.expiry-icon {
  width: 16px;
  height: 16px;
}

.expiring-text {
  color: var(--warning);
  font-weight: 600;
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
  
  .filter-group {
    flex-direction: column;
  }
  
  .pantry-grid {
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
