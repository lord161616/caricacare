<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2>Create Account</h2>
      <p class="subtitle">Join the Carica Care community</p>

      <form class="auth-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label>Username</label>
          <input type="text" v-model="username" placeholder="Enter your username" required />
        </div>

        <div class="form-group">
          <label>Email</label>
          <input type="email" v-model="email" placeholder="Enter your email" required />
        </div>

        <div class="form-group">
          <label>Password</label>
          <input type="password" v-model="password" placeholder="Create a password" required />
        </div>

        <button type="submit" class="auth-btn">Register</button>

        <p class="switch-link">
          Already have an account?
          <router-link to="/login">Login</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, db } from "@/firebase";

const username = ref("");
const email = ref("");
const password = ref("");
const router = useRouter();

async function handleRegister() {
  try {
    // Create Firebase Auth user
    const userCred = await createUserWithEmailAndPassword(auth, email.value, password.value);

    // Save user info in Firestore
    await setDoc(doc(db, "users", userCred.user.uid), {
      uid: userCred.user.uid,
      username: username.value,
      email: email.value,
      role: "user",            // default role
      createdAt: new Date().toISOString(),
    });

    // Redirect after successful registration
    router.push("/account/profile-overview");
  } catch (err) {
    alert(err.message);
  }
}
</script>

<style scoped>
/* Keep your existing styling */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 90vh;
  background: #f5f7fa;
  padding: 20px;
}

.auth-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  max-width: 400px;
  width: 100%;
  text-align: center;
}

h2 {
  color: #14532d;
  margin-bottom: 10px;
}

.subtitle {
  color: #6b7280;
  font-size: 0.95rem;
  margin-bottom: 30px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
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
  border-radius: 8px;
  font-size: 0.95rem;
}

.form-group input:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.15);
}

.auth-btn {
  background: #16a34a;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.auth-btn:hover {
  background: #15803d;
}

.switch-link {
  margin-top: 16px;
  color: #374151;
  font-size: 0.9rem;
}

.switch-link a {
  color: #16a34a;
  font-weight: 600;
  text-decoration: none;
}

.switch-link a:hover {
  text-decoration: underline;
}
</style>
