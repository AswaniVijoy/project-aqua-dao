import React, { useState } from 'react';
import { format } from 'date-fns';
import { 
  Grid3X3,
  List,
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle,
  Settings,
  TrendingUp,
  TrendingDown,
  Calendar,
  Droplets,
  Thermometer,
  Zap,
  ChevronRight,
  MoreVertical
} from 'lucide-react';

const getStatusColor = (status) => {
  switch (status) {
    case 'operational':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'maintenance':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'offline':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'warning':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const getHealthScoreColor = (score) => {
  if (score >= 90) return 'text-green-600';
  if (score >= 70) return 'text-yellow-600';
  return 'text-red-600';
};

const UnitCard = ({ unit, onClick, view = 'grid', className = '' }) => {
  const [showMenu, setShowMenu] = useState(false);
  
  const handleCardClick = (e) => {
    if (e.target.closest('.unit-menu')) return;
    onClick(unit);
  };

  if (view === 'list') {
    return (
      <div 
        className={`bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200 cursor-pointer ${className}`}
        onClick={handleCardClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {/* Status Indicator */}
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                unit.status === 'operational' ? 'bg-green-500' :
                unit.status === 'maintenance' ? 'bg-yellow-500' :
                unit.status === 'offline' ? 'bg-red-500' :
                'bg-gray-500'
              }`}></div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(unit.status)}`}>
                {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
              </span>
            </div>

            {/* Unit Info */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800">{unit.name}</h3>
              <div className="flex items-center text-sm text-gray-600 mt-1">
                <MapPin size={14} className="mr-1" />
                <span>{unit.location}</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="flex items-center space-x-6 text-sm">
              <div className="text-center">
                <div className={`text-lg font-bold ${getHealthScoreColor(unit.healthScore)}`}>
                  {unit.healthScore}%
                </div>
                <div className="text-xs text-gray-500">Health</div>
              </div>
              <div className="text-center">
                <div className="text-gray-700 font-medium">{unit.currentCrop}</div>
                <div className="text-xs text-gray-500">Current Crop</div>
              </div>
              <div className="text-center">
                <div className="text-gray-700 font-medium">
                  {format(unit.lastMaintenance, 'MMM dd')}
                </div>
                <div className="text-xs text-gray-500">Last Service</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <ChevronRight className="text-gray-400" size={20} />
            
            <div className="relative unit-menu">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
              >
                <MoreVertical size={16} />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-32">
                  <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Configure
                  </button>
                  <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Maintenance
                  </button>
                  <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    Reports
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div 
      className={`bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 cursor-pointer relative ${className}`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">{unit.name}</h3>
          <div className="flex items-center text-sm text-gray-600">
            <MapPin size={14} className="mr-1" />
            <span>{unit.location}</span>
          </div>
        </div>
        
        <div className="relative unit-menu">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 text-gray-400 hover:text-gray-600 rounded"
          >
            <MoreVertical size={16} />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-32">
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <Settings size={14} className="mr-2 inline" />
                Configure
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <Calendar size={14} className="mr-2 inline" />
                Maintenance
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <Activity size={14} className="mr-2 inline" />
                Reports
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status Badge */}
      <div className="mb-4">
        <span className={`inline-flex items-center px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(unit.status)}`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${
            unit.status === 'operational' ? 'bg-green-500' :
            unit.status === 'maintenance' ? 'bg-yellow-500' :
            unit.status === 'offline' ? 'bg-red-500' :
            'bg-gray-500'
          }`}></div>
          {unit.status.charAt(0).toUpperCase() + unit.status.slice(1)}
        </span>
      </div>

      {/* Health Score */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Health Score</span>
          <span className={`text-lg font-bold ${getHealthScoreColor(unit.healthScore)}`}>
            {unit.healthScore}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              unit.healthScore >= 90 ? 'bg-green-500' :
              unit.healthScore >= 70 ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${unit.healthScore}%` }}
          ></div>
        </div>
      </div>

      {/* Current Crop */}
      <div className="mb-4">
        <div className="text-sm text-gray-600 mb-1">Current Crop</div>
        <div className="text-gray-800 font-medium">{unit.currentCrop}</div>
      </div>

      {/* Last Maintenance */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Last Service:</span>
        <span>{format(unit.lastMaintenance, 'MMM dd, yyyy')}</span>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <Thermometer size={16} className="mx-auto mb-1 text-blue-500" />
            <div className="text-xs text-gray-500">Temp OK</div>
          </div>
          <div>
            <Droplets size={16} className="mx-auto mb-1 text-aqua-500" />
            <div className="text-xs text-gray-500">pH Stable</div>
          </div>
          <div>
            <Zap size={16} className="mx-auto mb-1 text-yellow-500" />
            <div className="text-xs text-gray-500">EC Normal</div>
          </div>
        </div>
      </div>

      {/* Click indicator */}
      <div className="absolute bottom-4 right-4">
        <ChevronRight className="text-gray-300" size={16} />
      </div>
    </div>
  );
};

const UnitSummaryStats = ({ units, className = '' }) => {
  const totalUnits = units.length;
  const operationalUnits = units.filter(u => u.status === 'operational').length;
  const avgHealthScore = units.reduce((sum, u) => sum + u.healthScore, 0) / totalUnits;
  const unitsNeedingMaintenance = units.filter(u => 
    u.status === 'maintenance' || 
    (new Date() - u.lastMaintenance) > (7 * 24 * 60 * 60 * 1000) // 7 days
  ).length;

  return (
    <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${className}`}>
      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Total Units</h3>
          <Grid3X3 className="text-gray-500" size={16} />
        </div>
        <div className="text-2xl font-bold text-gray-800 mb-1">{totalUnits}</div>
        <div className="text-xs text-gray-600">{operationalUnits} operational</div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Avg Health</h3>
          <TrendingUp className="text-green-500" size={16} />
        </div>
        <div className={`text-2xl font-bold mb-1 ${getHealthScoreColor(avgHealthScore)}`}>
          {avgHealthScore.toFixed(1)}%
        </div>
        <div className="text-xs text-gray-600">Across all units</div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Operational</h3>
          <CheckCircle className="text-green-500" size={16} />
        </div>
        <div className="text-2xl font-bold text-green-600 mb-1">
          {Math.round((operationalUnits / totalUnits) * 100)}%
        </div>
        <div className="text-xs text-gray-600">{operationalUnits} of {totalUnits} units</div>
      </div>

      <div className="metric-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700">Maintenance</h3>
          <AlertTriangle className="text-yellow-500" size={16} />
        </div>
        <div className="text-2xl font-bold text-yellow-600 mb-1">
          {unitsNeedingMaintenance}
        </div>
        <div className="text-xs text-gray-600">Need attention</div>
      </div>
    </div>
  );
};

const MultiUnitManagement = ({ 
  units = [], 
  onUnitSelect, 
  selectedUnitId,
  className = '' 
}) => {
  const [view, setView] = useState('grid'); // 'grid' or 'list'
  const [filter, setFilter] = useState('all'); // 'all', 'operational', 'maintenance', 'offline'
  const [sortBy, setSortBy] = useState('name'); // 'name', 'health', 'status', 'lastMaintenance'

  // Filter units
  const filteredUnits = units.filter(unit => {
    if (filter === 'all') return true;
    return unit.status === filter;
  });

  // Sort units
  const sortedUnits = [...filteredUnits].sort((a, b) => {
    switch (sortBy) {
      case 'health':
        return b.healthScore - a.healthScore;
      case 'status':
        return a.status.localeCompare(b.status);
      case 'lastMaintenance':
        return new Date(b.lastMaintenance) - new Date(a.lastMaintenance);
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const handleUnitClick = (unit) => {
    onUnitSelect(unit.id);
  };

  if (units.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-8 text-center ${className}`}>
        <Grid3X3 size={48} className="mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Units Available</h3>
        <p className="text-gray-500">Aquaponics units will appear here when they're connected to the system.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <Grid3X3 className="mr-2 text-aqua-600" size={24} />
          Multi-Unit Management
        </h2>
        
        {/* Controls */}
        <div className="flex items-center space-x-4">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-md transition-colors ${
                view === 'grid' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
              }`}
            >
              <Grid3X3 size={16} />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-md transition-colors ${
                view === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
              }`}
            >
              <List size={16} />
            </button>
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-aqua-500"
          >
            <option value="all">All Units</option>
            <option value="operational">Operational</option>
            <option value="maintenance">Maintenance</option>
            <option value="offline">Offline</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-aqua-500"
          >
            <option value="name">Sort by Name</option>
            <option value="health">Sort by Health</option>
            <option value="status">Sort by Status</option>
            <option value="lastMaintenance">Sort by Last Service</option>
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <UnitSummaryStats units={units} />

      {/* Units Grid/List */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedUnits.map(unit => (
            <UnitCard
              key={unit.id}
              unit={unit}
              onClick={handleUnitClick}
              view="grid"
              className={selectedUnitId === unit.id ? 'ring-2 ring-aqua-500' : ''}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedUnits.map(unit => (
            <UnitCard
              key={unit.id}
              unit={unit}
              onClick={handleUnitClick}
              view="list"
              className={selectedUnitId === unit.id ? 'ring-2 ring-aqua-500' : ''}
            />
          ))}
        </div>
      )}

      {filteredUnits.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Units Found</h3>
          <p className="text-gray-500">No units match the current filter criteria.</p>
        </div>
      )}
    </div>
  );
};

export default MultiUnitManagement;
