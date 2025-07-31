import React, { useState, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, subHours } from 'date-fns';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Activity,
  Brain,
  Calendar,
  Droplets,
  Thermometer,
  Zap
} from 'lucide-react';

const calculateHealthScore = (sensorData) => {
  if (!sensorData?.sensors) return 0;
  
  const { sensors } = sensorData;
  const weights = {
    waterTemp: 0.15,
    pH: 0.20,
    ammonia: 0.15,
    dissolvedOxygen: 0.15,
    waterLevel: 0.10,
    ec: 0.10,
    nitrate: 0.10,
    nitrite: 0.05
  };
  
  const ranges = {
    waterTemp: { min: 18, max: 30 },
    pH: { min: 6.5, max: 7.5 },
    ammonia: { min: 0, max: 0.5 },
    dissolvedOxygen: { min: 5, max: 8 },
    waterLevel: { min: 70, max: 100 },
    ec: { min: 300, max: 1600 },
    nitrate: { min: 0, max: 50 },
    nitrite: { min: 0, max: 1 }
  };
  
  let totalScore = 0;
  let totalWeight = 0;
  
  Object.entries(weights).forEach(([sensor, weight]) => {
    if (sensors[sensor] !== undefined && ranges[sensor]) {
      const value = sensors[sensor];
      const range = ranges[sensor];
      
      // Calculate score based on how close to optimal range
      let score = 0;
      if (value >= range.min && value <= range.max) {
        score = 100; // Perfect score within range
      } else {
        // Penalize based on distance from range
        const distanceFromRange = Math.min(
          Math.abs(value - range.min),
          Math.abs(value - range.max)
        );
        const rangeSize = range.max - range.min;
        score = Math.max(0, 100 - (distanceFromRange / rangeSize) * 100);
      }
      
      totalScore += score * weight;
      totalWeight += weight;
    }
  });
  
  return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
};

const detectAnomalies = (sensorData, historicalData) => {
  const anomalies = [];
  
  if (!sensorData?.sensors || !historicalData?.length) return anomalies;
  
  const { sensors } = sensorData;
  
  // Check for critical values
  if (sensors.ammonia > 1.0) {
    anomalies.push({
      type: 'critical',
      sensor: 'ammonia',
      message: 'Ammonia levels critically high',
      value: sensors.ammonia,
      threshold: 1.0,
      icon: AlertTriangle,
      color: 'text-red-600'
    });
  }
  
  if (sensors.dissolvedOxygen < 3) {
    anomalies.push({
      type: 'critical',
      sensor: 'dissolvedOxygen',
      message: 'Dissolved oxygen critically low',
      value: sensors.dissolvedOxygen,
      threshold: 3,
      icon: AlertTriangle,
      color: 'text-red-600'
    });
  }
  
  if (sensors.pH < 6.0 || sensors.pH > 8.0) {
    anomalies.push({
      type: 'warning',
      sensor: 'pH',
      message: 'pH levels outside safe range',
      value: sensors.pH,
      threshold: sensors.pH < 6.0 ? 6.0 : 8.0,
      icon: AlertTriangle,
      color: 'text-yellow-600'
    });
  }
  
  if (sensors.waterLevel < 50) {
    anomalies.push({
      type: 'warning',
      sensor: 'waterLevel',
      message: 'Water level low',
      value: sensors.waterLevel,
      threshold: 50,
      icon: Droplets,
      color: 'text-yellow-600'
    });
  }
  
  if (sensors.lightIntensity < 50) {
    anomalies.push({
      type: 'info',
      sensor: 'lightIntensity',
      message: 'Light intensity low - check LED status',
      value: sensors.lightIntensity,
      threshold: 50,
      icon: Activity,
      color: 'text-blue-600'
    });
  }
  
  return anomalies;
};

