import React, { useState, useEffect } from "react";
import { ShoppingBag, User } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import AquaImage from "../assets/imgae/Aqua image.webp";
import { buyMarketplaceShares, getUnitOnChainData, getMySharesAcrossUnits } from "../../Context";

const ProposalCard = ({ image, title, totalShares, availableShares, onClick }) => {
  const soldOut = availableShares <= 0;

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
        {soldOut ? (
          <p className="text-sm font-semibold text-red-600">Sold Out</p>
        ) : (
          <p className="text-sm text-green-700">
            Available Shares: {availableShares} Shares
          </p>
        )}
      </div>
    </div>
  );
};

const ProposalDetails = ({ proposal, onBack, onBuySuccess }) => {
  const [numShares, setNumShares] = useState("");
  const [error, setError] = useState("");
  const [buying, setBuying] = useState(false);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setNumShares(value);

    if (Number(value) > proposal.availableShares) {
      setError("Entered shares exceed available shares!");
    } else {
      setError("");
    }
  };

  const handleBuy = async () => {
    if (!numShares) {
      setError("Please enter number of shares.");
      return;
    }
    if (Number(numShares) > proposal.availableShares) {
      setError("You cannot buy more than available shares!");
      return;
    }

    setError("");
    setBuying(true);
    try {
      await buyMarketplaceShares(proposal.id, Number(numShares), proposal.pricePerShare);
      toast.success(`✅ Bought ${numShares} shares of "${proposal.title}"!`);
      setNumShares("");
      onBuySuccess();
    } catch (err) {
      console.error("Error buying shares:", err);
      toast.error("Failed to buy shares. Make sure you have enough YieldToken.");
    } finally {
      setBuying(false);
    }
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
            <p className="text-gray-700">
              <span className="font-semibold">Price per Share:</span>{" "}
              {proposal.pricePerShare} YT
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-gray-700">
              <span className="font-semibold">Plant:</span> {proposal.plant || "N/A"}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Fish Type:</span>{" "}
              {proposal.fishType || "N/A"}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">No. of Fish:</span>{" "}
              {proposal.noOfFish || "N/A"}
            </p>
          </div>
        </div>

        <p className="text-gray-600 leading-relaxed mt-4">
          This proposal represents a DAO project opportunity. Buying shares
          mints you an ERC-1155 token representing your ownership stake,
          paid for in YieldToken.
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
                disabled={buying}
                className={`border rounded-xl px-6 py-2 w-24 text-gray-800 focus:outline-none focus:ring-2 transition duration-200 
                  ${error
                    ? "border-red-400 focus:ring-red-300"
                    : "border-gray-300 focus:ring-green-300"
                  }`}
                placeholder="0"
              />
              <button
                onClick={handleBuy}
                disabled={buying || proposal.availableShares <= 0}
                className={`px-6 py-2 rounded-xl font-semibold transition shadow-sm ${buying || proposal.availableShares <= 0
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-200 text-green-900 hover:bg-green-300"
                  }`}
              >
                {proposal.availableShares <= 0
                  ? "Sold Out"
                  : buying
                    ? "Buying..."
                    : "Buy Shares"}
              </button>
            </div>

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
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myShares, setMyShares] = useState([]);
  const [myAddress, setMyAddress] = useState("");
  const [loadingMyShares, setLoadingMyShares] = useState(false);

  const fetchMyShares = async () => {
    if (!window.ethereum) return;
    setLoadingMyShares(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      const account = accounts[0];
      setMyAddress(account);
      const shares = await getMySharesAcrossUnits(account);
      setMyShares(shares);
    } catch (err) {
      console.error("Error fetching my shares:", err);
    } finally {
      setLoadingMyShares(false);
    }
  };

  const fetchUnits = async () => {
    try {
      const res = await axios.get("http://localhost:8000/marketplace");

      const mapped = await Promise.all(
        res.data.map(async (u) => {
          const onChain = await getUnitOnChainData(u.unitId);

          return {
            id: u.unitId,
            image: AquaImage,
            title: u.title,
            totalShares: onChain ? onChain.totalShares : u.totalShares,
            availableShares: onChain
              ? onChain.totalShares - onChain.soldShares
              : u.totalShares - u.soldShares,
            pricePerShare: onChain ? onChain.pricePerShare : u.pricePerShare,
            plant: u.plant,
            fishType: u.fishType,
            noOfFish: u.noOfFish,
            farmerAddress: u.farmerAddress,
          };
        })
      );

      setUnits(mapped);
    } catch (err) {
      console.error("❌ Failed to fetch marketplace units:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  useEffect(() => {
  if (activeTab === "myTokens") {
    fetchMyShares();
  }
}, [activeTab]);

  if (selectedProposal) {
    return (
      <ProposalDetails
        proposal={selectedProposal}
        onBack={() => setSelectedProposal(null)}
        onBuySuccess={() => {
          setSelectedProposal(null);
          fetchUnits(); // refresh available shares after a purchase
        }}
      />
    );
  }

  return (
    <div className="p-6 text-gray-800">
      <h1 className="text-2xl font-semibold mb-6 underline">ERC-1155 Marketplace</h1>

      <div className="flex gap-3 mb-8">
        <button
          onClick={() => setActiveTab("market")}
          className={`px-4 py-2 rounded-lg ${activeTab === "market"
              ? "bg-[#4c8a70] hover:bg-[#114F11] text-white"
              : "bg-gray-200"
            }`}
        >
          <ShoppingBag className="inline-block mr-2" size={16} />
          Marketplace
        </button>

        <button
          onClick={() => setActiveTab("myTokens")}
          className={`px-4 py-2 rounded-lg ${activeTab === "myTokens"
              ? "bg-[#4c8a70] hover:bg-[#114F11] text-white"
              : "bg-gray-200"
            }`}
        >
          <User className="inline-block mr-2" size={16} />
          My Shares
        </button>
      </div>

      {activeTab === "market" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">All Listings</h2>
          {loading ? (
            <p className="text-gray-500 animate-pulse">Loading listings...</p>
          ) : units.length === 0 ? (
            <p className="text-gray-500">No proposals listed on the marketplace yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {units.map((p) => (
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
          )}
        </div>
      )}

      {activeTab === "myTokens" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">My Shares</h2>
          {loadingMyShares ? (
            <p className="text-gray-500 animate-pulse">Checking your shares...</p>
          ) : myShares.length === 0 ? (
            <p className="text-gray-500">
              You don't own any shares yet. Buy some from the Marketplace tab!
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              {myShares.map((s) => (
                <div
                  key={s.unitId}
                  className="border rounded-xl p-4 shadow-md bg-white"
                >
                  <h3 className="font-semibold text-lg text-gray-800">{s.title}</h3>
                  <p className="text-sm text-gray-600">Unit ID: {s.unitId}</p>
                  <p className="text-sm text-green-700">
                    You own: {s.balance} share{s.balance > 1 ? "s" : ""}
                  </p>
                  <p className="text-sm text-gray-600">
                    Price per share: {s.pricePerShare} YT
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Marketplace;