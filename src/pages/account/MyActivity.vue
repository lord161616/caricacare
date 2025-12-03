<template>
  <div class="page-container">
    <h2>🕓 My Activity</h2>
    <p>Track your posts and interactions here.</p>

    <div v-if="!authStore.user" class="login-warning">
      Please log in to see your activity.
    </div>

    <div v-else>
      <div v-if="userPosts.length === 0" class="no-posts">
        You haven't created any posts yet.
      </div>

      <div v-else class="posts-list">
        <article v-for="post in userPosts" :key="post.id" class="post-card">
          <div class="post-header">
            <div class="user-avatar">{{ (post.authorName || 'A').charAt(0).toUpperCase() }}</div>
            <div class="post-info">
              <h4>{{ post.authorName || 'Anonymous' }}</h4>
              <div class="meta">
                <span class="tag">{{ post.category }}</span> •
                <span>{{ formatDate(post.createdAt) }}</span>
              </div>
            </div>
          </div>

          <h3 class="post-title">{{ post.title }}</h3>
          <p class="post-content">{{ post.content }}</p>

          <div class="tags">
            <span v-for="t in post.tags || []" :key="t">#{{ t }}</span>
          </div>

          <div class="post-actions">
            <button @click="openEditPost(post)">Edit</button>
            <button @click="deletePost(post)">Delete</button>
          </div>
        </article>
      </div>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3>Edit Post</h3>

        <label>Title</label>
        <input v-model="editingPostData.title" type="text" placeholder="Title" />

        <label>Content</label>
        <textarea v-model="editingPostData.content" placeholder="Write something..." rows="6"></textarea>

        <label>Category</label>
        <select v-model="editingPostData.category">
          <option disabled value="">Select category</option>
          <option v-for="cat in categories.slice(1)" :key="cat">{{ cat }}</option>
        </select>

        <label>Tags (comma separated)</label>
        <input v-model="editingPostData.tags" placeholder="e.g. PRSV, yellow-spots" />

        <div class="modal-actions">
          <button @click="submitEdit" :disabled="posting">{{ posting ? "Updating..." : "Update" }}</button>
          <button class="cancel" @click="closeModal">Cancel</button>
        </div>

        <p v-if="postMessage" :class="{ success: postSuccess, error: !postSuccess }">{{ postMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { collection, getDocs, query, orderBy, doc, deleteDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/firebase";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

// State
const posts = ref([]);
const userPosts = ref([]);
const categories = ref(["All Topics", "Disease Diagnosis", "Treatment Methods", "Farming Techniques"]);
const showEditModal = ref(false);
const editingPost = ref(null);
const editingPostData = ref({ title: "", content: "", category: "", tags: "" });
const posting = ref(false);
const postMessage = ref("");
const postSuccess = ref(false);

// Fetch posts
async function fetchPosts() {
  posts.value = [];
  try {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    posts.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    // filter user posts
    if (authStore.user) {
      userPosts.value = posts.value.filter(p => p.userId === authStore.user.uid);
    }
  } catch (err) {
    console.error("Failed to load posts:", err);
  }
}

// Edit modal handlers
function openEditPost(post) {
  editingPost.value = post;
  editingPostData.value = { ...post, tags: (post.tags || []).join(", ") };
  showEditModal.value = true;
}

function closeModal() {
  showEditModal.value = false;
  editingPost.value = null;
  editingPostData.value = { title: "", content: "", category: "", tags: "" };
  postMessage.value = "";
  postSuccess.value = false;
}

// Submit edit
async function submitEdit() {
  if (!editingPost.value) return;
  posting.value = true;

  const tagsArray = editingPostData.value.tags
    ? editingPostData.value.tags.split(",").map(t => t.trim()).filter(Boolean)
    : [];

  try {
    const docRef = doc(db, "posts", editingPost.value.id);
    await updateDoc(docRef, {
      title: editingPostData.value.title,
      content: editingPostData.value.content,
      category: editingPostData.value.category,
      tags: tagsArray,
      updatedAt: serverTimestamp()
    });

    postMessage.value = "Post updated!";
    postSuccess.value = true;
    showEditModal.value = false;
    await fetchPosts();
  } catch (err) {
    console.error("Failed to update post:", err);
    postMessage.value = err.message || "Failed to update post.";
    postSuccess.value = false;
  } finally {
    posting.value = false;
  }
}

// Delete post
async function deletePost(post) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  try {
    await deleteDoc(doc(db, "posts", post.id));
    userPosts.value = userPosts.value.filter(p => p.id !== post.id);
  } catch (err) {
    console.error("Failed to delete post:", err);
    alert("Failed to delete post.");
  }
}

// Format date
function formatDate(ts) {
  if (!ts) return "";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleString();
}

// Watch for user changes
watch(() => authStore.user, () => {
  fetchPosts();
});

// Initial load
onMounted(fetchPosts);
</script>

<style scoped>
.page-container {
  background: #fff;
  padding: 24px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.posts-list {
  margin-top: 20px;
}

.post-card {
  background: #f9f9f9;
  padding: 16px;
  border-radius: 10px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
}

.post-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  background-color: #16a34a;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.post-info h4 {
  margin: 0;
  font-size: 1rem;
}

.meta {
  font-size: 0.85rem;
  color: #555;
}

.post-title {
  font-size: 1.1rem;
  color: #14532d;
  margin: 8px 0;
}

.post-content {
  color: #333;
  font-size: 0.95rem;
}

.tags {
  margin-top: 10px;
}

.tags span {
  background-color: #f3f4f6;
  color: #333;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
  margin-right: 6px;
}

.post-actions {
  margin-top: 10px;
  display: flex;
  gap: 8px;
}

.post-actions button {
  padding: 6px 12px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
}

.post-actions button:first-child {
  background-color: #16a34a;
  color: #fff;
}

.post-actions button:last-child {
  background-color: #e11d48;
  color: #fff;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
}
.modal {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  width: 480px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.modal input,
.modal textarea,
.modal select {
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #ccc;
  width: 100%;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.modal-actions button {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.modal-actions .cancel {
  background: #ccc;
}
.modal-actions button:not(.cancel) {
  background: #16a34a;
  color: white;
}
</style>
