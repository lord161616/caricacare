<template>
  <div class="page-container">
    <h2>✏️ Edit Profile</h2>
    <p>Here you can update your username and email.</p>

    <form @submit.prevent="saveProfile">
      <div class="form-group">
        <label>Username</label>
        <input v-model="username" type="text" placeholder="Enter your username" />
      </div>

      <div class="form-group">
        <label>Email</label>
        <input v-model="email" type="email" placeholder="Enter your email" />
      </div>

      <button type="submit" class="save-btn">Save Changes</button>

      <p v-if="message" :class="{'success': success, 'error': !success}">{{ message }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useAuthStore } from "@/stores/auth";
import { auth, db } from "@/firebase";
import { updateProfile, updateEmail } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";

const authStore = useAuthStore();
const { user } = authStore;

const username = ref(user?.displayName || "");
const email = ref(user?.email || "");
const message = ref("");
const success = ref(false);

async function saveProfile() {
  if (!user) return;
  try {
    // Update Firebase Auth
    await updateProfile(user, { displayName: username.value });
    if (email.value !== user.email) {
      await updateEmail(user, email.value);
    }

    // Update Firestore
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, { username: username.value });

    message.value = "Profile updated successfully!";
    success.value = true;
  } catch (err) {
    console.error(err);
    message.value = "Failed to update profile: " + err.message;
    success.value = false;
  }
}
</script>

<style scoped>
.page-container {
  background: #fff;
  padding: 24px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  max-width: 500px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.form-group label {
  font-weight: 600;
  color: #14532d;
  margin-bottom: 6px;
  display: block;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.95rem;
}

.form-group input:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.15);
}

.save-btn {
  padding: 12px;
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.save-btn:hover {
  background: #15803d;
}

p.success {
  color: #16a34a;
  font-weight: 600;
}

p.error {
  color: #dc2626;
  font-weight: 600;
}
</style>
