import { useState, useEffect, useCallback } from 'react';
import api from '../api/api';

// Thresholds for alerts
const THRESHOLDS = {
  heartRate: { min: 50, max: 100 }, // BPM
  spo2: { min: 94, max: 100 }, // %
  temp: { min: 97.0, max: 99.5 }, // F
  bp: { systolic: 120, diastolic: 80 }, // mmHg (Ideal)
};

const generateRandomData = () => ({
  heartRate: Math.floor(Math.random() * (110 - 60 + 1)) + 60, // 60-110 BPM
  spo2: (Math.random() * (100 - 95) + 95).toFixed(1), // 95.0-100.0%
  temp: (Math.random() * (100.0 - 97.0) + 97.0).toFixed(1), // 97.0-100.0 F
  bpSystolic: Math.floor(Math.random() * (140 - 100 + 1)) + 100,
  bpDiastolic: Math.floor(Math.random() * (90 - 60 + 1)) + 60,
});

const checkAlerts = (data) => {
  const alerts = [];
  if (data.heartRate < THRESHOLDS.heartRate.min || data.heartRate > THRESHOLDS.heartRate.max) {
    alerts.push(`Heart Rate (${data.heartRate} BPM) is outside normal range (${THRESHOLDS.heartRate.min}-${THRESHOLDS.heartRate.max}).`);
  }
  if (data.spo2 < THRESHOLDS.spo2.min) {
    alerts.push(`SpO2 (${data.spo2}%) is critically low (< ${THRESHOLDS.spo2.min}%).`);
  }
  if (data.temp > THRESHOLDS.temp.max) {
    alerts.push(`Temperature (${data.temp}°F) is high (> ${THRESHOLDS.temp.max}°F).`);
  }
  return alerts;
};

export const useWearableSimulator = () => {
  const [data, setData] = useState(generateRandomData());
  const [alerts, setAlerts] = useState(checkAlerts(data));
  const [isSimulating, setIsSimulating] = useState(true);
  const [ingestStatus, setIngestStatus] = useState(null);

  // Function to simulate real-time updates and ingest data
  const simulateAndIngest = useCallback(async (currentData) => {
    const newAlerts = checkAlerts(currentData);
    setAlerts(newAlerts);
    setData(currentData);

    try {
      setIngestStatus('Sending...');
      // Ingest data to the backend for storage and alert logic (even for mock)
      await api.post('/wearable/ingest', {
        ...currentData,
        timestamp: new Date().toISOString(),
        alerts: newAlerts,
      });
      setIngestStatus('Ingested successfully!');
    } catch (error) {
      console.error('Wearable ingestion failed:', error);
      setIngestStatus('Ingest failed!');
    }
  }, []);

  // Effect for continuous simulation
  useEffect(() => {
    if (!isSimulating) return;

    const intervalId = setInterval(() => {
      // Simulate slight variation from previous reading
      const newData = generateRandomData();
      simulateAndIngest(newData);
    }, 5000); // Update every 5 seconds

    return () => clearInterval(intervalId);
  }, [isSimulating, simulateAndIngest]);

  const toggleSimulation = () => setIsSimulating(prev => !prev);

  // Manual update function
  const manualUpdate = (key, value) => {
    const newData = { ...data, [key]: value };
    simulateAndIngest(newData);
  };

  return {
    data,
    alerts,
    isSimulating,
    ingestStatus,
    toggleSimulation,
    manualUpdate,
    THRESHOLDS
  };
};