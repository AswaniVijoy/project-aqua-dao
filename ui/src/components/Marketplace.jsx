import React, { useState } from "react";
import { ShoppingBag, User } from "lucide-react";
import AquaImage from "../assets/imgae/Aqua image.webp";

const ProposalCard = ({ image, title, totalShares, availableShares, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="relative border  rounded-xl p-4 shadow-md bg-white 
                 cursor-pointer overflow-hidden transform transition-all duration-300 
                 hover:scale-105 hover:shadow-2xl hover:border-transparent
                 before:absolute before:inset-0 before:rounded-xl  before:opacity-0 
                 before:transition-opacity before:duration-300 hover:before:opacity-100"
    >
      <div className="relative z-10">
        <img
          src={image}
          alt={title}
          className="rounded-md mb-3 w-full h-48 object-cover transition-transform duration-300 hover:scale-105"
        />
        <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
        <p className="text-sm text-gray-600">Total Shares: {totalShares} Shares</p>
        <p className="text-sm text-green-700">
          Available Shares: {availableShares} Shares
        </p>
      </div>
    </div>
  );
};



const ProposalDetails = ({ proposal, onBack, onBuyShares }) => {
  const [numShares, setNumShares] = useState("");
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const value = e.target.value;
    setNumShares(value);

    // Validation: show error if entered value exceeds available shares
    if (Number(value) > proposal.availableShares) {
      setError("Entered shares exceed available shares!");
    } else {
      setError("");
    }
  };

  const handleBuy = () => {
    if (!numShares) {
      setError("Please enter number of shares.");
      return;
    }
    if (Number(numShares) > proposal.availableShares) {
      setError("You cannot buy more than available shares!");
      return;
    }

    
    setError("");
    onBuyShares(proposal.id, numShares);
  };

  return (
    <div className="p-6 text-gray-800 animate-fadeIn">
     
      <div className="flex justify-start mb-6">
        <button
          onClick={onBack}
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg shadow-sm"
        >
          ← Back
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-6 underline">
        ERC-1155 Marketplace
      </h1>

     
      <div
        className="max-w-3xl mx-auto border rounded-3xl p-4 bg-white space-y-4 
        shadow-[0_0_25px_0_rgba(0,0,0,0.2)] hover:shadow-[0_0_35px_0_rgba(0,0,0,0.3)] 
        transition-all duration-300"
      >
        <img
          src={proposal.image}
          alt={proposal.title}
          className="rounded-xl w-full h-64 object-cover mb-4 shadow-md"
        />

        <h1 className="text-3xl font-bold text-gray-800">{proposal.title}</h1>

        <div className="grid grid-cols-2 gap-6 mt-4">
          <div className="space-y-2">
            <p className="text-gray-700">
              <span className="font-semibold">Total Shares:</span>{" "}
              {proposal.totalShares} Shares
            </p>
            <p className="text-green-700">
              <span className="font-semibold">Available Shares:</span>{" "}
              {proposal.availableShares} Shares
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-gray-700">
              <span className="font-semibold">Plant:</span> {proposal.plant}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Fish Type:</span>{" "}
              {proposal.fishType}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">No. of Fish:</span>{" "}
              {proposal.noOfFish}
            </p>
          </div>
        </div>

        <p className="text-gray-600 leading-relaxed mt-4">
          This proposal represents a DAO project opportunity. Users can invest,
          buy ERC-1155 tokens representing shares, and participate in governance
          decisions. Further details will be fetched dynamically in the
          integration phase.
        </p>

        
        <div className="flex justify-end items-center gap-3 mt-6 mb-8">
  <div className="flex flex-col relative">
    <div className="flex items-center gap-2 ">
      <label className="text-gray-700 font-medium">
        No. of Shares:
      </label>
      <input
        type="number"
        value={numShares}
        onChange={handleInputChange}
        className={`border rounded-xl px-6 py-2 w-24 text-gray-800 focus:outline-none focus:ring-2 transition duration-200 
          ${
            error
              ? "border-red-400 focus:ring-red-300"
              : "border-gray-300 focus:ring-green-300"
          }`}
        placeholder="0"
      />
       <button
    onClick={handleBuy}
    className="bg-green-200 text-green-900 px-6 py-2 rounded-xl font-semibold 
    hover:bg-green-300 transition shadow-sm"
  >
    Buy Shares
  </button>
    </div>

    {/* Floating error */}
    {error && (
      <p className="text-red-500 text-sm absolute top-full left-0 mt-1 ">
        {error}
      </p>
    )}
    </div>

 
</div>

      </div>
    </div>
  );
};



const Marketplace = () => {
  const [activeTab, setActiveTab] = useState("market");
  const [selectedProposal, setSelectedProposal] = useState(null);

  const proposals = [
    {
      id: 1,
      image: AquaImage,
      title: "Proposal #1",
      totalShares: 50,
      availableShares: 45,
      plant: "AquaGrow Facility A",
      fishType: "Tilapia",
      noOfFish: 1200,
    },
    {
      id: 2,
      image: AquaImage,
      title: "Proposal #2",
      totalShares: 60,
      availableShares: 50,
      plant: "BlueWater Plant B",
      fishType: "Catfish",
      noOfFish: 900,
    },
    {
      id: 3,
      image: AquaImage,
      title: "Proposal #3",
      totalShares: 80,
      availableShares: 65,
      plant: "GreenWave Plant C",
      fishType: "Salmon",
      noOfFish: 1500,
    },
    {
      id: 4,
      image: AquaImage,
      title: "Proposal #4",
      totalShares: 100,
      availableShares: 80,
      plant: "OceanFarm D",
      fishType: "Trout",
      noOfFish: 2000,
    },
    {
      id: 5,
      image: AquaImage,
      title: "Proposal #5",
      totalShares: 70,
      availableShares: 60,
      plant: "FreshWater Plant E",
      fishType: "Tilapia",
      noOfFish: 1100,
    }
  ];
  

  // Render proposal details if one is selected
  if (selectedProposal) {
    return (
      <ProposalDetails
        proposal={selectedProposal}
        onBack={() => setSelectedProposal(null)}
      />
    );
  }

  return (
    <div className="p-6 text-gray-800">
      <h1 className="text-2xl font-semibold mb-6 underline">ERC-1155 Marketplace</h1>

      {/* Tabs */}
      <div className="flex gap-3 mb-8">
        <button
          onClick={() => setActiveTab("market")}
          className={`px-4 py-2 rounded-lg ${
            activeTab === "market"
              ? "bg-[#4c8a70] hover:bg-[#114F11] text-white"
              : "bg-gray-200"
          }`}
        >
          <ShoppingBag className="inline-block mr-2" size={16} />
          Marketplace
        </button>

        <button
          onClick={() => setActiveTab("myTokens")}
          className={`px-4 py-2 rounded-lg ${
            activeTab === "myTokens"
              ? "bg-[#4c8a70] hover:bg-[#114F11] text-white"
              : "bg-gray-200"
          }`}
        >
          <User className="inline-block mr-2" size={16} />
          My Shares
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "market" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">All Listings</h2>
          <div className="grid grid-cols-3 gap-6">
            {proposals.map((p) => (
              <ProposalCard
                key={p.id}
                image={p.image}
                title={p.title}
                totalShares={p.totalShares}
                availableShares={p.availableShares}
                onClick={() => setSelectedProposal(p)}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === "myTokens" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">My Tokens</h2>
          <p>Display all ERC-1155 tokens owned by this user.</p>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
