<template>
  <div class="analytics-container" v-if="!loading">
    <h2>📊 System Analytics</h2>

    <!-- Stats Cards -->
    <div class="stats-cards">
      <div class="card total-users">
        <h3>Total Users</h3>
        <p>{{ totalUsers }}</p>
      </div>
      <div class="card total-admins">
        <h3>Total Admins</h3>
        <p>{{ totalAdmins }}</p>
      </div>
      <div class="card regular-users">
        <h3>Regular Users</h3>
        <p>{{ totalUsers - totalAdmins }}</p>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="charts">
      <div class="chart-card">
        <h3>User Registration Trends</h3>
        <LineChart :chart-data="registrationChartData" />
      </div>

      <div class="chart-card">
        <h3>Role Distribution</h3>
        <PieChart :chart-data="roleChartData" />
      </div>
    </div>
  </div>

  <div v-else class="loading">
    Loading analytics...
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { db } from "@/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { Chart as ChartJS, Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, ArcElement } from "chart.js";
import { Line, Pie } from "vue-chartjs";

ChartJS.register(Title, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, ArcElement);

const loading = ref(true);
const users = ref([]);
const totalUsers = ref(0);
const totalAdmins = ref(0);

// Chart data
const registrationChartData = ref({
  labels: [],
  datasets: [
    {
      label: "Registrations",
      data: [],
      borderColor: "#16a34a",
      backgroundColor: "rgba(22,163,74,0.2)",
      tension: 0.4,
      fill: true,
    }
  ]
});

const roleChartData = ref({
  labels: ["Admins", "Users"],
  datasets: [{ data: [], backgroundColor: ["#16a34a", "#facc15"] }]
});

// Fetch users from Firestore
onMounted(async () => {
  try {
    const q = query(collection(db, "users"), orderBy("createdAt"));
    const snapshot = await getDocs(q);
    snapshot.forEach(doc => {
      users.value.push(doc.data());
    });

    totalUsers.value = users.value.length;
    totalAdmins.value = users.value.filter(u => u.role === "admin").length;

    // Registration trends
    const trends = {};
    users.value.forEach(u => {
      const date = u.createdAt ? u.createdAt.toDate().toLocaleDateString() : "Unknown";
      trends[date] = (trends[date] || 0) + 1;
    });
    registrationChartData.value.labels = Object.keys(trends);
    registrationChartData.value.datasets[0].data = Object.values(trends);

    // Role chart
    roleChartData.value.datasets[0].data = [totalAdmins.value, totalUsers.value - totalAdmins.value];

    loading.value = false;
  } catch (err) {
    console.error("Error fetching users:", err);
    loading.value = false;
  }
});

const LineChart = Line;
const PieChart = Pie;
</script>

<style scoped>
.analytics-container {
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  min-height: 80vh;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

/* Stats Cards */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.card {
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  color: #14532d;
  font-weight: 600;
  background: #f0fdf4;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

/* Optional color accents */
.total-users { background-color: #e6f4ea; }
.total-admins { background-color: #d1fae5; }
.regular-users { background-color: #dcfce7; }

/* Charts Section */
.charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 24px;
}

.chart-card {
  background: #f9fafb;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Headings */
h2 {
  font-size: 1.8rem;
  color: #166534;
}

h3 {
  font-size: 1.1rem;
  color: #14532d;
}

/* Loading */
.loading {
  padding: 40px;
  text-align: center;
  font-size: 1rem;
  color: #555;
}
</style>
