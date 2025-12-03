import { defineStore } from "pinia";
import { ref } from "vue";
import { auth, db } from "@/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null);       // Firebase user object
  const role = ref(null);       // 'user' or 'admin'
  const loading = ref(true);    // while checking auth state

  // Fetch user role from Firestore
  async function fetchRole(uid) {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        role.value = docSnap.data().role || "user";
      } else {
        role.value = "user";
      }
    } catch (err) {
      console.error("Error fetching role:", err);
      role.value = "user";
    }
  }

  // Listen for auth state changes
  onAuthStateChanged(auth, async (currentUser) => {
    user.value = currentUser;
    if (currentUser) {
      await fetchRole(currentUser.uid);
    } else {
      role.value = null;
    }
    loading.value = false;
  });

  // Logout function
  async function logout() {
    await signOut(auth);
    user.value = null;
    role.value = null;
  }

  return { user, role, loading, logout };
});
