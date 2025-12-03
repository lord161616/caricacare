<template>
  <div class="home">

    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-text">
          <h1>Protect Your Papaya Crops with AI-Powered Detection</h1>
          <p>
            Carica Care helps Filipino farmers detect papaya diseases early
            using machine learning and provides treatment suggestions through
            an easy-to-use platform.
          </p>

          <div class="hero-buttons">
            <router-link to="/scanner" class="btn primary">Detect Disease Now</router-link>
            <router-link to="/community" class="btn secondary">Join Community</router-link>
          </div>
        </div>

        <div class="hero-image">
          <img src="@/assets/images/papaya.jpg" alt="Papaya Image" />
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features">
      <h2>How Carica Care Helps You</h2>
      <div class="cards">
        <div class="card">
          <i class="fas fa-camera"></i>
          <h3>Easy Image Scanning</h3>
          <p>Upload a photo of your papaya plant and let AI analyze it instantly.</p>
        </div>
        <div class="card">
          <i class="fas fa-microscope"></i>
          <h3>Accurate Detection</h3>
          <p>Our trained model identifies multiple papaya diseases with high accuracy.</p>
        </div>
        <div class="card">
          <i class="fas fa-leaf"></i>
          <h3>Healthy Growth</h3>
          <p>Get actionable suggestions to improve plant health and prevent infection.</p>
        </div>
      </div>
    </section>

    <!-- Impact Section -->
    <section class="impact">
      <h2>Impact & Significance</h2>
      <div class="cards">
        <div class="card">
          <i class="fas fa-seedling"></i>
          <h3>Empowering Farmers</h3>
          <p>Accessible technology for everyone, even without technical background.</p>
        </div>
        <div class="card">
          <i class="fas fa-globe-asia"></i>
          <h3>Promoting Sustainability</h3>
          <p>Encouraging healthier farming practices through digital innovation.</p>
        </div>
        <div class="card">
          <i class="fas fa-chart-line"></i>
          <h3>Boosting Productivity</h3>
          <p>Reduce losses by identifying diseases before they spread.</p>
        </div>
      </div>
    </section>

    <!-- CTA Footer Section -->
    <section class="cta">
      <h2>Start Protecting Your Papaya Plants Today</h2>
      <p>Join Carica Care in building a smarter, healthier farming future.</p>
      <router-link to="/scanner" class="btn white">Try Scanner</router-link>
    </section>

  </div>
</template>

<script setup>
// No logic yet
</script>

<style scoped>
.home {
  color: #333;
  line-height: 1.6;
}

/* ========================= */
/*      HERO SECTION         */
/* ========================= */
.hero {
  width: 100%;
  min-height: 100vh; /* Full screen */
  display: flex;
  align-items: center;
  background: #00a33d;
  padding: 80px 40px;
  box-sizing: border-box;
  color: white;
}

.hero-inner {
  max-width: 1400px; /* Wider for large screens */
  margin: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 60px;
  flex-wrap: wrap;
}

.hero-text {
  flex: 1 1 550px;
}

.hero-text h1 {
  font-size: 3rem;
  margin-bottom: 20px;
  font-weight: 700;
  line-height: 1.15;
}

.hero-text p {
  font-size: 1.2rem;
  max-width: 560px;
  margin-bottom: 30px;
}

.hero-buttons .btn {
  padding: 14px 26px;
  border-radius: 8px;
  margin-right: 12px;
  font-weight: 600;
  display: inline-block;
  text-decoration: none;
}

/* Buttons */
.btn.primary {
  background: white;
  color: #008031;
}

.btn.secondary {
  background: transparent;
  border: 2px solid white;
  color: white;
}

/* Image */
.hero-image {
  flex: 1 1 480px;
  text-align: right;
}

.hero-image img {
  width: 100%;
  max-width: 600px;
  border-radius: 14px;
  object-fit: cover;
}

/* ========================= */
/*   FEATURES SECTION        */
/* ========================= */
.features {
  text-align: center;
  padding: 90px 20px;
}

.features h2 {
  font-size: 2.2rem;
  color: #2c5530;
  margin-bottom: 45px;
}

.features .cards {
  display: flex;
  justify-content: center;
  gap: 25px;
  flex-wrap: wrap;
}

.features .card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 14px rgba(0,0,0,0.12);
  flex: 1 1 300px;
  max-width: 330px;
}

.features .card i {
  font-size: 2.2rem;
  color: #00a33d;
  margin-bottom: 15px;
}

/* ========================= */
/*       IMPACT SECTION      */
/* ========================= */
.impact {
  background: #f5f7fa;
  text-align: center;
  padding: 90px 20px;
}

.impact h2 {
  font-size: 2.2rem;
  color: #2c5530;
  margin-bottom: 45px;
}

.impact .cards {
  display: flex;
  justify-content: center;
  gap: 25px;
  flex-wrap: wrap;
}

.impact .card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 4px 14px rgba(0,0,0,0.12);
  flex: 1 1 300px;
  max-width: 330px;
}

.impact .card i {
  font-size: 2.2rem;
  color: #00a33d;
  margin-bottom: 15px;
}

/* ========================= */
/*          CTA              */
/* ========================= */
.cta {
  background-color: #2c5530;
  color: white;
  text-align: center;
  padding: 90px 20px;
}

.cta h2 {
  font-size: 2.2rem;
  margin-bottom: 15px;
}

.cta p {
  margin-bottom: 25px;
}

.btn.white {
  background: white;
  color: #2c5530;
  padding: 14px 28px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
}

/* ========================= */
/*      RESPONSIVE           */
/* ========================= */
@media (max-width: 1280px) {
  .hero {
    padding: 60px 30px;
  }

  .hero-text h1 {
    font-size: 2.6rem;
  }
}

@media (max-width: 1024px) {
  .hero {
    min-height: auto;
    padding: 60px 20px;
    text-align: center;
  }

  .hero-inner {
    flex-direction: column;
    gap: 30px;
  }

  .hero-image {
    text-align: center;
  }

  .hero-image img {
    max-width: 420px;
  }

  .hero-text h1 {
    font-size: 2.3rem;
  }
}

@media (max-width: 768px) {
  .hero-text h1 {
    font-size: 2rem;
  }

  .hero-text p {
    font-size: 1rem;
  }

  .features .card,
  .impact .card {
    flex: 1 1 100%;
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .hero {
    padding: 40px 16px;
  }

  .hero-text h1 {
    font-size: 1.75rem;
  }

  .hero-text p {
    font-size: 0.95rem;
  }

  .hero-image img {
    max-width: 340px;
  }
}

</style>
