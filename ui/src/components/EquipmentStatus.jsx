import React from 'react';
import { format } from 'date-fns';
import { 
  Power, 
  Filter, 
  Coffee, 
  Lightbulb,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock
} from 'lucide-react';

const getEquipmentIcon = (equipmentType, size = 20) => {
  const iconProps = { size, className: 'text-gray-600' };
  
  switch (equipmentType) {
    case 'waterPump':
      return <Power {...iconProps} />;
    case 'filter':
      return <Filter {...iconProps} />;
    case 'foodDispenser':
      return <Coffee {...iconProps} />;
    case 'rgbLight':
      return <Lightbulb {...iconProps} />;
    default:
      return <Power {...iconProps} />;
  }
};

const getStatusIcon = (status, isBoolean = false) => {
  if (isBoolean) {
    return status ? 
      <CheckCircle size={16} className="text-green-500" /> : 
      <XCircle size={16} className="text-red-500" />;
  }
  
  switch (status) {
    case 'CLEAN':
    case 'OK':
      return <CheckCircle size={16} className="text-green-500" />;
    case 'NEEDS CLEANING':
    case 'WARNING':
      return <AlertTriangle size={16} className="text-yellow-500" />;
    default:
      return <XCircle size={16} className="text-red-500" />;
  }
};

const getStatusColor = (status, isBoolean = false) => {
  if (isBoolean) {
    return status ? 
      'text-green-600 bg-green-50 border-green-200' : 
      'text-red-600 bg-red-50 border-red-200';
  }
  
  switch (status) {
    case 'CLEAN':
    case 'OK':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'NEEDS CLEANING':
    case 'WARNING':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    default:
      return 'text-red-600 bg-red-50 border-red-200';
  }
};

const EquipmentCard = ({ equipmentType, data, className = '' }) => {
  const getDisplayName = (type) => {
    const names = {
      waterPump: 'Water Pump',
      filter: 'Filter System',
      foodDispenser: 'Food Dispenser',
      rgbLight: 'RGB Lighting'
    };
    return names[type] || type;
  };

  const renderEquipmentDetails = () => {
    switch (equipmentType) {
      case 'waterPump':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(data, true)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(data, true)}`}>
                  {data ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {data ? 'Pump is running normally' : 'Pump is currently off'}
            </div>
          </div>
        );

      case 'filter':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Condition</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(data)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(data)}`}>
                  {data}
                </span>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {data === 'CLEAN' ? 
                'Filter is operating efficiently' : 
                'Filter maintenance required soon'}
            </div>
          </div>
        );

      case 'foodDispenser':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(data.status)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(data.status)}`}>
                  {data.status}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <Clock size={12} />
              <span>Last dispensed: {format(data.lastDispensed, 'MMM dd, HH:mm')}</span>
            </div>
          </div>
        );

      case 'rgbLight':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Power</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(data.status, true)}
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(data.status, true)}`}>
                  {data.status ? 'ON' : 'OFF'}
                </span>
              </div>
            </div>
            {data.status && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Profile</span>
                <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
                  {data.colorProfile}
                </span>
              </div>
            )}
            <div className="text-xs text-gray-500">
              {data.status ? 
                `Running ${data.colorProfile.toLowerCase()} light profile` : 
                'Lights are currently off'}
            </div>
          </div>
        );

      default:
        return <div className="text-sm text-gray-500">No data available</div>;
    }
  };

  return (
    <div className={`sensor-card ${className}`}>
      {/* Header */}
      <div className="flex items-center space-x-2 mb-4">
        {getEquipmentIcon(equipmentType)}
        <h3 className="text-sm font-medium text-gray-700">
          {getDisplayName(equipmentType)}
        </h3>
      </div>

      {/* Equipment Details */}
      {renderEquipmentDetails()}
    </div>
  );
};

const EquipmentStatus = ({ equipmentData, className = '' }) => {
  if (!equipmentData) {
    return (
      <div className={`sensor-card ${className}`}>
        <div className="text-center text-gray-500">
          <Power size={32} className="mx-auto mb-2 text-gray-300" />
          <p>No equipment data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      <EquipmentCard 
        equipmentType="waterPump" 
        data={equipmentData.waterPump} 
      />
      <EquipmentCard 
        equipmentType="filter" 
        data={equipmentData.filter} 
      />
      <EquipmentCard 
        equipmentType="foodDispenser" 
        data={equipmentData.foodDispenser} 
      />
      <EquipmentCard 
        equipmentType="rgbLight" 
        data={equipmentData.rgbLight} 
      />
    </div>
  );
};

export default EquipmentStatus;
