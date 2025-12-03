<template>
  <div class="app-container">
    <!-- Top Navigation Bar -->
    <header class="navbar">
      <div class="nav-left">
        <div class="logo-container">
          <img src="@/assets/images/logo.png" alt="Carica Care Logo" class="logo" />
        </div>
        <h1 class="brand-name">Carica Care</h1>
      </div>

      <!-- Burger button for mobile -->
      <button class="burger-btn" @click="menuOpen = !menuOpen">
        <span :class="{ open: menuOpen }"></span>
        <span :class="{ open: menuOpen }"></span>
        <span :class="{ open: menuOpen }"></span>
      </button>

      <nav :class="['nav-links', { open: menuOpen }]">
        <router-link to="/" class="nav-link" @click="menuOpen=false">Home</router-link>
        <router-link to="/scanner" class="nav-button" @click="menuOpen=false">Detect Disease</router-link>
        <router-link to="/community" class="nav-link" @click="menuOpen=false">Community</router-link>
        <router-link to="/account/profile-overview" class="nav-link" @click="menuOpen=false">Profile</router-link>
      </nav>
    </header>

    <!-- Routed Page Content -->
    <main class="page-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
const menuOpen = ref(false);
</script>

<style scoped>
/* ---------------- Global Reset ---------------- */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.app-container,
.page-content {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  margin: 0 auto;
  padding: 0 24px 40px;
}

/* ---------------- Navbar ---------------- */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  padding: 14px 28px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  margin-top: 20px;
  flex-wrap: wrap;
  position: relative;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-container {
  background-color: #16a34a;
  border-radius: 10px;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo {
  width: 36px;
  height: 36px;
}

.brand-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #166534;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}

.nav-link,
.nav-button {
  display: inline-block;
  padding: 8px 16px;
  border: 2px solid #16a34a;
  border-radius: 8px;
  color: #166534;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.nav-link:hover,
.nav-button:hover {
  background-color: #16a34a;
  color: white;
}

.router-link-exact-active.nav-link,
.router-link-exact-active.nav-button {
  background-color: #14532d;
  color: white;
  border-color: #14532d;
}

/* ---------------- Burger Button ---------------- */
.burger-btn {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 24px;
  height: 18px;
  border: none;
  background: transparent;
  cursor: pointer;
  z-index: 1001;
}

.burger-btn span {
  display: block;
  width: 100%;
  height: 3px;
  background: #166534;
  border-radius: 2px;
  transition: 0.3s;
}

.burger-btn span.open:nth-child(1) {
  transform: rotate(45deg) translateY(7px);
}

.burger-btn span.open:nth-child(2) {
  opacity: 0;
}

.burger-btn span.open:nth-child(3) {
  transform: rotate(-45deg) translateY(-7px);
}

/* ---------------- Mobile Menu ---------------- */
.nav-links.open {
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 100%;
  right: 0;
  background: #fff;
  width: 200px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  border-radius: 8px;
  padding: 12px;
  gap: 12px;
}

/* ---------------- Responsive ---------------- */
@media (max-width: 768px) {
  .nav-links {
    display: none;
    flex-direction: column;
    width: 100%;
  }

  .burger-btn {
    display: flex;
  }

  .navbar {
    justify-content: space-between;
    align-items: center;
    padding: 12px 18px;
  }

  .nav-link,
  .nav-button {
    width: 100%;
    text-align: center;
  }
}
</style>
