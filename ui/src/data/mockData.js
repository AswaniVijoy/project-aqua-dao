import { generateMockReading } from '../utils/sensorUtils.js';

// Mock data generator for aquaponics systems
export const generateMockSensorData = (unitId = 'unit-1') => {
  const timestamp = new Date();
  
  return {
    unitId,
    timestamp,
    sensors: {
      waterTemp: generateMockReading('waterTemp'),
      pH: generateMockReading('pH'),
      ammonia: generateMockReading('ammonia'),
      dissolvedOxygen: generateMockReading('dissolvedOxygen'),
      waterLevel: generateMockReading('waterLevel'),
      ec: generateMockReading('ec'),
      surroundingTemp: generateMockReading('surroundingTemp'),
      humidity: generateMockReading('humidity'),
      nitrate: generateMockReading('nitrate'),
      nitrite: generateMockReading('nitrite'),
      lightIntensity: generateMockReading('lightIntensity')
    },
    equipment: {
      waterPump: Math.random() > 0.1, // 90% chance ON
      filter: Math.random() > 0.2 ? 'CLEAN' : 'NEEDS CLEANING', // 80% clean
      foodDispenser: {
        lastDispensed: new Date(Date.now() - Math.random() * 3600000 * 8), // Within last 8 hours
        status: 'OK'
      },
      rgbLight: {
        status: Math.random() > 0.1, // 90% chance ON
        colorProfile: ['Vegetative', 'Flowering', 'Full Spectrum', 'Blue Heavy'][Math.floor(Math.random() * 4)]
      }
    }
  };
};

// Generate historical data for the last 24 hours
export const generateHistoricalData = (unitId = 'unit-1', hours = 24) => {
  const data = [];
  const now = new Date();
  
  for (let i = hours; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      timestamp,
      ...generateMockSensorData(unitId)
    });
  }
  
  return data;
};

// Mock DAO proposals
export const mockDAOProposals = [
  {
    id: 'prop-1',
    title: 'Increase Nutrient Concentration for Winter Growth',
    description: 'Proposal to increase EC levels to 1400-1800 µS/cm during winter months to boost plant growth.',
    proposer: '0x742d35Cc6A3...9f1aE',
    status: 'active',
    votesFor: 847,
    votesAgainst: 123,
    totalVotes: 970,
    quorum: 1000,
    timeLeft: '2 days, 14 hours',
    proposedChanges: {
      ec: { current: '300-1600 µS/cm', proposed: '1400-1800 µS/cm' }
    }
  },
  {
    id: 'prop-2',
    title: 'Install Additional UV Sterilization',
    description: 'Add UV sterilization system to reduce pathogen load and improve fish health.',
    proposer: '0x8ba1f109E3...2c4bD',
    status: 'pending',
    votesFor: 234,
    votesAgainst: 67,
    totalVotes: 301,
    quorum: 1000,
    timeLeft: '5 days, 8 hours',
    proposedChanges: {
      equipment: 'Add UV Sterilization Unit'
    }
  },
  {
    id: 'prop-3',
    title: 'Switch to Lettuce and Herbs Rotation',
    description: 'Change crop rotation from tomatoes to lettuce and herbs for better nutrient efficiency.',
    proposer: '0x1f2f84c95A...8e9aF',
    status: 'executed',
    votesFor: 1205,
    votesAgainst: 345,
    totalVotes: 1550,
    quorum: 1000,
    timeLeft: 'Executed',
    proposedChanges: {
      crops: { current: 'Tomatoes, Peppers', proposed: 'Lettuce, Basil, Cilantro' }
    }
  }
];

// Mock user roles
export const mockUserRoles = {
  'admin': {
    permissions: ['vote', 'propose', 'execute', 'emergency_stop'],
    label: 'System Administrator'
  },
  'contributor': {
    permissions: ['vote', 'propose'],
    label: 'DAO Contributor'
  },
  'viewer': {
    permissions: ['view'],
    label: 'Viewer'
  }
};

// Mock multiple units data
export const mockUnits = [
  {
    id: 'unit-1',
    name: 'Main Greenhouse Unit A',
    location: 'Greenhouse A - North Wing',
    status: 'operational',
    healthScore: 94,
    currentCrop: 'Lettuce & Herbs',
    lastMaintenance: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
  },
  {
    id: 'unit-2',
    name: 'Experimental Unit B',
    location: 'Greenhouse B - South Wing',
    status: 'operational',
    healthScore: 87,
    currentCrop: 'Tomatoes',
    lastMaintenance: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
  },
  {
    id: 'unit-3',
    name: 'Research Unit C',
    location: 'Lab Building - Floor 2',
    status: 'maintenance',
    healthScore: 72,
    currentCrop: 'Peppers',
    lastMaintenance: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
  }
];

// Mock video feeds
export const mockVideoFeeds = [
  {
    id: 'feed-1',
    unitId: 'unit-1',
    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    thumbnail: 'https://picsum.photos/320/180?random=1',
    timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    duration: 1800 // 30 minutes
  },
  {
    id: 'feed-2',
    unitId: 'unit-1',
    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
    thumbnail: 'https://picsum.photos/320/180?random=2',
    timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
    duration: 1800
  },
  {
    id: 'feed-3',
    unitId: 'unit-1',
    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4',
    thumbnail: 'https://picsum.photos/320/180?random=3',
    timestamp: new Date(Date.now() - 90 * 60 * 1000), // 1.5 hours ago
    duration: 1800
  }
];
