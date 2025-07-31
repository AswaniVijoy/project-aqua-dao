import { useState, useEffect, useRef } from 'react';
import { generateMockSensorData } from '../data/mockData.js';

// Custom hook for real-time sensor data
export const useRealtimeSensorData = (unitId = 'unit-1', updateInterval = 5000) => {
  const [sensorData, setSensorData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const intervalRef = useRef(null);
  const previousDataRef = useRef(null);

  useEffect(() => {
    // Simulate connection
    setIsConnected(true);
    
    // Initial data load
    const initialData = generateMockSensorData(unitId);
    setSensorData(initialData);
    setLastUpdate(new Date());
    previousDataRef.current = initialData;
    
    // Add to historical data
    setHistoricalData(prev => [...prev.slice(-23), initialData].slice(-24)); // Keep last 24 hours

    // Set up real-time updates
    intervalRef.current = setInterval(() => {
      const newData = generateMockSensorData(unitId);
      setSensorData(newData);
      setLastUpdate(new Date());
      setHistoricalData(prev => [...prev.slice(-23), newData].slice(-24));
      previousDataRef.current = newData;
    }, updateInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setIsConnected(false);
    };
  }, [unitId, updateInterval]);

  const reconnect = () => {
    setIsConnected(false);
    setTimeout(() => {
      setIsConnected(true);
    }, 1000);
  };

  return {
    sensorData,
    historicalData,
    isConnected,
    lastUpdate,
    reconnect
  };
};

// Hook for managing multiple units
export const useMultiUnitData = () => {
  const [units, setUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState('unit-1');

  useEffect(() => {
    // Mock multiple units
    const mockUnits = [
      { id: 'unit-1', name: 'Main Greenhouse A', status: 'operational' },
      { id: 'unit-2', name: 'Experimental Unit B', status: 'operational' },
      { id: 'unit-3', name: 'Research Unit C', status: 'maintenance' }
    ];
    setUnits(mockUnits);
  }, []);

  return {
    units,
    selectedUnit,
    setSelectedUnit
  };
};
