<template>
  <div class="scanner-page">
    <header class="scanner-header">
      <div class="header-content">
        <i class="fas fa-leaf header-icon"></i>
        <h1>AI Disease Detection</h1>
        <p>
          Upload a clear photo of your papaya plant's leaves or fruit to detect diseases using our
          advanced machine learning model.
        </p>
      </div>
    </header>

    <div class="scanner-container">
      <!-- Upload Section -->
      <div class="upload-section">
        <div class="section-header">
          <h2><i class="fas fa-cloud-upload-alt"></i> Upload Image</h2>
          <p>Take or upload a clear photo in good lighting for best results</p>
        </div>

        <div class="upload-box" @click="handleUploadClick" @drop="handleDrop" @dragover.prevent>
          <i class="fas fa-cloud-upload-alt upload-icon"></i>
          <p>Click to upload or drag and drop</p>
          <span>PNG, JPG up to 10MB</span>
          <input
            type="file"
            ref="fileInput"
            @change="handleFileChange"
            accept="image/png, image/jpeg, image/jpg"
            hidden
          />
        </div>

        <div class="tips">
          <h4><i class="fas fa-lightbulb"></i> Tips for best results:</h4>
          <ul>
            <li>Ensure good lighting</li>
            <li>Focus on affected areas</li>
            <li>Capture clear images of leaves or fruits showing symptoms</li>
          </ul>
        </div>
      </div>

      <!-- Analysis Section -->
      <div class="analysis-section">
        <div v-if="!preview && !loading" class="empty-state">
          <i class="fas fa-leaf empty-icon"></i>
          <h3>No Analysis Yet</h3>
          <p>Upload an image to detect diseases</p>
        </div>

        <div v-else class="preview-box">
          <div class="preview-header">
            <h3><i class="fas fa-image"></i> Image Preview</h3>
            <button @click="clearImage" class="clear-btn" title="Remove image">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <img v-if="preview" :src="preview" alt="Uploaded Image" class="preview-image" />
          
          <!-- Loading States -->
          <div v-if="loading" class="loading-state">
            <div class="loading-spinner"></div>
            <p>{{ loadingMessage }}</p>
          </div>

          <div v-else class="analyze-section">
            <button class="analyze-btn" @click="analyzeImage" :disabled="!preview">
              <i class="fas fa-search"></i> Analyze Image
            </button>
            <p class="analyze-note">Click to analyze the uploaded image</p>
          </div>
        </div>

        <!-- Result Section -->
        <div v-if="result" class="result-card">
          <div class="result-header" :class="getResultClass(result.info.name)">
            <h2 class="result-title">{{ result.info.name }}</h2>
            <div class="confidence-badge">
              {{ result.confidence_percentage }}% Confidence
            </div>
          </div>
          
          <div class="result-content">
            <div class="result-text">
              <h3><i class="fas fa-info-circle"></i> About this condition:</h3>
              <div class="result-details">
                <div class="detail-item">
                  <strong><i class="fas fa-bug"></i> Cause:</strong>
                  <p>{{ result.info.cause }}</p>
                </div>
                <div class="detail-item">
                  <strong><i class="fas fa-heartbeat"></i> Cure:</strong>
                  <p>{{ result.info.cure }}</p>
                </div>
                <div class="confidence-display">
                  <strong><i class="fas fa-chart-line"></i> Model Confidence:</strong>
                  <div class="confidence-bar">
                    <div class="confidence-fill" :style="{ width: result.confidence_percentage + '%' }"></div>
                    <span class="confidence-text">{{ result.confidence_percentage }}%</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="result-image-container">
              <img :src="backendUrl + result.imagepath" :alt="result.info.name" />
              <div class="image-caption">Analyzed Image</div>
            </div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="error-card">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Analysis Error</h3>
          <p>{{ error }}</p>
          <button @click="error = null" class="retry-btn">
            <i class="fas fa-times"></i> Dismiss
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";

const fileInput = ref(null);
const preview = ref(null);
const result = ref(null);
const loading = ref(false);
const loadingMessage = ref("");
const error = ref(null);

const backendUrl = "http://127.0.0.1:5001";

function handleUploadClick() {
  fileInput.value.click();
}

function handleDrop(event) {
  event.preventDefault();
  const files = event.dataTransfer.files;
  if (files.length > 0) {
    const file = files[0];
    if (file.type.startsWith('image/')) {
      preview.value = URL.createObjectURL(file);
      result.value = null;
      error.value = null;
    } else {
      error.value = 'Please upload an image file (PNG, JPG, JPEG)';
    }
  }
}

function clearImage() {
  preview.value = null;
  result.value = null;
  error.value = null;
  fileInput.value.value = '';
}

