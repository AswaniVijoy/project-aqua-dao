// Sensor ranges and thresholds
export const SENSOR_RANGES = {
  waterTemp: { min: 18, max: 30, unit: '°C', critical: { min: 10, max: 35 } },
  pH: { min: 6.5, max: 7.5, unit: '', critical: { min: 5.5, max: 8.5 } },
  ammonia: { min: 0, max: 0.5, unit: 'ppm', critical: { min: 0, max: 1.0 } },
  dissolvedOxygen: { min: 5, max: 8, unit: 'mg/L', critical: { min: 3, max: 12 } },
  waterLevel: { min: 70, max: 100, unit: '%', critical: { min: 50, max: 100 } },
  ec: { min: 300, max: 1600, unit: 'µS/cm', critical: { min: 100, max: 2500 } },
  surroundingTemp: { min: 20, max: 35, unit: '°C', critical: { min: 10, max: 45 } },
  humidity: { min: 40, max: 70, unit: '%', critical: { min: 20, max: 90 } },
  nitrate: { min: 0, max: 50, unit: 'ppm', critical: { min: 0, max: 100 } },
  nitrite: { min: 0, max: 1, unit: 'ppm', critical: { min: 0, max: 5 } },
  lightIntensity: { min: 100, max: 1000, unit: 'lux', critical: { min: 0, max: 2000 } }
};

// Determine sensor status based on value and ranges
export const getSensorStatus = (sensorType, value) => {
  const range = SENSOR_RANGES[sensorType];
  if (!range) return 'unknown';
  
  if (value >= range.critical.min && value <= range.critical.max) {
    if (value >= range.min && value <= range.max) {
      return 'normal';
    }
    return 'warning';
  }
  return 'critical';
};

// Get status color class
export const getStatusColor = (status) => {
  switch (status) {
    case 'normal': return 'text-green-600 bg-green-50 border-green-200';
    case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'critical': return 'text-red-600 bg-red-50 border-red-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

// Generate mock sensor reading
export const generateMockReading = (sensorType, previousValue = null) => {
  const range = SENSOR_RANGES[sensorType];
  if (!range) return 0;
  
  // If we have a previous value, create a more realistic fluctuation
  if (previousValue !== null) {
    const variation = (range.max - range.min) * 0.1; // 10% variation
    const change = (Math.random() - 0.5) * variation;
    const newValue = previousValue + change;
    
    // Keep within critical bounds
    return Math.max(range.critical.min, Math.min(range.critical.max, newValue));
  }
  
  // Generate random value within normal range with occasional outliers
  const outlierChance = 0.1; // 10% chance of outlier
  if (Math.random() < outlierChance) {
    // Generate outlier within critical range but outside normal range
    const isHigh = Math.random() > 0.5;
    if (isHigh) {
      return range.max + Math.random() * (range.critical.max - range.max);
    } else {
      return range.critical.min + Math.random() * (range.min - range.critical.min);
    }
  }
  
  // Generate normal value
  return range.min + Math.random() * (range.max - range.min);
};

// Format value with appropriate decimal places
export const formatValue = (value, sensorType) => {
  const range = SENSOR_RANGES[sensorType];
  if (!range) return value.toString();
  
  if (sensorType === 'pH' || sensorType === 'ammonia' || sensorType === 'nitrate' || sensorType === 'nitrite') {
    return value.toFixed(2);
  }
  if (sensorType === 'dissolvedOxygen') {
    return value.toFixed(1);
  }
  return Math.round(value).toString();
};
