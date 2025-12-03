<template>
  <div class="page-container">
    <h2>🔑 Change Password</h2>
    <p>Use this page to securely update your password.</p>

    <form @submit.prevent="changePassword" class="form">
      <div class="form-group">
        <label for="oldPassword">Old Password</label>
        <div class="input-wrap">
          <input
            id="oldPassword"
            :type="showOld ? 'text' : 'password'"
            v-model="oldPassword"
            placeholder="Enter old password"
            required
            autocomplete="current-password"
          />
          <button
            type="button"
            class="toggle-btn"
            :aria-pressed="showOld.toString()"
            @click="showOld = !showOld"
            :title="showOld ? 'Hide password' : 'Show password'"
          >
            {{ showOld ? 'Hide' : 'Show' }}
          </button>
        </div>
      </div>

      <div class="form-group">
        <label for="newPassword">New Password</label>
        <div class="input-wrap">
          <input
            id="newPassword"
            :type="showNew ? 'text' : 'password'"
            v-model="newPassword"
            placeholder="Enter new password"
            required
            autocomplete="new-password"
          />
          <button
            type="button"
            class="toggle-btn"
            :aria-pressed="showNew.toString()"
            @click="showNew = !showNew"
            :title="showNew ? 'Hide password' : 'Show password'"
          >
            {{ showNew ? 'Hide' : 'Show' }}
          </button>
        </div>
      </div>

      <div class="form-group">
        <label for="confirmPassword">Confirm New Password</label>
        <div class="input-wrap">
          <input
            id="confirmPassword"
            :type="showConfirm ? 'text' : 'password'"
            v-model="confirmPassword"
            placeholder="Confirm new password"
            required
            autocomplete="new-password"
          />
          <button
            type="button"
            class="toggle-btn"
            :aria-pressed="showConfirm.toString()"
            @click="showConfirm = !showConfirm"
            :title="showConfirm ? 'Hide password' : 'Show password'"
          >
            {{ showConfirm ? 'Hide' : 'Show' }}
          </button>
        </div>
      </div>

      <button type="submit" class="save-btn">Update Password</button>

      <p v-if="message" :class="{'success': success, 'error': !success}">{{ message }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { auth } from "@/firebase";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";

const oldPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const message = ref("");
const success = ref(false);

// show/hide toggles
const showOld = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

async function changePassword() {
  const user = auth.currentUser;

  if (!user) return;

  // Clear previous message
  message.value = "";
  success.value = false;

  if (newPassword.value !== confirmPassword.value) {
    message.value = "New password and confirmation do not match!";
    success.value = false;
    return;
  }

  try {
    // Reauthenticate with old password
    const credential = EmailAuthProvider.credential(user.email, oldPassword.value);
    await reauthenticateWithCredential(user, credential);

    // Update password
    await updatePassword(user, newPassword.value);

    message.value = "Password updated successfully!";
    success.value = true;

    // Clear fields and hide text
    oldPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
    showOld.value = false;
    showNew.value = false;
    showConfirm.value = false;
  } catch (err) {
    console.error(err);
    // Friendly error message
    message.value = "Failed to update password: " + (err.message || err);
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
  max-width: 600px;
}

.form {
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

.input-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-wrap input {
  flex: 1;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.95rem;
}

.input-wrap input:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.08);
}

/* toggle button (small, neutral) */
.toggle-btn {
  background: transparent;
  border: 1px solid #d1d5db;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
}

.toggle-btn:hover {
  background: #f3f4f6;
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