function handleFileChange(event) {
  const file = event.target.files[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      error.value = 'Please upload an image file (PNG, JPG, JPEG)';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      error.value = 'Image size should be less than 10MB';
      return;
    }

    preview.value = URL.createObjectURL(file);
    result.value = null;
    error.value = null;
  }
}

function getResultClass(diseaseName) {
  if (diseaseName && diseaseName.toLowerCase().includes('healthy')) {
    return 'healthy-result';
  }
  return 'disease-result';
}

async function analyzeImage() {
  if (!fileInput.value.files[0]) {
    error.value = 'Please select an image first';
    return;
  }

  loading.value = true;
  loadingMessage.value = "Analyzing image...";
  error.value = null;

  const formData = new FormData();
  formData.append("img", fileInput.value.files[0]);

  try {
    console.log('Sending request to Flask backend...');
    
    const response = await axios.post(`${backendUrl}/predict`, formData, {
      headers: { 
        "Content-Type": "multipart/form-data",
      },
      timeout: 30000
    });
    
    console.log('Backend response:', response.data);
    result.value = response.data;
    
  } catch (err) {
    console.error('Backend error:', err);
    
    if (err.code === 'ERR_NETWORK') {
      error.value = 'Cannot connect to backend server. Make sure Flask is running on port 5001.';
    } else if (err.response) {
      error.value = `Backend error: ${err.response.data.error || err.response.statusText}`;
    } else {
      error.value = 'Error analyzing the image. Please try again.';
    }
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
/* Add confidence bar styles */
.confidence-display {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.confidence-bar {
  position: relative;
  height: 24px;
  background: #f0f0f0;
  border-radius: 12px;
  margin-top: 8px;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);
}

.confidence-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #45a049);
  border-radius: 12px;
  transition: width 0.5s ease-in-out;
  position: relative;
}

.confidence-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #333;
  font-weight: 600;
  font-size: 0.85rem;
  text-shadow: 0 1px 1px rgba(255,255,255,0.8);
}

