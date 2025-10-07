import React from 'react';
import { useTranslation } from 'react-i18next';
import { DeviceTabletIcon, HeartIcon, SunIcon, BeakerIcon } from '@heroicons/react/24/outline';
import Card from '../components/common/Card';
import Button from '../components/ui/Button';
import { useWearableSimulator } from '../hooks/useWearableSimulator';
import Input from '../components/ui/Input';

// Helper component for a single metric
const MetricDisplay = ({ label, value, unit, thresholdMin, thresholdMax, isAlert }) => (
  <Card className={`p-4 text-center ${isAlert ? 'border-4 border-red-500 bg-red-50 shadow-red-300' : ''}`}>
    <h3 className="text-sm font-semibold text-gray-500">{label}</h3>
    <p className={`text-4xl font-extrabold ${isAlert ? 'text-red-600' : 'text-gray-800'} mt-1`}>
      {value}
    </p>
    <p className="text-xs text-gray-500 mt-1">{unit}</p>
    {thresholdMin && thresholdMax && (
      <p className="text-xs text-gray-400 mt-1">Range: {thresholdMin}-{thresholdMax} {unit}</p>
    )}
  </Card>
);

const Wearable = () => {
  const { t } = useTranslation();
  const { data, alerts, isSimulating, ingestStatus, toggleSimulation, manualUpdate, THRESHOLDS } = useWearableSimulator();

  // Determine if a specific metric is alerting
  const isHeartRateAlert = data.heartRate < THRESHOLDS.heartRate.min || data.heartRate > THRESHOLDS.heartRate.max;
  const isSpo2Alert = data.spo2 < THRESHOLDS.spo2.min;
  const isTempAlert = data.temp > THRESHOLDS.temp.max;
  const isBPAlert = data.bpSystolic > THRESHOLDS.bp.systolic || data.bpDiastolic > THRESHOLDS.bp.diastolic;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center space-x-2 text-gray-800">
        <DeviceTabletIcon className="h-7 w-7 text-brand-cyan" />
        {t('wearable_integration')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Panel (Column 1) */}
        <Card className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-bold text-gray-800 border-b pb-2 flex items-center">
            <BeakerIcon className="h-5 w-5 text-red-500 mr-2" />
            Live Alerts
          </h2>
          
          <Button 
            onClick={toggleSimulation} 
            variant={isSimulating ? 'danger' : 'primary'}
            className="w-full text-sm"
          >
            {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
          </Button>

          {alerts.length > 0 ? (
            <div className="space-y-3 p-3 bg-red-100 border border-red-300 rounded-lg">
              <p className="font-semibold text-red-700">Abnormal Readings Detected:</p>
              <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                {alerts.map((alert, index) => (
                  <li key={index} className="animate-pulse">{alert}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-4 bg-green-100 border border-green-300 rounded-lg text-green-700 text-sm text-center">
              All readings are currently within the normal range.
            </div>
          )}

          <div className="pt-2 border-t">
            <p className="text-sm font-semibold mb-1">Last Ingestion Status:</p>
            <p className="text-xs text-gray-500">{ingestStatus}</p>
            <p className="text-xs text-gray-400 mt-2">
              Ingest Endpoint (Backend): <code>POST /api/wearable/ingest</code>
            </p>
          </div>
        </Card>

        {/* Live Metrics (Column 2 & 3) */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <MetricDisplay 
            label="Heart Rate" 
            value={data.heartRate} 
            unit="BPM" 
            thresholdMin={THRESHOLDS.heartRate.min}
            thresholdMax={THRESHOLDS.heartRate.max}
            isAlert={isHeartRateAlert}
          />
          <MetricDisplay 
            label="Oxygen Saturation (SpO2)" 
            value={data.spo2} 
            unit="%" 
            thresholdMin={THRESHOLDS.spo2.min}
            isAlert={isSpo2Alert}
          />
          <MetricDisplay 
            label="Body Temperature" 
            value={data.temp} 
            unit="°F" 
            thresholdMin={THRESHOLDS.temp.min}
            thresholdMax={THRESHOLDS.temp.max}
            isAlert={isTempAlert}
          />
          <MetricDisplay 
            label="Blood Pressure (Systolic/Diastolic)" 
            value={`${data.bpSystolic} / ${data.bpDiastolic}`} 
            unit="mmHg" 
            thresholdMax={`${THRESHOLDS.bp.systolic} / ${THRESHOLDS.bp.diastolic}`}
            isAlert={isBPAlert}
          />

          {/* Manual Control (Slider Demo) */}
          <Card className="col-span-2 p-4 space-y-3 bg-gray-50">
            <h3 className="text-lg font-bold">Manual Simulator Control</h3>
            <div className="space-y-2">
              <label htmlFor="hr-slider" className="text-sm font-medium text-gray-700 block">
                Heart Rate: {data.heartRate} BPM
              </label>
              <Input
                id="hr-slider"
                type="range"
                min="40"
                max="120"
                step="1"
                value={data.heartRate}
                onChange={(e) => manualUpdate('heartRate', parseInt(e.target.value))}
                className="range-slider w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <style jsx="true">{`
                /* Custom styling for range input */
                .range-slider::-webkit-slider-thumb {
                  background: var(--brand-cyan);
                }
              `}</style>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Wearable;
