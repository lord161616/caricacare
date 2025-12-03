<script setup>
import { ref, computed, onMounted } from "vue";
import {
  collection,
  query,
  orderBy,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  addDoc,
  onSnapshot,
  getDocs
} from "firebase/firestore";
import { db } from "@/firebase";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

// UI state
const posts = ref([]);
const categories = ref(["All Topics", "Disease Diagnosis", "Treatment Methods", "Farming Techniques"]);
const selectedCategory = ref("All Topics");
const categoryCounts = ref({});
const searchQuery = ref("");
const sortMode = ref("recent");
const showNewPost = ref(false);
const posting = ref(false);
const postMessage = ref("");
const postSuccess = ref(false);
const editingPost = ref(null);
const newComment = ref({});
const commentImageFile = ref({});
const commentImagePreview = ref({});

// pagination
const page = ref(1);
const pageSize = ref(8);

// new post model
const newPost = ref({
  title: "",
  content: "",
  category: "",
  tags: "",
});
const postImageFile = ref(null);
const postImagePreview = ref(null);

// ----- HELPER: Convert image to Base64 -----
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

// ----- FETCH POSTS REALTIME -----
function fetchPosts() {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  onSnapshot(q, async (snapshot) => {
    const postData = [];
    for (let docSnap of snapshot.docs) {
      const post = { id: docSnap.id, ...docSnap.data(), comments: [] };
      const commentsSnap = await getDocs(collection(db, "posts", docSnap.id, "comments"));
      post.comments = commentsSnap.docs.map(c => ({ id: c.id, ...c.data() }))
        .sort((a, b) => (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0) - (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0));
      postData.push(post);
    }
    posts.value = postData;
    computeCategoryCounts();
  });
}

function computeCategoryCounts() {
  const counts = {};
  posts.value.forEach(p => {
    const cat = p.category || "Uncategorized";
    counts[cat] = (counts[cat] || 0) + 1;
  });
  categories.value.forEach(c => (categoryCounts.value[c] = counts[c] || 0));
}

function formatDate(ts) {
  if (!ts) return "";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleString();
}

// filtering, sorting, pagination
const filteredPosts = computed(() => {
  let list = posts.value.slice();
  if (selectedCategory.value !== "All Topics") list = list.filter(p => p.category === selectedCategory.value);
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase();
    list = list.filter(
      p =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.content && p.content.toLowerCase().includes(q)) ||
        (p.tags && p.tags.join(" ").toLowerCase().includes(q))
    );
  }
  if (sortMode.value === "popular") list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
  else list.sort((a, b) => (b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt).getTime()) - (a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt).getTime()));
  return list;
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredPosts.value.length / pageSize.value)));
const pagedPosts = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return filteredPosts.value.slice(start, start + pageSize.value);
});
function nextPage() {
  if (page.value < totalPages.value) page.value++;
}
function prevPage() {
  if (page.value > 1) page.value--;
}
function selectCategory(cat) {
  selectedCategory.value = cat;
  page.value = 1;
}

// modal
function openNewPost() {
  editingPost.value = null;
  showNewPost.value = true;
}
function closeNewPost() {
  showNewPost.value = false;
  postMessage.value = "";
  postSuccess.value = false;
  newPost.value = { title: "", content: "", category: "", tags: "" };
  postImageFile.value = null;
  postImagePreview.value = null;
}

// edit
function openEditPost(post) {
  editingPost.value = post;
  newPost.value = { ...post, tags: (post.tags || []).join(", ") };
  postImagePreview.value = post.image || null;
  showNewPost.value = true;
}

// ----- HANDLE POST IMAGE -----
function handlePostImageChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
    alert("Only JPG/PNG images are allowed");
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    alert("Image must be smaller than 3 MB");
    return;
  }

  postImageFile.value = file;
  postImagePreview.value = URL.createObjectURL(file);
}

// submit post
async function submitPost() {
  if (!newPost.value.title || !newPost.value.content || !newPost.value.category) {
    postMessage.value = "Please fill out title, content, and category.";
    postSuccess.value = false;
    return;
  }

  posting.value = true;
  postMessage.value = "";
  postSuccess.value = false;

  const tagsArray = newPost.value.tags ? newPost.value.tags.split(",").map(t => t.trim()).filter(Boolean) : [];

  try {
    let imageBase64 = null;
    if (postImageFile.value) {
      imageBase64 = await toBase64(postImageFile.value);
    }

    if (editingPost.value) {
      const docRef = doc(db, "posts", editingPost.value.id);
      await updateDoc(docRef, {
        title: newPost.value.title,
        content: newPost.value.content,
        category: newPost.value.category,
        tags: tagsArray,
        updatedAt: serverTimestamp(),
        image: imageBase64 || editingPost.value.image || null,
      });
      editingPost.value = null;
    } else {
      await addDoc(collection(db, "posts"), {
        ...newPost.value,
        tags: tagsArray,
        userId: authStore.user.uid,
        authorName: authStore.user.displayName || authStore.user.email,
        createdAt: serverTimestamp(),
        likes: 0,
        status: "approved",
        image: imageBase64,
      });
    }

    postMessage.value = editingPost.value ? "Post updated!" : "Post created successfully!";
    postSuccess.value = true;
    showNewPost.value = false;
    newPost.value = { title: "", content: "", category: "", tags: "" };
    postImageFile.value = null;
    postImagePreview.value = null;
  } catch (err) {
    console.error(err);
    postMessage.value = err.message || "Operation failed";
    postSuccess.value = false;
  } finally {
    posting.value = false;
  }
}