/* Color the confidence bar based on percentage */
.confidence-fill[style*="width: 9"] {
  background: linear-gradient(90deg, #4CAF50, #45a049);
}

.confidence-fill[style*="width: 8"] {
  background: linear-gradient(90deg, #8BC34A, #7CB342);
}

.confidence-fill[style*="width: 7"] {
  background: linear-gradient(90deg, #FFC107, #FFA000);
}

.confidence-fill[style*="width: 6"] {
  background: linear-gradient(90deg, #FF9800, #F57C00);
}

.confidence-fill[style*="width: 5"] {
  background: linear-gradient(90deg, #FF5722, #E64A19);
}

/* Your existing CSS styles remain the same */
/* ... (all your existing CSS) ... */
</style>
<style scoped>
/* ---------------- Global Styles ---------------- */
html, body {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  margin: 0;
  padding: 0;
  -webkit-text-size-adjust: 100%;
  -webkit-tap-highlight-color: transparent;
}

.scanner-page {
  background: linear-gradient(135deg, #f5fdf7 0%, #e8f5e9 100%);
  padding: 20px 15px;
  min-height: 100vh;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

/* Header */
.scanner-header {
  text-align: center;
  max-width: 800px;
  margin: 0 auto 40px auto;
}

.header-content {
  position: relative;
  padding: 15px 10px;
}

.header-icon {
  font-size: 2.2rem;
  color: #2c5530;
  margin-bottom: 12px;
  opacity: 0.8;
}

.scanner-header h1 {
  font-size: 1.8rem;
  color: #2c5530;
  margin-bottom: 12px;
  font-weight: 700;
  line-height: 1.2;
}

.scanner-header p {
  color: #4f7552;
  font-size: 1rem;
  line-height: 1.5;
  max-width: 600px;
  margin: 0 auto;
}

/* Main Layout */
.scanner-container {
  display: flex;
  flex-direction: column;
  gap: 25px;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

/* Upload & Analysis Sections */
.upload-section,
.analysis-section {
  background: #fff;
  border-radius: 16px;
  padding: 25px 20px;
  width: 100%;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

.section-header {
  margin-bottom: 20px;
}

.section-header h2 {
  color: #2c5530;
  margin-bottom: 6px;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-header p {
  color: #5a7d5a;
  font-size: 0.9rem;
  line-height: 1.4;
}

/* Upload Box */
.upload-box {
  border: 2px dashed #a8cfa8;
  border-radius: 12px;
  text-align: center;
  padding: 35px 15px;
  background-color: #f8fff8;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  touch-action: manipulation;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.upload-box:active {
  transform: scale(0.98);
}

.upload-icon {
  font-size: 2rem;
  color: #3c9641;
  margin-bottom: 12px;
}

.upload-box p {
  font-weight: 600;
  margin-bottom: 6px;
  color: #2c5530;
  font-size: 0.95rem;
}

.upload-box span {
  display: block;
  font-size: 0.8rem;
  color: #666;
}

/* Tips Section */
.tips {
  margin-top: 20px;
  background: #f9fff9;
  border: 1px solid #d6ecd6;
  border-radius: 12px;
  padding: 18px;
  position: relative;
}

.tips::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: #4CAF50;
  border-radius: 4px 0 0 4px;
}

.tips h4 {
  color: #2c5530;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1rem;
}

.tips ul {
  list-style: none;
  margin-left: 0;
  color: #4f7552;
  font-size: 0.9rem;
  padding: 0;
}

.tips li {
  margin-bottom: 6px;
  padding-left: 18px;
  position: relative;
  line-height: 1.4;
}

.tips li::before {
  content: '•';
  color: #4CAF50;
  font-weight: bold;
  position: absolute;
  left: 6px;
}

/* Empty State */
.empty-state {
  text-align: center;
  color: #5a7d5a;
  padding: 40px 15px;
  border-radius: 12px;
  background: #f9fff9;
  border: 1px dashed #c8e6c9;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.empty-state h3 {
  color: #2c5530;
  margin-bottom: 8px;
  font-size: 1.2rem;
}

.empty-state p {
  margin-bottom: 0;
  font-size: 0.9rem;
}

.empty-icon {
  font-size: 2.8rem;
  color: #aacfa8;
  margin-bottom: 12px;
}

/* Preview Box */
.preview-box {
  width: 100%;
  max-width: 100%;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e8f5e9;
}

.preview-header h3 {
  color: #2c5530;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1.1rem;
}

.clear-btn {
  background: #f5f5f5;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #757575;
  transition: all 0.2s ease;
  touch-action: manipulation;
  min-width: 36px;
}

.clear-btn:active {
  background: #e0e0e0;
  color: #f44336;
}

.preview-image {
  width: 100%;
  max-width: 100%;
  border-radius: 10px;
  margin-bottom: 20px;
  border: 2px solid #e0e0e0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  height: auto;
}

/* Loading State */
.loading-state {
  padding: 25px 15px;
  text-align: center;
  background: #f9fff9;
  border-radius: 12px;
  margin: 15px 0;
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #2c5530;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  animation: spin 1s linear infinite;
  margin: 0 auto 12px auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.progress-bar {
  width: 180px;
  height: 5px;
  background: #e0e0e0;
  border-radius: 3px;
  margin: 12px auto;
  overflow: hidden;
  max-width: 100%;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
  border-radius: 3px;
  animation: progress 2s ease-in-out infinite;
}

@keyframes progress {
  0% { width: 0%; }
  50% { width: 70%; }
  100% { width: 100%; }
}

/* Analyze Section */
.analyze-section {
  text-align: center;
  margin-top: 20px;
}

.analyze-btn {
  background: linear-gradient(135deg, #2c5530, #3c9641);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  width: 100%;
  max-width: 220px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 3px 8px rgba(44, 85, 48, 0.3);
  touch-action: manipulation;
  min-height: 48px;
}

.analyze-btn:active:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(44, 85, 48, 0.4);
}

.analyze-btn:disabled {
  background: #cccccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.analyze-note {
  font-size: 0.8rem;
  color: #757575;
  margin-top: 8px;
}

/* ---------------- Result Card ---------------- */
.result-card {
  margin-top: 25px;
  padding: 0;
  border-radius: 16px;
  background-color: white;
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.result-header {
  padding: 20px 15px;
  color: white;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.result-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.1);
  z-index: 1;
}

.result-header > * {
  position: relative;
  z-index: 2;
}

.healthy-result {
  background: linear-gradient(135deg, #4CAF50, #45a049);
}

.disease-result {
  background: linear-gradient(135deg, #ff6b6b, #ee5a52);
}

.result-title {
  margin: 0 0 10px 0;
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1.2;
}

.confidence-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.25);
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.demo-tag {
  font-size: 0.75rem;
  opacity: 0.9;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  align-items: center;
}

.result-text {
  width: 100%;
  font-size: 0.95rem;
  line-height: 1.5;
  color: #34495e;
  order: 2;
}

.result-text h3 {
  color: #2c5530;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1.1rem;
}

.result-details {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
}

.detail-item {
  margin-bottom: 12px;
}

.detail-item strong {
  color: #2c5530;
  display: block;
  margin-bottom: 4px;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.demo-warning {
  margin-top: 12px;
  padding: 10px;
  background: #fff8e1;
  border-radius: 8px;
  border-left: 4px solid #ffc107;
  font-size: 0.9rem;
}

.demo-notice {
  margin-top: 12px;
  padding: 8px 10px;
  background: #e3f2fd;
  border-radius: 6px;
  color: #1976d2;
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 280px;
}

.result-image-container {
  width: 100%;
  text-align: center;
  order: 1;
}

.result-image-container img {
  max-width: 100%;
  max-height: 250px;
  border-radius: 10px;
  object-fit: cover;
  border: 2px solid #e0e0e0;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}

.image-caption {
  margin-top: 8px;
  font-size: 0.85rem;
  color: #666;
  font-style: italic;
}

/* Error States */
.error-state {
  color: #c53030;
  text-align: center;
}

.error-state i {
  color: #e53e3e;
  margin-bottom: 12px;
  font-size: 2rem;
}

.error-state h3 {
  color: #c53030;
  margin-bottom: 8px;
  font-size: 1.2rem;
}

.error-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  justify-content: center;
  margin-top: 15px;
  flex-wrap: wrap;
  width: 100%;
  max-width: 280px;
}

.retry-btn, .demo-btn {
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  touch-action: manipulation;
  min-height: 44px;
}

.retry-btn {
  background-color: #e53e3e;
  color: white;
}

.retry-btn:active {
  background-color: #c53030;
}

.demo-btn {
  background-color: #ed8936;
  color: white;
}

.demo-btn:active {
  background-color: #dd6b20;
}

/* Error Card */
.error-card {
  margin-top: 20px;
  padding: 20px 15px;
  border-radius: 12px;
  background: #fff5f5;
  border: 1px solid #fed7d7;
  text-align: center;
  color: #c53030;
}

.error-card i {
  font-size: 2rem;
  margin-bottom: 12px;
}

.error-card h3 {
  margin: 0 0 8px 0;
  color: #c53030;
  font-size: 1.2rem;
}

/* ==================== RESPONSIVE BREAKPOINTS ==================== */

/* Tablet and larger mobile devices (481px and up) */
@media (min-width: 481px) {
  .scanner-page {
    padding: 25px 20px;
  }
  
  .scanner-header h1 {
    font-size: 2rem;
  }
  
  .header-icon {
    font-size: 2.5rem;
  }
  
  .upload-section,
  .analysis-section {
    padding: 25px;
  }
  
  .upload-box {
    padding: 40px 20px;
  }
  
  .upload-icon {
    font-size: 2.2rem;
  }
  
  .error-actions {
    flex-direction: row;
    max-width: 400px;
  }
  
  .retry-btn,
  .demo-btn {
    width: auto;
    flex: 1;
    min-width: 140px;
  }
}

/* Small tablets (768px and up) */
@media (min-width: 768px) {
  .scanner-container {
    flex-direction: row;
    gap: 30px;
  }
  
  .upload-section,
  .analysis-section {
    flex: 1;
    min-width: 300px;
    max-width: 450px;
  }
  
  .scanner-header h1 {
    font-size: 2.2rem;
  }
  
  .header-icon {
    font-size: 2.8rem;
  }
  
  .result-content {
    flex-direction: row;
    text-align: left;
    gap: 25px;
  }
  
  .result-text {
    order: 1;
  }
  
  .result-image-container {
    order: 2;
    flex: 0 0 200px;
  }
  
  .error-actions {
    flex-direction: row;
    max-width: none;
  }
  
  .retry-btn,
  .demo-btn {
    width: auto;
    flex: none;
  }
}

/* Desktop (1024px and up) */
@media (min-width: 1024px) {
  .scanner-page {
    padding: 40px 30px;
  }
  
  .scanner-header {
    margin-bottom: 50px;
  }
  
  .scanner-header h1 {
    font-size: 2.5rem;
  }
  
  .upload-section,
  .analysis-section {
    padding: 30px;
    max-width: 500px;
  }
  
  .upload-box {
    padding: 45px 20px;
  }
  
  .upload-icon {
    font-size: 2.5rem;
  }
  
  .result-content {
    gap: 30px;
    padding: 25px;
  }
  
  .result-image-container {
    flex: 0 0 250px;
  }
  
  .result-image-container img {
    max-height: 300px;
  }
}

/* Large desktop (1200px and up) */
@media (min-width: 1200px) {
  .scanner-container {
    gap: 40px;
  }
  
  .upload-section,
  .analysis-section {
    max-width: 550px;
  }
}

/* High DPI screens */
@media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
  .scanner-page {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

/* Print styles */
@media print {
  .scanner-page {
    background: white !important;
    padding: 20px !important;
  }
  
  .upload-section,
  .analysis-section {
    box-shadow: none !important;
    border: 1px solid #ccc !important;
  }
  
  .analyze-btn,
  .retry-btn,
  .demo-btn,
  .clear-btn {
    display: none !important;
  }
}
</style>