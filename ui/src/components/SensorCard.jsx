import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { getSensorStatus, getStatusColor, formatValue, SENSOR_RANGES } from '../utils/sensorUtils.js';
import { 
  Thermometer, 
  Droplets, 
  Activity, 
  Gauge, 
  Battery, 
  Zap, 
  Sun,
  Cloud
} from 'lucide-react';

const getSensorIcon = (sensorType) => {
  const iconProps = { size: 20, className: 'text-gray-600' };
  
  switch (sensorType) {
    case 'waterTemp':
    case 'surroundingTemp':
      return <Thermometer {...iconProps} />;
    case 'pH':
      return <Activity {...iconProps} />;
    case 'ammonia':
    case 'nitrate':
    case 'nitrite':
      return <Droplets {...iconProps} />;
    case 'dissolvedOxygen':
      return <Cloud {...iconProps} />;
    case 'waterLevel':
      return <Battery {...iconProps} />;
    case 'ec':
      return <Zap {...iconProps} />;
    case 'humidity':
      return <Droplets {...iconProps} />;
    case 'lightIntensity':
      return <Sun {...iconProps} />;
    default:
      return <Gauge {...iconProps} />;
  }
};

const getSensorDisplayName = (sensorType) => {
  const names = {
    waterTemp: 'Water Temperature',
    pH: 'pH Level',
    ammonia: 'Ammonia',
    dissolvedOxygen: 'Dissolved Oxygen',
    waterLevel: 'Water Level',
    ec: 'Electrical Conductivity',
    surroundingTemp: 'Air Temperature',
    humidity: 'Humidity',
    nitrate: 'Nitrate',
    nitrite: 'Nitrite',
    lightIntensity: 'Light Intensity'
  };
  return names[sensorType] || sensorType;
};

const SensorCard = ({ 
  sensorType, 
  value, 
  historicalData = [], 
  showChart = true,
  className = '' 
}) => {
  const status = getSensorStatus(sensorType, value);
  const statusColor = getStatusColor(status);
  const range = SENSOR_RANGES[sensorType];
  const formattedValue = formatValue(value, sensorType);
  const displayName = getSensorDisplayName(sensorType);
  
  // Prepare chart data from historical data
  const chartData = historicalData.slice(-12).map((data, index) => ({
    time: format(data.timestamp, 'HH:mm'),
    value: data.sensors[sensorType],
    timestamp: data.timestamp
  }));

  const getStatusText = (status) => {
    switch (status) {
      case 'normal': return 'Normal';
      case 'warning': return 'Warning';
      case 'critical': return 'Critical';
      default: return 'Unknown';
    }
  };

  return (
    <div className={`sensor-card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {getSensorIcon(sensorType)}
          <h3 className="text-sm font-medium text-gray-700">{displayName}</h3>
        </div>
        <div className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColor}`}>
          {getStatusText(status)}
        </div>
      </div>

      {/* Current Value */}
      <div className="mb-4">
        <div className="sensor-value">
          {formattedValue}
          <span className="text-lg text-gray-500 ml-1">{range?.unit}</span>
        </div>
        <div className="text-xs text-gray-500">
          Normal: {range?.min} - {range?.max} {range?.unit}
        </div>
      </div>

      {/* Status Indicator */}
      <div className="flex items-center space-x-2 mb-4">
        <div className={`status-indicator ${
          status === 'normal' ? 'status-normal' : 
          status === 'warning' ? 'status-warning' : 
          'status-critical'
        }`}></div>
        <span className="text-xs text-gray-600">
          {status === 'normal' ? 'Within normal range' : 
           status === 'warning' ? 'Outside normal range' : 
           'Critical level detected'}
        </span>
      </div>

      {/* Mini Chart */}
      {showChart && chartData.length > 0 && (
        <div className="h-20">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis 
                dataKey="time" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: '#9CA3AF' }}
              />
              <YAxis hide />
              <Tooltip 
                formatter={(value) => [`${formatValue(value, sensorType)} ${range?.unit}`, displayName]}
                labelFormatter={(label) => `Time: ${label}`}
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={
                  status === 'normal' ? '#10b981' : 
                  status === 'warning' ? '#f59e0b' : 
                  '#ef4444'
                }
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3, fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SensorCard;
