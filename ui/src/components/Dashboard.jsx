import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Droplets,
  Activity,
  Users,
  TrendingUp,
  Settings,
  Wifi,
  WifiOff,
  RefreshCw,
  Menu,
  X,
  UserPlus,
 
  ShoppingCart
} from "lucide-react";

// Components
import SensorCard from "./SensorCard";
import EquipmentStatus from "./EquipmentStatus";
import LiveFeedSection from "./LiveFeedSection";
import DAOActivityPanel from "./DAOActivityPanel";
import AnalyticsSection from "./AnalyticsSection";
import MultiUnitManagement from "./MultiUnitManagement";
import Marketplace from "./Marketplace";

// Hooks and Data
import {
  useRealtimeSensorData,
  useMultiUnitData,
} from "../hooks/useRealtimeData";
import {
  mockDAOProposals,
  mockUserRoles,
  mockUnits,
  mockVideoFeeds,
  generateHistoricalData,
} from "../data/mockData";

// App.css remains for any custom styles
import "./Dashboard.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";




const Navigation = ({
  activeTab,
  setActiveTab,
  isConnected,
  onReconnect,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  connectWallet,
  currentAccount,
}) => {
  const navigate = useNavigate();

  const navItems = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "governance", label: "DAO", icon: Users },
    { id: "marketplace", label: "Marketplace", icon: ShoppingCart },   
    { id: "units", label: "Units", icon: Droplets },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-white rounded-lg shadow-md text-gray-700 hover:bg-gray-50"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#b8d8be]  border-r border-gray-200 transform ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-aqua-500 to-dao-500 rounded-lg flex items-center justify-center">
              <Droplets className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">AquaDAO</h1>
              <p className="text-xs text-gray-600">Smart Aquaponics</p>
            </div>
          </div>
          <div></div>
        </div>

       
        {/* Connect Wallet */}
        <div className="px-4 mt-4">
          <button
            className="w-full flex items-center justify-center space-x-2 px-4 py-2  bg-[#576A5E] hover:bg-[#9AB69E]  text-sm text-white rounded-lg shadow transition duration-300"
            onClick={connectWallet}
           
            
          
          >
            <UserPlus size={16} />
            <span>
        {currentAccount
          ? `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`
          : "Connect to MetaMask"}
      </span>
          </button>
        </div>

       {/* Login button  */}
