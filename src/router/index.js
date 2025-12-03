import { createRouter, createWebHistory } from "vue-router";
import { auth } from "@/firebase"; // Firebase auth
import { useAuthStore } from "@/stores/auth";

// Main pages
import Home from "@/pages/home.vue";
import Scanner from "@/pages/Scanner.vue";
import Community from "@/pages/Community.vue";

// Account layout
import ProfileLayout from "@/pages/account/ProfileLayout.vue";

const routes = [
  // 🌐 Public pages
  { path: "/", component: Home },
  { path: "/scanner", component: Scanner },
  { path: "/community", component: Community },

  // 🔑 Login/Register pages (no sidebar)
  { path: "/login", name: "Login", component: () => import("@/pages/account/Login.vue") },
  { path: "/register", name: "Register", component: () => import("@/pages/account/Register.vue") },

  // 👤 Protected account pages (requires login)
  {
    path: "/account",
    component: ProfileLayout,
    meta: { requiresAuth: true },
    children: [
      { path: "", redirect: "/account/profile-overview" },
      { path: "profile-overview", component: () => import("@/pages/account/ProfileOverview.vue") },
      { path: "edit-profile", component: () => import("@/pages/account/EditProfile.vue") },
      { path: "change-password", component: () => import("@/pages/account/ChangePassword.vue") },
      { path: "my-activity", component: () => import("@/pages/account/MyActivity.vue") },

      // 🛠️ Admin-only pages
      { path: "manage-users", component: () => import("@/pages/account/ManageUsers.vue"), meta: { requiresAdmin: true } },
      { path: "system-analytics", component: () => import("@/pages/account/SystemAnalytics.vue"), meta: { requiresAdmin: true } },
      { path: "post-moderation", component: () => import("@/pages/account/PostModeration.vue"), meta: { requiresAdmin: true } },
    ],
  },

  // 404 fallback
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 🔐 Global Route Guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // Wait for auth store to finish loading
  if (authStore.loading) {
    await new Promise((resolve) => {
      const stop = authStore.$subscribe(() => {
        if (!authStore.loading) {
          stop();
          resolve();
        }
      });
    });
  }

  const currentUser = auth.currentUser;
  const requiresAuth = to.meta.requiresAuth;
  const requiresAdmin = to.meta.requiresAdmin;

  // 1️⃣ Not logged in → redirect to login
  if (requiresAuth && !currentUser) {
    return next("/login");
  }

  // 2️⃣ Logged-in users shouldn't access login/register
  if ((to.path === "/login" || to.path === "/register") && currentUser) {
    return next("/account/profile-overview");
  }

  // 3️⃣ Non-admins trying to access admin pages → redirect
  if (requiresAdmin && authStore.role !== "admin") {
    return next("/account/profile-overview");
  }

  // 4️⃣ Otherwise, allow access
  next();
});

export default router;