const generatePredictiveAnalytics = (historicalData) => {
  if (!historicalData?.length) return [];
  
  const predictions = [];
  const now = new Date();
  
  // Simple trend analysis for predictions
  const recentData = historicalData.slice(-12); // Last 12 hours
  
  // Filter cleaning prediction
  const avgFilterStatus = recentData.filter(d => d.equipment?.filter === 'NEEDS CLEANING').length;
  if (avgFilterStatus > 3) {
    predictions.push({
      type: 'maintenance',
      title: 'Filter Cleaning Required',
      description: 'Filter shows signs of reduced efficiency',
      timeframe: '1-2 days',
      priority: 'medium',
      icon: Activity
    });
  }
  
  // Water level trend
  const waterLevels = recentData.map(d => d.sensors?.waterLevel || 0);
  const waterTrend = waterLevels.slice(-3).reduce((a, b) => a + b, 0) / 3 - 
                   waterLevels.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
  
  if (waterTrend < -5) {
    const daysUntilRefill = Math.max(1, Math.floor((waterLevels[waterLevels.length - 1] - 20) / Math.abs(waterTrend)));
    predictions.push({
      type: 'refill',
      title: 'Water Refill Needed',
      description: `Based on current consumption rate`,
      timeframe: `${daysUntilRefill} days`,
      priority: 'high',
      icon: Droplets
    });
  }
  
  // Food dispenser pattern
  const lastDispense = recentData[recentData.length - 1]?.equipment?.foodDispenser?.lastDispensed;
  if (lastDispense) {
    const hoursSinceDispense = (now - new Date(lastDispense)) / (1000 * 60 * 60);
    if (hoursSinceDispense > 6) {
      predictions.push({
        type: 'feeding',
        title: 'Feeding Schedule',
        description: 'Next feeding due soon based on pattern',
        timeframe: '2-4 hours',
        priority: 'low',
        icon: Calendar
      });
    }
  }
  
  return predictions;
};

const HealthScoreCard = ({ score, trend, className = '' }) => {
  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };
  
  const getScoreBackground = (score) => {
    if (score >= 90) return 'bg-green-50 border-green-200';
    if (score >= 70) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className={`metric-card ${getScoreBackground(score)} ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-700">System Health Score</h3>
        {trend > 0 ? (
          <TrendingUp className="text-green-500" size={16} />
        ) : (
          <TrendingDown className="text-red-500" size={16} />
        )}
      </div>
      <div className={`text-3xl font-bold ${getScoreColor(score)} mb-1`}>
        {score}%
      </div>
      <div className="text-xs text-gray-600">
        {trend > 0 ? `+${trend.toFixed(1)}%` : `${trend.toFixed(1)}%`} from last hour
      </div>
    </div>
  );
};

const AnomalyAlert = ({ anomaly, className = '' }) => {
  const Icon = anomaly.icon;
  
  return (
    <div className={`flex items-start space-x-3 p-3 rounded-lg border ${
      anomaly.type === 'critical' ? 'bg-red-50 border-red-200' :
      anomaly.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
      'bg-blue-50 border-blue-200'
    } ${className}`}>
      <Icon className={anomaly.color} size={16} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${anomaly.color}`}>
          {anomaly.message}
        </p>
        <p className="text-xs text-gray-600">
          Current: {anomaly.value} | Threshold: {anomaly.threshold}
        </p>
      </div>
    </div>
  );
};