<div className="px-4 mt-4">
  <button
    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-[#576A5E] hover:bg-[#9AB69E] text-white text-sm font-semibold rounded-lg shadow transition duration-300"
    onClick={() => navigate("/login")}
  >
    <span>Login</span>
  </button>
</div>

        {/* Connection Status */}
        <div className="p-4 border-b border-gray-200">
          <div
            className={`flex items-center space-x-2 p-3 rounded-lg ${
              isConnected
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
            <span className="text-sm font-medium">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
            {!isConnected && (
              <button
                onClick={onReconnect}
                className="ml-auto p-1 hover:bg-red-100 rounded"
              >
                <RefreshCw size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2 hide-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? "bg-aqua-50 text-aqua-700 border border-aqua-200"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="p-2 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-dao-100 rounded-full flex items-center justify-center">
              <Users className="text-dao-600" size={16} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">DAO Member</p>
              <p className="text-xs text-gray-600">Contributor Access</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

const OverviewTab = ({ sensorData, historicalData, isConnected }) => {
  if (!sensorData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-aqua-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading sensor data...</p>
        </div>
      </div>
    );
  }

  const sensorTypes = Object.keys(sensorData.sensors);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">System Overview</h2>
          <p className="text-gray-600 mt-1">
            Real-time monitoring of {sensorData.unitId} • Last updated:{" "}
            {sensorData.timestamp.toLocaleTimeString()}
          </p>
        </div>
        <div
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            isConnected
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
          <span className="text-sm font-medium">
            {isConnected ? "Live Data" : "Offline"}
          </span>
        </div>
      </div>

      {/* Sensor Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Sensor Monitoring
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sensorTypes.map((sensorType) => (
            <SensorCard
              key={sensorType}
              sensorType={sensorType}
              value={sensorData.sensors[sensorType]}
              historicalData={historicalData}
              showChart={true}
            />
          ))}
        </div>
      </div>

      {/* Equipment Status */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Equipment Status
        </h3>
        <EquipmentStatus equipmentData={sensorData.equipment} />
      </div>

      {/* Live Feed */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Live Feed</h3>
        <LiveFeedSection feeds={mockVideoFeeds} autoplay={false} />
      </div>
    </div>
  );
};

function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("unit-1");
  const [currentAccount, setCurrentAccount] = useState("");

  const navigate= useNavigate();
   // Wallet connect
   const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setCurrentAccount(accounts[0]);

      navigate("/login");
    } catch (error) {
      console.log("Error connecting wallet:", error);
    }
  };

  const checkIfWalletConnected = async () => {
    if (!window.ethereum) return;
    try {
      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });
      if (accounts.length) {
        setCurrentAccount(accounts[0]);
        console.log("Wallet already connected:", accounts[0]);

      }
    } catch (error) {
      console.log("Error checking wallet connection:", error);
    }
  };

  useEffect(() => {
    checkIfWalletConnected();

    window.ethereum?.on("accountsChanged", (accounts) => {
      setCurrentAccount(accounts[0] || "");

      // redirect if Account Changes 
      if (accounts[0]) 
        navigate("/login", { state: { wallet: accounts[0] } });
    });

    window.ethereum?.on("chainChanged", () => {
      window.location.reload();
    });
  }, []);

  // User role (in real app, this would come from authentication)
  const [userRole] = useState(mockUserRoles.contributor);

  // Real-time data hook
  const { sensorData, historicalData, isConnected, reconnect } =
    useRealtimeSensorData(selectedUnit);

  // Multi-unit management
  const { units, setSelectedUnit: setSelectedUnitId } = useMultiUnitData();

  // Handle voting on DAO proposals
  const handleVote = (proposalId, support) => {
    console.log(`Voted ${support ? "for" : "against"} proposal ${proposalId}`);
    // In real app, this would make an API call
  };

  // Handle unit selection
  const handleUnitSelect = (unitId) => {
    setSelectedUnit(unitId);
    setSelectedUnitId(unitId);
    setActiveTab("overview"); // Switch to overview when selecting a unit
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <OverviewTab
            sensorData={sensorData}
            historicalData={historicalData}
            isConnected={isConnected}
          />
        );

      case "units":
        return (
          <MultiUnitManagement
            units={mockUnits}
            onUnitSelect={handleUnitSelect}
            selectedUnitId={selectedUnit}
          />
        );

      case "governance":
        return (
          <DAOActivityPanel
            proposals={mockDAOProposals}
            userRole={userRole}
            onVote={handleVote}
          />
        );

        case "marketplace":
          return (
            <Marketplace/>
          );

      case "analytics":
        return (
          <AnalyticsSection
            currentData={sensorData}
            historicalData={historicalData}
          />
        );

      case "settings":
        return (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Settings size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Settings
            </h3>
            <p className="text-gray-500">
              System configuration and preferences will be available here.
            </p>
          </div>
        );

      default:
        return (
          <OverviewTab
            sensorData={sensorData}
            historicalData={historicalData}
            isConnected={isConnected}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-grey-50 mt-8 ">
      {/* Navigation Sidebar */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={isConnected}
        onReconnect={reconnect}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        connectWallet={connectWallet}
        currentAccount={currentAccount}
      />

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        <main className="p-4 lg:p-8 pb-20 lg:pb-8">{renderTabContent()}</main>
      </div>
       <ToastContainer position="top-right" autoClose={5000} />
    </div>
  );
}

export default Dashboard;