// delete post
async function deletePost(post) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  try {
    await deleteDoc(doc(db, "posts", post.id));
  } catch (err) {
    console.error(err);
    alert("Failed to delete post.");
  }
}

// ----- COMMENTS -----
async function submitComment(postId) {
  const content = newComment.value[postId]?.trim();
  const file = commentImageFile.value[postId];
  if (!content && !file) return;

  let imageBase64 = null;
  try {
    if (file) {
      imageBase64 = await toBase64(file);
    }

    await addDoc(collection(db, "posts", postId, "comments"), {
      content,
      image: imageBase64,
      userId: authStore.user.uid,
      authorName: authStore.user.displayName || authStore.user.email,
      createdAt: serverTimestamp(),
    });

    newComment.value[postId] = "";
    commentImageFile.value[postId] = null;
    commentImagePreview.value[postId] = null;
  } catch (err) {
    console.error("Failed to add comment:", err);
  }
}

async function deleteComment(postId, comment) {
  if (!confirm("Are you sure you want to delete this comment?")) return;
  try {
    await deleteDoc(doc(db, "posts", postId, "comments", comment.id));
  } catch (err) {
    console.error(err);
  }
}

// comment image preview
function handleCommentImageChange(e, postId) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
    alert("Only JPG/PNG images are allowed");
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    alert("Image must be smaller than 3 MB");
    return;
  }
  commentImageFile.value[postId] = file;
  commentImagePreview.value[postId] = URL.createObjectURL(file);
}

// load posts realtime
onMounted(fetchPosts);
</script>

