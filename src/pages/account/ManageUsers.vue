<template>
  <div class="page-container">
    <h2>👥 Manage Users</h2>
    <p>Admins can view, edit, or remove user accounts here.</p>

    <div class="table-wrapper">
      <table class="users-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>
            <td>
              <select v-model="user.role" @change="updateRole(user)">
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </td>
            <td>
              <button class="delete-btn" @click="deleteUser(user)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { db } from "@/firebase";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";

const users = ref([]);

async function fetchUsers() {
  const querySnapshot = await getDocs(collection(db, "users"));
  users.value = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
}

async function updateRole(user) {
  try {
    await updateDoc(doc(db, "users", user.id), { role: user.role });
    alert(`Role for ${user.username} updated to ${user.role}`);
  } catch (err) {
    console.error(err);
    alert("Failed to update role");
  }
}

async function deleteUser(user) {
  const confirmed = confirm(`Are you sure you want to delete ${user.username}?`);
  if (!confirmed) return;

  try {
    await fetch(`http://localhost:5000/delete-user/${user.id}`, {
      method: "DELETE"
    });
    alert(`${user.username} deleted successfully!`);
    fetchUsers();
  } catch (err) {
    console.error(err);
    alert("Failed to delete user");
  }
}

onMounted(fetchUsers);
</script>

<style scoped>
.page-container {
  background: #fff;
  padding: 24px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  max-width: 1000px;
  margin: 0 auto;
}

h2 {
  font-size: 1.8rem;
  color: #14532d;
}

p {
  margin-top: 4px;
  color: #333;
}

/* Table wrapper for horizontal scroll */
.table-wrapper {
  overflow-x: auto;
  margin-top: 20px;
}

/* Table styles */
.users-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px; /* ensure table scrolls nicely on small screens */
}

.users-table th,
.users-table td {
  padding: 12px;
  border: 1px solid #e5e7eb;
  text-align: left;
  font-size: 0.95rem;
}

.users-table th {
  background: #f3f4f6;
  font-weight: 600;
  color: #14532d;
}

.users-table select {
  padding: 6px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
}

.delete-btn {
  background-color: #dc2626;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.delete-btn:hover {
  background-color: #b91c1c;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .page-container {
    padding: 16px;
  }

  h2 {
    font-size: 1.5rem;
  }

  p {
    font-size: 0.95rem;
  }

  .users-table th,
  .users-table td {
    padding: 10px 8px;
    font-size: 0.9rem;
  }

  .users-table {
    min-width: 100%; /* allow table to shrink inside scroll */
  }
}
</style>
