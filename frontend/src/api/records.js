import api from './api';

const USE_MOCK_APIS = import.meta.env.VITE_USE_MOCK_APIS === 'true';

// Mock data for health history
const mockRecords = [
  { id: '1', type: 'Symptom Analysis', date: '2024-09-01', summary: 'Common cold symptoms analyzed.', detail: 'Mock analysis detail...' },
  { id: '2', type: 'Image Diagnosis', date: '2024-09-15', summary: 'Skin lesion (benign) detected.', detail: 'Mock diagnosis detail...' },
  { id: '3', type: 'Wearable Alert', date: '2024-10-01', summary: 'High heart rate alert (115 BPM).', detail: 'Mock alert detail...' },
];

export const fetchHealthHistory = async () => {
  if (USE_MOCK_APIS) {
    return { success: true, records: mockRecords };
  }

  try {
    const response = await api.get('/records');
    return response.data;
  } catch (error) {
    console.error('Error fetching health history:', error);
    return { success: false, records: [] };
  }
};

export const deleteRecord = async (id) => {
  if (USE_MOCK_APIS) {
    console.log(`MOCK: Deleting record ${id}`);
    // Simulate deletion logic
    mockRecords.splice(mockRecords.findIndex(r => r.id === id), 1); 
    return { success: true, message: 'Record deleted successfully (Mock).' };
  }

  try {
    const response = await api.delete(`/records/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting record ${id}:`, error);
    return { success: false, message: 'Deletion failed.' };
  }
};

// Other functions: exportRecord, generateShareLink etc., will also call backend APIs