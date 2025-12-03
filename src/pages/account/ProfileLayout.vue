<template>
  <div class="account-layout" v-if="!loading">
    <!-- If logged in -->
    <div v-if="user" class="account-wrapper">
      <aside :class="['sidebar', { 'sidebar-collapsed': collapsed }]">
        <button class="collapse-btn" @click="collapsed = !collapsed">
          {{ collapsed ? '☰ Menu' : '✕ Close' }}
        </button>

        <div class="sidebar-content" v-show="!collapsed">
          <!-- Logout Button -->
          <button class="logout-btn" @click="logout">Logout</button>

          <h3>Account Menu</h3>

          <router-link to="/account/profile-overview" class="menu-item">Profile Overview</router-link>
          <router-link to="/account/edit-profile" class="menu-item">Edit Profile</router-link>
          <router-link to="/account/change-password" class="menu-item">Change Password</router-link>
          <router-link to="/account/my-activity" class="menu-item">My Activity</router-link>

          <!-- Admin-only links -->
          <div v-if="role === 'admin'" class="admin-section">
            <h4>Admin Tools</h4>
            <router-link to="/account/manage-users" class="menu-item">Manage Users</router-link>
            <router-link to="/account/system-analytics" class="menu-item">System Analytics</router-link>
            <router-link to="/account/post-moderation" class="menu-item">Post Moderation</router-link>
          </div>
        </div>
      </aside>

      <main class="content">
        <router-view />
      </main>
    </div>

    <!-- If not logged in -->
    <div v-else>
      <router-view />
    </div>
  </div>

  <div v-else class="loading">
    Checking authentication...
  </div>
</template>

<script setup>
import { useAuthStore } from "@/stores/auth";
import { auth } from "@/firebase";
import { signOut } from "firebase/auth";
import { ref } from "vue";

const authStore = useAuthStore();
const { user, role, loading } = authStore;

const collapsed = ref(false);

function logout() {
  signOut(auth)
    .then(() => {
      authStore.user = null;
      authStore.role = null;
    })
    .catch((err) => console.error("Logout error:", err));
}
</script>


<style scoped>
.account-layout {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

.account-wrapper {
  display: flex;
  width: 100%;
  max-width: 1400px;
  gap: 20px;
  overflow: hidden; /* prevents horizontal scroll from children */
}

/* Sidebar */
.sidebar {
  width: 240px;
  background: #fff;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  flex-shrink: 0;
  box-sizing: border-box;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  word-wrap: break-word; /* prevent long unbroken content */
}

/* Collapsed sidebar */
.sidebar-collapsed {
  max-height: 60px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center; /* center collapse button */
}

/* Collapse button */
.collapse-btn {
  display: none;
  width: auto;
  padding: 8px 12px;
  background: #16a34a;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

/* Logout button */
.logout-btn {
  width: 100%;
  background-color: #dc2626;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.logout-btn:hover {
  background-color: #b91c1c;
}

.sidebar h3 {
  font-size: 1.05rem;
  font-weight: 600;
  color: #14532d;
  margin-bottom: 12px;
  padding-left: 4px;
}

.sidebar h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: #166534;
  margin: 16px 0 10px 4px;
}

.menu-item {
  display: block;
  color: #166534;
  text-decoration: none;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  transition: all 0.2s;
}

.menu-item:hover,
.menu-item.router-link-exact-active {
  background: #16a34a;
  color: #fff;
}

/* Main content */
.content {
  flex: 1;
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  min-height: 80vh;
  overflow-x: auto;
  word-wrap: break-word; /* prevent long words from causing horizontal scroll */
}

/* Responsive */
@media (max-width: 1024px) {
  .account-wrapper {
    flex-direction: column;
    gap: 12px;
    overflow: visible; /* allow content to flow normally */
  }
  .sidebar {
    width: 100%;
    order: -1;
  }
  .collapse-btn {
    display: block;
  }
  .content {
    width: 100%;
    overflow-x: auto;
  }
}

</style>
