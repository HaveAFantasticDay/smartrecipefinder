<template>
  <nav class="navigation glass">
    <div class="nav-header">
      <div class="logo">
        <ChefHat class="logo-icon" />
        <span class="logo-text">Recipe Finder</span>
      </div>
    </div>
    
    <ul class="nav-menu">
      <li>
        <router-link to="/" class="nav-link" :class="{ active: $route.path === '/' }">
          <Home class="nav-icon" />
          <span>Dashboard</span>
        </router-link>
      </li>
      <li>
        <router-link to="/pantry" class="nav-link" :class="{ active: $route.path === '/pantry' }">
          <Package class="nav-icon" />
          <span>Pantry</span>
        </router-link>
      </li>
      <li>
        <router-link to="/recipes" class="nav-link" :class="{ active: $route.path === '/recipes' }">
          <BookOpen class="nav-icon" />
          <span>Recipes</span>
        </router-link>
      </li>
      <li>
        <router-link to="/meal-planner" class="nav-link" :class="{ active: $route.path === '/meal-planner' }">
          <Calendar class="nav-icon" />
          <span>Meal Planner</span>
        </router-link>
      </li>
      <li>
        <router-link to="/shopping-list" class="nav-link" :class="{ active: $route.path === '/shopping-list' }">
          <ShoppingCart class="nav-icon" />
          <span>Shopping List</span>
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { Home, Package, BookOpen, Calendar, ShoppingCart, ChefHat } from 'lucide-vue-next'
</script>

<style scoped>
.navigation {
  position: fixed;
  left: 0;
  top: 0;
  width: 280px;
  height: 100vh;
  padding: 32px 24px;
  z-index: 100;
}

.nav-header {
  margin-bottom: 48px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 32px;
  height: 32px;
  color: #4facfe;
}

.logo-text {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-light);
}

.nav-menu {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-radius: 12px;
  color: var(--text-muted);
  text-decoration: none;
  transition: all 0.3s ease;
  font-weight: 500;
}

.nav-link:hover {
  background: var(--glass-bg-light);
  color: var(--text-light);
  transform: translateX(4px);
}

.nav-link.active {
  background: var(--accent-bg);
  color: white;
}

.nav-icon {
  width: 20px;
  height: 20px;
}

@media (max-width: 768px) {
  .navigation {
    width: 100%;
    height: 70px;
    padding: 16px 20px;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
  
  .nav-header {
    margin-bottom: 0;
  }
  
  .nav-menu {
    flex-direction: row;
    gap: 4px;
  }
  
  .nav-link {
    padding: 8px 12px;
    flex-direction: column;
    gap: 4px;
    font-size: 0.75rem;
  }
  
  .nav-link span {
    display: none;
  }
  
  .nav-icon {
    width: 18px;
    height: 18px;
  }
}
</style>
