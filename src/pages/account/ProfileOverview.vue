<template>
  <div class="profile-overview">
    <h2>Profile Overview</h2>
    <p class="welcome-msg">Welcome, <strong>{{ userData.username || 'User' }}</strong>!</p>

    <div class="profile-info">
      <p><strong>Email:</strong> {{ userData.email }}</p>
      <p><strong>Role:</strong> {{ userData.role }}</p>
    </div>

    <div class="quick-links">
      <router-link to="/account/edit-profile" class="btn">Edit Profile</router-link>
      <router-link to="/account/change-password" class="btn">Change Password</router-link>
      <router-link to="/account/my-activity" class="btn">My Activity</router-link>
    </div>

    <div v-if="userData.role === 'admin'" class="admin-badge">
      <p>⚡ You are an Admin!</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";

const { user, role } = useAuthStore();

const userData = computed(() => ({
  email: user?.email,
  username: user?.displayName || user?.email.split("@")[0],
  role: role,
}));
</script>

<style scoped>
.profile-overview {
  padding: 24px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  max-width: 800px;
  margin: 0 auto;
}

.profile-overview h2 {
  font-size: 1.8rem;
  color: #14532d;
  margin-bottom: 8px;
}

.welcome-msg {
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 20px;
}

.profile-info {
  background: #f0fdf4;
  border-radius: 10px;
  padding: 16px 20px;
  margin-bottom: 24px;
}

.profile-info p {
  margin: 8px 0;
  font-size: 1rem;
  color: #111;
}

.quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.btn {
  flex: 1 1 200px;
  text-align: center;
  padding: 10px 16px;
  background: #16a34a;
  color: white;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: background 0.3s;
}

.btn:hover {
  background: #15803d;
}

.admin-badge {
  padding: 14px 16px;
  background: #fef3c7;
  border-radius: 10px;
  color: #b45309;
  font-weight: 600;
  text-align: center;
  font-size: 1rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .profile-overview {
    padding: 16px;
  }

  .profile-info {
    padding: 14px 16px;
  }

  .quick-links {
    flex-direction: column;
  }

  .btn {
    flex: 1 1 100%;
  }

  .welcome-msg {
    font-size: 1rem;
  }

  .profile-info p {
    font-size: 0.95rem;
  }

  .admin-badge {
    font-size: 0.95rem;
    padding: 12px 14px;
  }
}
</style>
