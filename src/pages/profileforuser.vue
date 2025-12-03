<template>
  <!-- might be deleted later  -->
  <div class="profile-container">
    <section class="profile-header">
      <h2>My Profile</h2>
      <p>Manage your personal information and account settings</p>
    </section>

    <div class="profile-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <h3>Account Menu</h3>
        <ul>
          <li class="active">Profile Overview</li>
          <li>Edit Profile</li>
          <li>Change Password</li>
          <li>My Activity</li>
        </ul>
      </aside>

      <!-- Main Section -->
      <section class="profile-section">
        <!-- User Info -->
        <div class="user-card">
          <div class="avatar">JD</div>
          <div class="user-details">
            <h3>Juan Dela Cruz</h3>
            <p class="role">Regular User</p>
            <p class="email">juan.delacruz@example.com</p>
            <p class="bio">
              Passionate about sustainable farming and crop health. Loves sharing tips and learning from others.
            </p>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="stats">
          <div class="stat-box">
            <h4>Posts</h4>
            <p>24</p>
          </div>
          <div class="stat-box">
            <h4>Replies</h4>
            <p>87</p>
          </div>
          <div class="stat-box">
            <h4>Appointments</h4>
            <p>3</p>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="activity-section">
          <h3>Recent Activity</h3>

          <div class="activity-card">
            <p><strong>Commented</strong> on “Tips for preventing PRSV infection”</p>
            <span>2 hours ago</span>
          </div>

          <div class="activity-card">
            <p><strong>Posted</strong> “Help identifying leaf curl issue on papaya”</p>
            <span>1 day ago</span>
          </div>

          <div class="activity-card">
            <p><strong>Updated profile picture</strong></p>
            <span>3 days ago</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
// static for now — can connect with real data later
</script>

<style scoped>
.profile-container {
  background-color: #f1f9f2;
  min-height: 100vh;
  padding: 40px 20px;
}

.profile-header {
  text-align: left;
  margin-bottom: 20px;
}

.profile-header h2 {
  color: #1b4332;
  font-size: 1.8rem;
}

.profile-header p {
  color: #3d5a40;
  margin-top: 4px;
}

/* Layout */
.profile-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 24px;
  max-width: 1300px;
  margin: 0 auto;
}

/* Sidebar */
.sidebar {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  height: fit-content;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.sidebar h3 {
  color: #14532d;
  margin-bottom: 10px;
}

.sidebar ul {
  list-style: none;
}

.sidebar li {
  padding: 8px 10px;
  border-radius: 8px;
  color: #111;
  cursor: pointer;
  transition: background-color 0.2s;
}

.sidebar li:hover {
  background-color: #e9f5ec;
}

.sidebar li.active {
  background-color: #d1fae5;
  font-weight: 600;
  color: #166534;
}

/* Main Section */
.profile-section {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* User Card */
.user-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.avatar {
  width: 80px;
  height: 80px;
  background-color: #16a34a;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: 600;
}

.user-details h3 {
  margin: 0;
  color: #14532d;
}

.user-details p {
  margin: 4px 0;
  color: #444;
}

.role {
  background-color: #d1fae5;
  color: #166534;
  display: inline-block;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
}

/* Stats */
.stats {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.stat-box {
  background-color: #f9fafb;
  flex: 1;
  min-width: 150px;
  text-align: center;
  border-radius: 10px;
  padding: 12px;
}

.stat-box h4 {
  color: #14532d;
  margin-bottom: 6px;
}

.stat-box p {
  font-size: 1.2rem;
  font-weight: bold;
  color: #166534;
}

/* Activity */
.activity-section h3 {
  margin-bottom: 12px;
  color: #14532d;
}

.activity-card {
  background-color: #f3f4f6;
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 10px;
  transition: background-color 0.2s;
}

.activity-card:hover {
  background-color: #e9f5ec;
}

.activity-card p {
  margin: 0;
  font-size: 0.95rem;
  color: #333;
}

.activity-card span {
  display: block;
  color: #555;
  font-size: 0.8rem;
  margin-top: 4px;
}

/* ---------------- Responsive Design ---------------- */
@media (max-width: 1024px) {
  .profile-layout {
    grid-template-columns: 200px 1fr;
  }

  .profile-container {
    padding: 30px 16px;
  }
}

@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    order: 2;
    margin-top: 20px;
  }

  .profile-section {
    order: 1;
  }
}

@media (max-width: 480px) {
  .profile-container {
    padding: 20px 12px;
  }

  .avatar {
    width: 60px;
    height: 60px;
    font-size: 1.2rem;
  }

  .stat-box {
    min-width: 100px;
    padding: 10px;
  }
}
</style>
