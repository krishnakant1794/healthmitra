import api from './api';

const USE_MOCK_APIS = import.meta.env.VITE_USE_MOCK_APIS === 'true';

// --- Mock Data Functions ---
const mockSymptomAnalysis = (text) => {
  console.log(`MOCK: Analyzing symptoms for: "${text}"`);
  return {
    success: true,
    analysis: {
      issue: 'Common Cold',
      risk: 'Low',
      suggestions: [
        'Rest and stay hydrated.',
        'Over-the-counter pain relievers (e.g., paracetamol).',
      ],
      disclaimer: 'This is a mock analysis. Consult a doctor for real diagnosis.',
    },
  };
};

const mockImageAnalysis = (file) => {
  console.log(`MOCK: Analyzing image file: "${file.name}"`);
  return {
    success: true,
    analysis: {
      label: 'Seborrheic Keratosis',
      confidence: 0.85,
      risk: 'Low (Benign)',
      precautions: [
        'Keep the area clean.',
        'Avoid excessive scratching.',
      ],
      exercises: ['N/A'],
      disclaimer: 'This is a mock analysis. A biopsy is required for a definitive diagnosis.',
    },
  };
};

// --- Real/Mock API Calls ---

export const symptomAnalyzer = async (text, language = 'en') => {
  if (USE_MOCK_APIS) {
    return mockSymptomAnalysis(text);
  }
  
  const response = await api.post('/analyzer/symptoms', { text, language });
  return response.data;
};

export const imageAnalyzer = async (file) => {
  if (USE_MOCK_APIS) {
    return mockImageAnalysis(file);
  }

  const formData = new FormData();
  formData.append('image', file);
  
  const response = await api.post('/analyzer/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const searchNearbyDoctors = async (latitude, longitude, query) => {
  // This could also be a mock function, but for simplicity, we'll assume it hits the backend proxy
  // which then uses the Google Maps Places API (server-side).
  try {
    const response = await api.get('/analyzer/doctors', {
      params: { lat: latitude, lng: longitude, query },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching nearby doctors:', error);
    return { success: false, results: [] };
  }
};