<template>
  <div class="community-container">
    <section class="community-header">
      <h2>Community Forum</h2>
      <p>Connect with fellow farmers, students, and agricultural experts</p>
    </section>

    <div class="search-bar">
      <input v-model="searchQuery" type="text" placeholder="Search posts, topics, or tags..." />
    </div>

    <div class="community-layout">
      <aside class="sidebar">
        <h3>Categories</h3>
        <ul>
          <li v-for="cat in categories" :key="cat" :class="{ active: selectedCategory === cat }" @click="selectCategory(cat)">
            {{ cat }} <span class="count" v-if="categoryCounts[cat]">{{ categoryCounts[cat] }}</span>
          </li>
        </ul>
      </aside>

      <section class="posts-section">
        <div class="posts-header">
          <div class="tabs">
            <button :class="['tab', { active: sortMode === 'recent' }]" @click="sortMode='recent'">Recent</button>
            <button :class="['tab', { active: sortMode === 'popular' }]" @click="sortMode='popular'">Popular</button>
          </div>
          <div class="user-info">
            <div v-if="authStore.user">
              Signed in as <strong>{{ authStore.user.displayName || authStore.user.email }}</strong>
            </div>
            <button class="new-post-btn" @click="openNewPost" :disabled="!authStore.user">+ New Post</button>
          </div>
        </div>

        <!-- New/Edit Post Modal -->
        <div v-if="showNewPost" class="modal-overlay" @click.self="closeNewPost">
          <div class="modal">
            <h3>{{ editingPost ? "Edit Post" : "Create New Post" }}</h3>
            <label>Title</label>
            <input v-model="newPost.title" type="text" placeholder="Title" />
            <label>Content</label>
            <textarea v-model="newPost.content" placeholder="Write something..." rows="6"></textarea>
            <label>Category</label>
            <select v-model="newPost.category">
              <option disabled value="">Select category</option>
              <option v-for="cat in categories.slice(1)" :key="cat">{{ cat }}</option>
            </select>
            <label>Tags (comma separated)</label>
            <input v-model="newPost.tags" placeholder="e.g. PRSV, yellow-spots" />
            <label>Upload Image</label>
            <input type="file" @change="handlePostImageChange" accept="image/*" />
            <img v-if="postImagePreview" :src="postImagePreview" class="preview-image" />

            <div class="modal-actions">
              <button @click="submitPost" :disabled="posting">
                {{ posting ? (editingPost ? "Updating..." : "Posting...") : (editingPost ? "Update" : "Post") }}
              </button>
              <button class="cancel" @click="closeNewPost">Cancel</button>
            </div>
            <p v-if="postMessage" :class="{ success: postSuccess, error: !postSuccess }">{{ postMessage }}</p>
          </div>
        </div>

        <!-- Post Cards -->
        <article v-for="post in pagedPosts" :key="post.id" class="post-card">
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
          <img v-if="post.image" :src="post.image" class="post-image" />
          <div class="tags"><span v-for="t in post.tags || []" :key="t">#{{ t }}</span></div>

          <div class="post-actions" v-if="authStore.user && authStore.user.uid === post.userId">
            <button @click="openEditPost(post)">Edit</button>
            <button @click="deletePost(post)">Delete</button>
          </div>

          <!-- Comments Section -->
          <div class="comments-section">
            <h5>Comments</h5>
            <div v-if="post.comments && post.comments.length">
              <div v-for="comment in post.comments" :key="comment.id" class="comment-card">
                <div class="comment-header">
                  <strong>{{ comment.authorName || "Anonymous" }}</strong>
                  <span class="comment-time">{{ formatDate(comment.createdAt) }}</span>
                </div>
                <p>{{ comment.content }}</p>
                <img v-if="comment.image" :src="comment.image" class="comment-image" />
                <button
                  v-if="authStore.user && authStore.user.uid === comment.userId"
                  class="delete-comment"
                  @click="deleteComment(post.id, comment)"
                >
                  Delete
                </button>
              </div>
            </div>

            <!-- Add comment -->
            <div v-if="authStore.user" class="add-comment">
              <input v-model="newComment[post.id]" placeholder="Write a comment..." @keyup.enter="submitComment(post.id)" />
              <input type="file" @change="e => handleCommentImageChange(e, post.id)" accept="image/*" />
              <img v-if="commentImagePreview[post.id]" :src="commentImagePreview[post.id]" class="preview-image" />
              <button @click="submitComment(post.id)">Post</button>
            </div>
            <div v-else class="login-to-comment">Log in to comment.</div>
          </div>
        </article>

        <!-- Pagination -->
        <div v-if="filteredPosts.length > pageSize" class="pagination">
          <button @click="prevPage" :disabled="page === 1">Previous</button>
          <span>Page {{ page }} / {{ totalPages }}</span>
          <button @click="nextPage" :disabled="page === totalPages">Next</button>
        </div>
      </section>
    </div>
  </div>
</template>


<style scoped>
.preview-image, .post-image, .comment-image {
  max-width: 100%;
  max-height: 300px;
  margin-top: 10px;
  border-radius: 5px;
  object-fit: cover;
}
</style>


<style scoped>
/* Box-sizing for all elements */
*,
*::before,
*::after {
  box-sizing: border-box;
}

.community-container { 
  background-color: #f1f9f2; 
  min-height: 100vh; 
  padding: 40px 20px; 
  font-family: Arial, sans-serif;
}

.community-header { 
  text-align: left; 
  margin-bottom: 20px; 
}

.community-header h2 { 
  color: #1b4332; 
  font-size: 1.8rem; 
}

.community-header p { 
  color: #3d5a40; 
  margin-top: 4px; 
}

.search-bar { 
  margin: 20px 0; 
  display: flex; 
  justify-content: center; 
}

.search-bar input { 
  width: 100%; 
  max-width: 100%; 
  padding: 10px 16px; 
  border-radius: 10px; 
  border: none; 
  background-color: #f3f4f6; 
  outline: none; 
  font-size: 0.95rem; 
}

.community-layout { 
  display: grid; 
  grid-template-columns: minmax(0, 250px) 1fr; 
  gap: 24px; 
  max-width: 1300px; 
  margin: 0 auto; 
  width: 100%;
}

.sidebar { 
  background: #ffffff; 
  border-radius: 12px; 
  padding: 20px; 
  height: fit-content; 
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); 
  overflow-wrap: break-word;
}

.sidebar h3 { 
  color: #14532d; 
  margin-bottom: 10px; 
}

.sidebar ul { 
  list-style: none; 
  padding: 0; 
}

.sidebar li { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  padding: 8px 10px; 
  border-radius: 8px; 
  color: #111; 
  cursor: pointer; 
  transition: background-color 0.2s; 
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar li:hover { 
  background-color: #e9f5ec; 
}

.sidebar li.active { 
  background-color: #d1fae5; 
  font-weight: 600; 
  color: #166534; 
}

.sidebar .count { 
  background-color: #ecfdf5; 
  color: #166534; 
  border-radius: 12px; 
  padding: 2px 8px; 
  font-size: 0.8rem; 
}

.posts-section { 
  background: #ffffff; 
  border-radius: 12px; 
  padding: 20px; 
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); 
  width: 100%;
  overflow-wrap: break-word;
  min-width: 0;
}