const PredictionCard = ({ prediction, className = '' }) => {
  const Icon = prediction.icon;
  const priorityColors = {
    high: 'border-red-200 bg-red-50',
    medium: 'border-yellow-200 bg-yellow-50',
    low: 'border-blue-200 bg-blue-50'
  };

  return (
    <div className={`p-4 rounded-lg border ${priorityColors[prediction.priority]} ${className}`}>
      <div className="flex items-start space-x-3">
        <Icon className="text-gray-600 mt-1" size={16} />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-800 mb-1">
            {prediction.title}
          </h4>
          <p className="text-xs text-gray-600 mb-2">
            {prediction.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              ETA: {prediction.timeframe}
            </span>
            <span className={`px-2 py-1 text-xs rounded-full ${
              prediction.priority === 'high' ? 'bg-red-100 text-red-700' :
              prediction.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {prediction.priority}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SensorTrendsChart = ({ historicalData, selectedMetrics, className = '' }) => {
  const chartData = useMemo(() => {
    return historicalData.slice(-24).map(data => ({
      time: format(data.timestamp, 'HH:mm'),
      timestamp: data.timestamp,
      ...data.sensors
    }));
  }, [historicalData]);

  const colors = {
    waterTemp: '#3B82F6',
    pH: '#10B981',
    ammonia: '#F59E0B',
    dissolvedOxygen: '#06B6D4',
    waterLevel: '#8B5CF6',
    ec: '#F97316'
  };

  return (
    <div className={`bg-white rounded-lg p-6 shadow-md ${className}`}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        24-Hour Sensor Trends
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280"
              fontSize={12}
            />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}
            />
            {selectedMetrics.map(metric => (
              <Line
                key={metric}
                type="monotone"
                dataKey={metric}
                stroke={colors[metric] || '#6b7280'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const AnalyticsSection = ({ 
  currentData, 
  historicalData, 
  className = '' 
}) => {
  const [selectedMetrics, setSelectedMetrics] = useState(['waterTemp', 'pH', 'ammonia', 'dissolvedOxygen']);
  
  const healthScore = useMemo(() => {
    if (!currentData) return 0;
    return calculateHealthScore(currentData);
  }, [currentData]);
  
  const healthTrend = useMemo(() => {
    if (historicalData.length < 2) return 0;
    const current = calculateHealthScore(historicalData[historicalData.length - 1]);
    const previous = calculateHealthScore(historicalData[historicalData.length - 2]);
    return current - previous;
  }, [historicalData]);
  
  const anomalies = useMemo(() => {
    return detectAnomalies(currentData, historicalData);
  }, [currentData, historicalData]);
  
  const predictions = useMemo(() => {
    return generatePredictiveAnalytics(historicalData);
  }, [historicalData]);

  const metrics = [
    { key: 'waterTemp', label: 'Water Temp', icon: Thermometer },
    { key: 'pH', label: 'pH Level', icon: Activity },
    { key: 'ammonia', label: 'Ammonia', icon: Droplets },
    { key: 'dissolvedOxygen', label: 'Dissolved O2', icon: Activity },
    { key: 'waterLevel', label: 'Water Level', icon: Droplets },
    { key: 'ec', label: 'Conductivity', icon: Zap }
  ];

  const toggleMetric = (metric) => {
    setSelectedMetrics(prev => 
      prev.includes(metric) 
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center space-x-2">
        <Brain className="text-purple-600" size={24} />
        <h2 className="text-xl font-bold text-gray-800">Analytics & Insights</h2>
      </div>

      {/* Health Score and Quick Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <HealthScoreCard score={healthScore} trend={healthTrend} />
        
        <div className="metric-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-700">Active Alerts</h3>
            <AlertTriangle className="text-yellow-500" size={16} />
          </div>
          <div className="text-2xl font-bold text-yellow-600 mb-1">
            {anomalies.length}
          </div>
          <div className="text-xs text-gray-600">
            {anomalies.filter(a => a.type === 'critical').length} critical
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-700">Uptime</h3>
            <CheckCircle className="text-green-500" size={16} />
          </div>
          <div className="text-2xl font-bold text-green-600 mb-1">
            99.2%
          </div>
          <div className="text-xs text-gray-600">
            Last 30 days
          </div>
        </div>

        <div className="metric-card">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-700">Efficiency</h3>
            <TrendingUp className="text-blue-500" size={16} />
          </div>
          <div className="text-2xl font-bold text-blue-600 mb-1">
            87%
          </div>
          <div className="text-xs text-gray-600">
            vs. target parameters
          </div>
        </div>
      </div>

      {/* Charts and Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sensor Trends */}
        <div className="lg:col-span-2">
          <SensorTrendsChart 
            historicalData={historicalData}
            selectedMetrics={selectedMetrics}
          />
          
          {/* Metric Selector */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Select Metrics to Display:</h4>
            <div className="flex flex-wrap gap-2">
              {metrics.map(metric => {
                const Icon = metric.icon;
                const isSelected = selectedMetrics.includes(metric.key);
                return (
                  <button
                    key={metric.key}
                    onClick={() => toggleMetric(metric.key)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                      isSelected 
                        ? 'bg-aqua-100 text-aqua-700 border border-aqua-300' 
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{metric.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Anomalies and Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Anomaly Alerts */}
        <div className="bg-white rounded-lg p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <AlertTriangle className="mr-2 text-yellow-500" size={20} />
            Current Alerts ({anomalies.length})
          </h3>
          
          {anomalies.length > 0 ? (
            <div className="space-y-3">
              {anomalies.map((anomaly, index) => (
                <AnomalyAlert key={index} anomaly={anomaly} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="mx-auto mb-2 text-green-500" size={32} />
              <p className="text-gray-600">All systems operating normally</p>
            </div>
          )}
        </div>

        {/* Predictive Analytics */}
        <div className="bg-white rounded-lg p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Brain className="mr-2 text-purple-500" size={20} />
            Predictive Insights
          </h3>
          
          {predictions.length > 0 ? (
            <div className="space-y-3">
              {predictions.map((prediction, index) => (
                <PredictionCard key={index} prediction={prediction} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Activity className="mx-auto mb-2 text-gray-400" size={32} />
              <p className="text-gray-600">No predictions available</p>
              <p className="text-xs text-gray-500 mt-1">More data needed for analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsSection;