.posts-header { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  flex-wrap: wrap; 
  gap: 12px; 
  margin-bottom: 16px; 
}

.posts-header .tabs,
.posts-header .user-info {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab { 
  padding: 6px 14px; 
  border: none; 
  border-radius: 12px; 
  background-color: #f3f4f6; 
  cursor: pointer; 
  font-weight: 500; 
  transition: all 0.2s; 
}

.tab.active { 
  background-color: #d1fae5; 
  color: #166534; 
}

.new-post-btn { 
  background-color: #16a34a; 
  color: white; 
  padding: 8px 18px; 
  border-radius: 8px; 
  border: none; 
  font-weight: 600; 
  cursor: pointer; 
  transition: background-color 0.3s; 
  flex-shrink: 0;
}

.new-post-btn:disabled { 
  opacity: 0.6; 
  cursor: not-allowed; 
}

.new-post-btn:hover { 
  background-color: #15803d; 
}

.post-card { 
  background: #fff; 
  border-radius: 10px; 
  padding: 20px; 
  border: 1px solid #e5e7eb; 
  transition: box-shadow 0.3s; 
  margin-bottom: 16px; 
  width: 100%;
  min-width: 0;
  word-wrap: break-word;
}

.post-card:hover { 
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05); 
}

.post-header { 
  display: flex; 
  align-items: flex-start; 
  gap: 12px; 
  margin-bottom: 10px; 
  flex-wrap: wrap;
  min-width: 0;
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
  flex-shrink: 0;
}

.post-info {
  flex: 1 1 auto;
  min-width: 0;
}

.post-info h4, .meta {
  overflow-wrap: break-word;
  word-break: break-word;
}

.meta { 
  font-size: 0.85rem; 
  color: #555; 
}

.tag { 
  background-color: #ecfdf5; 
  color: #166534; 
  padding: 2px 6px; 
  border-radius: 6px; 
  font-size: 0.75rem; 
}

.post-title { 
  font-size: 1.1rem; 
  color: #14532d; 
  margin: 8px 0; 
  word-break: break-word;
}

.post-content { 
  color: #333; 
  font-size: 0.95rem; 
  word-break: break-word;
}

.tags { 
  margin-top: 10px; 
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.post-actions { 
  margin-top: 8px; 
  display: flex; 
  gap: 8px; 
  flex-wrap: wrap;
}

.post-actions button { 
  padding: 4px 8px; 
  border-radius: 6px; 
  border: none; 
  cursor: pointer; 
}

.post-actions button:first-child { 
  background: #2563eb; 
  color: white; 
}

.post-actions button:last-child { 
  background: #dc2626; 
  color: white; 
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
  max-width: 95%;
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

.pagination { 
  display: flex; 
  justify-content: center; 
  gap: 12px; 
  margin-top: 12px; 
}

/* Comments */
.comments-section {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 2px solid #e0e0e0;
  min-width: 0;
}

.comment-card {
  background-color: #f3f4f6;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 6px;
  word-wrap: break-word;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 2px;
  flex-wrap: wrap;
}

.comment-header strong {
  color: #14532d;
  flex: 1 1 auto; /* author name can take available space */
  min-width: 0; /* allow shrinking */
  overflow-wrap: break-word;
}

.comment-time {
  color: #666;
  font-size: 0.75rem;
  flex-shrink: 0; /* prevent growing, but will wrap if necessary */
  white-space: nowrap; 
  overflow: hidden;
  text-overflow: ellipsis;
}

.delete-comment {
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  font-size: 0.75rem;
}

.add-comment {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  flex-wrap: wrap;
}

.add-comment input {
  flex: 1 1 auto;
  min-width: 0;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 0.9rem;
}

.add-comment button {
  background-color: #16a34a;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  flex-shrink: 0;
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  .community-layout {
    grid-template-columns: minmax(0, 200px) 1fr;
  }
}

@media (max-width: 768px) {
  .community-layout {
    grid-template-columns: 1fr;
  }
  .sidebar { order: -1; margin-bottom: 20px; }
  .posts-header { flex-direction: column; align-items: stretch; gap: 8px; }
  .posts-header .tabs, .posts-header .user-info { width: 100%; flex: unset; min-width: 0; }
  .new-post-btn { width: 100%; text-align: center; }
  .post-card .post-header { flex-direction: column; align-items: flex-start; gap: 6px; }
  .post-card .post-info { width: 100%; min-width: 0; }
  .modal { width: 90%; padding: 16px; max-width: 90%; }
  .add-comment input { min-width: 0; }
}

</style>