import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Vote,
  Clock,
  CheckCircle,
  Users,
  TrendingUp,
  AlertCircle,
  Eye,
  Edit3,
  Shield,
  ChevronDown,
  ChevronUp,
  Wallet,
} from "lucide-react";
import axios from "axios";
import {
  mintTokens,
  delegateTokens,
  checkVotingPower,
  createProposal,
  fetchProposals,
  fetchProposalsFromDB,
  castVote,
  queueProposal,
  executeProposal,
  getAgroData,
  createMarketplaceUnit,
  mintYieldToken,
} from "../../Context";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ethers } from "ethers";

const ADDRESS_TO_NAME = {
  "0x64613ecB8ec473b5c258A896f987469e54f608C6": "Admin",
  "0x89713757BC39b9Eb0fDA5da2978C45E86dbE2EE1": "Developer",
  "0xc1C143084AC4E2C11CD8Db67D029F6dda3f2dDde": "Advisor",
  "0x9fEe857c9D2649Fd2985ed2F1880A5EcC0aC096c": "KBA",
  "0x5fEDD78D828038cC0a7d99c2fa836bD0e2Ab8c20": "DUK",
};

const getDisplayName = (address) => {
  if (!address) return "Unknown";
  return ADDRESS_TO_NAME[address] || address; // fall back to raw address if unknown
};

const getRoleIcon = (role) => {
  switch (role) {
    case "admin":
      return <Shield size={16} className="text-red-500" />;
    case "contributor":
      return <Edit3 size={16} className="text-blue-500" />;
    case "viewer":
      return <Eye size={16} className="text-gray-500" />;
    default:
      return <Users size={16} className="text-gray-500" />;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "created":
      return "bg-indigo-100 text-indigo-800 border-indigo-200"; // newly created proposal
    case "active":
      return "bg-green-100 text-green-800 border-green-200"; // voting active
    case "canceled":
      return "bg-gray-100 text-gray-800 border-gray-200"; // canceled before execution
    case "defeated":
      return "bg-red-100 text-red-800 border-red-200"; // voting failed
    case "succeeded":
      return "bg-emerald-100 text-emerald-800 border-emerald-200"; // voting passed
    case "queued":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"; // waiting for execution
    case "expired":
      return "bg-orange-100 text-orange-800 border-orange-200"; // expired before execution
    case "executed":
      return "bg-blue-100 text-blue-800 border-blue-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const VotingProgress = ({ votesFor, votesAgainst, totalVotes, quorum }) => {
  const forPercentage = totalVotes > 0 ? (votesFor / totalVotes) * 100 : 0;
  const againstPercentage =
    totalVotes > 0 ? (votesAgainst / totalVotes) * 100 : 0;
  const quorumPercentage = totalVotes > 0 ? (totalVotes / quorum) * 100 : 0;

  return (
    <div className="space-y-3">
      {/* Vote Distribution */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-green-600 font-medium">For: {votesFor}</span>
          <span className="text-red-600 font-medium">
            Against: {votesAgainst}
          </span>
        </div>
        <div className="flex h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="bg-green-500 transition-all duration-300"
            style={{ width: `${forPercentage}%` }}
          ></div>
          <div
            className="bg-red-500 transition-all duration-300"
            style={{ width: `${againstPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Quorum Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-600">
          <span>Quorum Progress</span>
          <span>
            {totalVotes} / {quorum} votes
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${quorumPercentage >= 100 ? "bg-green-500" : "bg-yellow-500"
              }`}
            style={{ width: `${Math.min(quorumPercentage, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

const ProposalStatusBar = ({ status }) => {
  const steps = [
    "Created",
    "Active",
    "Successfull or Defeated",
    "Que",
    "Executed",
  ];
  const getStep = (status) => {
    switch (status?.toLowerCase()) {
      case "created":
        return 0;
      case "active":
        return 1;
      case "succeeded":
      case "defeated":
        return 2;
      case "queued":
        return 3;
      case "executed":
        return 4;
      default:
        return 0;
    }
  };

  const currentStep = getStep(status);
  const isDefeated = status?.toLowerCase() === "defeated";

  return (
    <div className="flex items-center justify-between mt-6 mb-4 relative">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        const circleColor =
          index === 2 && isDefeated
            ? "#ef4444" // red for defeated
            : isCompleted || isActive
              ? "#22c55e" // green
              : "#d1d5db"; // gray

        const borderColor =
          index === 2 && isDefeated && isActive
            ? "border-red-700"
            : isActive
              ? "border-green-700"
              : "border-transparent";

        const textColor =
          index === 2 && isDefeated
            ? "#dc2626"
            : isCompleted
              ? "#16a34a"
              : isActive
                ? "#111827"
                : "#6b7280";

        return (
          <div
            key={step}
            className="flex-1 flex flex-col items-center relative"
          >
            {/* Connector Line (behind circle) */}
            {index < steps.length - 1 && (
              <div className="absolute top-4 left-1/2 w-full h-0.5 -translate-y-1/2 bg-gray-300">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{
                    width: isCompleted ? "100%" : isActive ? "50%" : "0%",
                  }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.6, // ⏳ stagger each line
                  }}
                  className="h-full bg-green-500"
                />
              </div>
            )}

            {/* Circle */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{
                scale: isCompleted || isActive ? 1 : 0.9,
                opacity: isCompleted || isActive ? 1 : 0.5,
                backgroundColor: circleColor,
              }}
              transition={{
                duration: 0.4,
                delay: index * 0.6 + 0.3, // ✅ circle animates *after* line
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 ${borderColor} `}
            >
              {index === 2 && isDefeated
                ? "✖"
                : isCompleted || isActive
                  ? "✔"
                  : ""}
            </motion.div>

            {/* Step Label */}
            <motion.p
              initial={{ opacity: 0.3 }}
              animate={{
                opacity: isCompleted || isActive ? 1 : 0.4,
                color: textColor,
              }}
              transition={{
                duration: 0.4,
                delay: index * 0.6 + 0.4, // text fades after circle
              }}
              className="text-xs mt-2 text-center font-medium"
            >
              {step}
            </motion.p>
          </div>
        );
      })}
    </div>
  );
};

const ProposalCard = ({ proposal, userRole, onVote }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasVoted, setHasVoted] = useState(proposal.hasVoted || false);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    noOfShares: "",
    valuePerShare: "",
  });

  const handleSubmitForm = async () => {
    if (!formData.noOfShares || !formData.valuePerShare) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      // Step 1: create the unit on-chain first
      const unitId = await createMarketplaceUnit(
        Number(formData.noOfShares),
        Number(formData.valuePerShare),
        proposal.proposer
      );
      toast.success(`✅ Marketplace unit created on-chain! Unit ID: ${unitId}`);

      // Step 2: save a reference to it in the backend for fast listing
      const res = await fetch(`http://localhost:8000/marketplace/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId,
          proposalId: proposal.id,
          title: proposal.title,
          farmerAddress: proposal.proposer,
          totalShares: Number(formData.noOfShares),
          pricePerShare: Number(formData.valuePerShare),
          plant: proposal.proposedChanges?.Plant || "",
  fishType: proposal.proposedChanges?.["Fish Type"] || "",
  noOfFish: proposal.proposedChanges?.["Number of Fish"] || 0,
        }),
      });

      if (!res.ok) throw new Error("Failed to save marketplace unit to backend");

      toast.success("Proposal successfully sent to marketplace!");
      setShowModal(false);
      setFormData({ noOfShares: "", valuePerShare: "" });
    } catch (error) {
      console.error("Error sending to marketplace:", error);
      toast.error("Failed to send to marketplace. Try again.");
      setFormData({ noOfShares: "", valuePerShare: "" });
    }
  };

  const canVote =
    ["Admin", "Developer", "Advisor", "DUK", "KBA"].includes(userRole) &&
    proposal.status === "active";

  const handleVote = async (support) => {
    if (hasVoted) return;
    if (!canVote) return;

    const reason = support
      ? "I agree with this proposal"
      : "I don’t agree with this proposal";

    const success = await castVote(proposal.id, support ? 1 : 0, reason);
    if (success) {
      toast.success("Your vote has been recorded successfully!");
      setHasVoted(true);
    } else {
      toast.error("Voting failed. Please try again.");
    }
  };
  // console.log("Queue Params:", {
  //   targets: proposal.targets,
  //   values: proposal.values,
  //   calldatas: proposal.calldatas,
  // });

  const handleQueue = async () => {
    try {
      console.log("🧩 Normalized proposal before queue:", proposal);

      const txHash = await queueProposal(
        proposal.targets,
        proposal.values,
        proposal.calldatas,
        proposal.title || proposal.description
      );

      toast.success("✅ Proposal queued!\nTx: " + txHash);
    } catch (err) {
      toast.error("❌ Queue failed: " + err.message);
    }
  };

  const handleExecute = async () => {
    try {
      const txHash = await executeProposal(
        proposal.targets,
        proposal.values,
        proposal.calldatas,
        proposal.title || proposal.description
      );
      alert("🚀 Proposal executed!\nTx: " + txHash);
    } catch (err) {
      alert("❌ Execution failed: " + err.message);
    }
  };

  return (
    <div className="dao-proposal-card">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800">
              {proposal.title}
            </h3>
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(
                proposal.status
              )}`}
            >
              {proposal.status.charAt(0).toUpperCase() +
                proposal.status.slice(1)}
            </span>
          </div>

          <div className="flex items-center text-xs text-gray-500 mt-4">
            <Users size={12} className="mr-1" />
            <span>Proposed by : {getDisplayName(proposal.proposer)}</span>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>
      {/* 🔹 Status Bar goes here */}
      <ProposalStatusBar status={proposal.status} />

      {/* Voting Progress */}
      <VotingProgress
        votesFor={proposal.votesFor}
        votesAgainst={proposal.votesAgainst}
        totalVotes={proposal.totalVotes}
        quorum={proposal.quorum}
      />

      {/* Time Left */}
      <div className="flex items-center space-x-2 mt-4 mb-4">
        <Clock size={16} className="text-gray-500" />
        <span className="text-sm text-gray-600">
          {proposal.status === "executed"
            ? "Executed"
            : `Time left: ${proposal.timeLeft}`}
        </span>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-dao-200 pt-4 mt-4 space-y-3">
          <div>
            <h4 className="text-sm font-medium text-gray-800 mb-2">
              Proposed Changes:
            </h4>
            <div className="bg-white/50 rounded-md p-3 text-sm">
              {Object.entries(proposal.proposedChanges || {}).map(([key, value]) => (
                <div key={key} className="mb-2 last:mb-0">
                  <span className="font-medium capitalize">{key}:</span>
                  {typeof value === "object" ? (
                    <div className="ml-4 mt-1">
                      {value.current && (
                        <div>
                          Current:{" "}
                          <span className="text-gray-600">{value.current}</span>
                        </div>
                      )}
                      {value.proposed && (
                        <div>
                          Proposed:{" "}
                          <span className="text-dao-600 font-medium">
                            {value.proposed}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="ml-2 text-dao-600 font-medium">
                      {value}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {proposal.status === "succeeded" && (
        <button
          onClick={handleQueue}
          className="mt-3 px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          Queue Proposal
        </button>
      )}

      {proposal.status === "queued" && (
        <button
          onClick={handleExecute}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Execute Proposal
        </button>
      )}

      {/* Voting Buttons */}
      {canVote && !hasVoted && (
        <div className="flex space-x-3 mt-4">
          <button
            onClick={() => handleVote(true)}
            className="flex-1 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 transition-colors font-medium text-sm"
          >
            Vote For
          </button>
          <button
            onClick={() => handleVote(false)}
            className="flex-1 bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors font-medium text-sm"
          >
            Vote Against
          </button>
        </div>
      )}

      {hasVoted && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center text-blue-700 text-sm">
            <CheckCircle size={16} className="mr-2" />
            Thank you for voting! Your vote has been recorded.
          </div>
        </div>
      )}

      {!canVote && !hasVoted && proposal.status === "active" && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
          <div className="flex items-center text-gray-600 text-sm">
            <AlertCircle size={16} className="mr-2" />
            {userRole?.permissions?.includes("vote")
              ? "You have already voted on this proposal"
              : "You need voting permissions to participate"}
          </div>
        </div>
      )}
      {proposal.status === "executed" && (
        <>
          <button
            onClick={() => setShowModal(true)}
            className="w-full mt-5 bg-[#576A5E] text-white py-3 rounded-md font-medium transition"
          >
            Send to Marketplace
          </button>

          {showModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
              <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
                <h2 className="text-lg font-semibold mb-4 text-gray-800">
                  Send to Marketplace
                </h2>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Number of Shares
                    </label>
                    <input
                      type="number"
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      placeholder="Enter number of shares"
                      value={formData.noOfShares}
                      onChange={(e) =>
                        setFormData({ ...formData, noOfShares: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Value of a Share
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                      placeholder="Enter value of one share"
                      value={formData.valuePerShare}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          valuePerShare: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitForm}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
const UserRoleCard = ({ role, votingPower, className = "", onDelegate, yieldRequestAmount, setYieldRequestAmount, onRequestYield }) => {
  if (!role) return null;

  return (
    <div
      className={`bg-white rounded-lg p-4 border border-gray-300 ${className}`}
    >
      {/* Role Section */}
      <div className="space-y-1 mb-3">
        <div className="flex items-center gap-2 text-gray-600">
          {getRoleIcon(role.type)}
          <p className="text-xs font-medium">Your current role:</p>
        </div>
        <h3 className="text-sm font-medium text-gray-800">{role}</h3>
      </div>

      {/* Divider line */}
      <hr className="border-t border-gray-200 my-3" />

      {/* Balance Section */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-gray-600">
          <Wallet className="w-4 h-4 text-aqua-600" />
          <p className="text-xs font-medium">Token Balance:</p>
        </div>
        <span className="px-2 py-1 bg-aqua-100 text-aqua-700 text-xs rounded-md">
          {votingPower ?? 0} GT
        </span>
      </div>

      {/* Self-delegate button */}

      {/* Self-delegate button */}
      <button
        onClick={onDelegate}
        className="mt-3 w-full text-xs font-medium bg-dao-600 text-white py-1.5 rounded-md hover:bg-dao-700 transition"
      >
        Activate My Voting Power
      </button>

      {/* Request Yield Token — hidden for Admin, since Admin fulfills requests instead */}
      {role !== "Admin" && (
        <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
          <p className="text-xs font-medium text-gray-600">Request Yield Token</p>
          <input
            type="number"
            placeholder="Amount"
            value={yieldRequestAmount}
            onChange={(e) => setYieldRequestAmount(e.target.value)}
            className="w-full text-xs border border-gray-300 rounded-md px-2 py-1"
          />
          <button
            onClick={onRequestYield}
            className="w-full text-xs font-medium bg-purple-600 text-white py-1.5 rounded-md hover:bg-purple-700 transition"
          >
            Request Yield Token
          </button>
        </div>
      )}
    </div>
  );
};
const ProposalList = ({ userRole, onVote }) => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchAgro() {
      try {
        const agroData = await getAgroData("0");
        console.log(" Agro Data:", agroData);
      } catch (err) {
        console.error("Error fetching Agro data:", err);
      }
    }

    fetchAgro();
  }, []);

  useEffect(() => {
    const loadProposals = async () => {
      try {
        const data = await fetchProposalsFromDB();
        const mappedProposals = data.map((p) => ({
          ...p,
          status:
            typeof p.status === "number"
              ? [
                "created",
                "active",
                "canceled",
                "defeated",
                "succeeded",
                "queued",
                "expired",
                "executed",
              ][p.status] || "unknown"
              : p.status,
        }));

        setProposals(mappedProposals);
        console.log(proposals);
      } catch (err) {
        setError("Could not load proposals from blockchain");
      } finally {
        setLoading(false);
      }
    };
    loadProposals();
  }, []);

  const activeProposals = proposals.filter((p) => p.status === "active");
  const executedProposals = proposals.filter((p) => p.status === "executed");
  const otherProposals = proposals.filter(
    (p) => p.status !== "active" && p.status !== "executed"
  );

  if (loading)
    return (
      <div className="flex justify-center items-center py-10 text-gray-500 animate-pulse">
        Loading proposals...
      </div>
    );
  if (error)
    // Error message
    return (
      <div className="flex items-center gap-2 p-4 mb-4 text-sm text-red-700 border border-red-300 rounded-lg bg-red-50 shadow-sm">
        <svg
          className="w-5 h-5 text-red-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01M12 19c-3.866 0-7-3.134-7-7s3.134-7 
               7-7 7 3.134 7 7-3.134 7-7 7z"
          />
        </svg>
        <span className="font-medium">{error}</span>
      </div>
    );

  if (proposals.length === 0)
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-inner font-openSans animate-fadeIn">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">
          No Proposals Found
        </h2>

        <p className="text-gray-500 mb-4">
          Looks like there are no active or past proposals yet.
        </p>
      </div>
    );

  return (
    <div className="space-y-6">
      {activeProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold flex items-center text-gray-700 mb-4">
            <TrendingUp className="mr-2 text-green-600" size={20} />
            Active Proposals ({activeProposals.length})
          </h3>
          <div className="space-y-4">
            {activeProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userRole={userRole}
                onVote={onVote}
              />
            ))}
          </div>
        </div>
      )}

      {executedProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold flex items-center text-gray-700 mb-4">
            <TrendingUp className="mr-2 text-blue-600" size={20} />
            Executed Proposals ({executedProposals.length})
          </h3>
          <div className="space-y-4">
            {executedProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userRole={userRole}
                onVote={onVote}
              />
            ))}
          </div>
        </div>
      )}

      {otherProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold flex items-center text-gray-700 mb-4">
            <TrendingUp className="mr-2 text-gray-600" size={20} />
            Proposal History ({otherProposals.length})
          </h3>
          <div className="space-y-4">
            {otherProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                userRole={userRole}
                onVote={onVote}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const DAOActivityPanel = ({ onVote = () => { }, className = "" }) => {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [plant, setPlant] = useState("");
  const [fishType, setFishType] = useState("");
  const [noOfFish, setNoOfFish] = useState("");
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState(null);
  const [clickedRoles, setClickedRoles] = useState({});
  const [votingPower, setVotingPower] = useState(null);
  const [loadingRoles, setLoadingRoles] = useState({});
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [yieldRequestAmount, setYieldRequestAmount] = useState("");
  const [pendingYieldRequests, setPendingYieldRequests] = useState([]);
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get("http://localhost:8000/check-auth", {
          withCredentials: true,
        });

        if (res.status === 200 && res.data.role) {
          setUserRole(res.data.role);
          console.log("Fetched user role:", res.data.role);

          //  Fetch provided token status if Admin
          if (res.data.role === "Admin") {
            const statusRes = await axios.get(
              "http://localhost:8000/fetch-provided-status",
              {
                withCredentials: true,
              }
            );
            console.log(statusRes);

            const roles = {};
            statusRes.data.forEach((u) => {
              roles[u.userid] = u.tokenProvided;
            });
            setClickedRoles(roles);
            fetchPendingYieldRequests();
          }

          // ✅ Save wallet address to state
          if (res.data.walletAddress) {
            setWalletAddress(res.data.walletAddress);
            console.log("Wallet Address:", res.data.walletAddress);

            // Safely fetch voting power
            try {
              const { votes } = await checkVotingPower(res.data.walletAddress);
              // ✅ convert here
              const formattedVotes = ethers.formatUnits(votes, 18);

              setVotingPower(formattedVotes);
              console.log("Fetched voting power:", votes);
            } catch (err) {
              console.error("Error fetching voting power:", err);
              setVotingPower(null);
            }
          }
        } else {
          setUserRole(null);
          setVotingPower(null);
          setWalletAddress("");
        }
      } catch (err) {
        console.error(
          "Error checking auth:",
          err.response?.data || err.message
        );
        setUserRole(null);
        setVotingPower(null);
        setWalletAddress("");
      }
    };

    checkAuth();
  }, []);

  const handleProvideToken = async ({ name, id }) => {
    if (isProcessing) return; // block if another flow is already running
    setIsProcessing(true);
    try {
      setLoadingRoles((prev) => ({ ...prev, [id]: true }));

      const res = await axios.get("http://localhost:8000/fetch-tokenAmount", {
        params: { roleId: id },
        withCredentials: true,
      });

      const { recipientAddress, amount } = res.data;
      console.log("Recipient Address", recipientAddress, "Amount", amount);

      // await mintTokens(recipientAddress, amount);
      // toast.success(`✅ ${amount} tokens minted for ${name}`);

      // await delegateTokens(recipientAddress);
      // toast.success(`✅ ${amount} tokens minted & delegated to ${name}`);

      // const { votes } = await checkVotingPower(recipientAddress);
      // toast.success(
      //   `${amount} tokens minted & delegated. Voting power: ${votes}`
      // );
      await mintTokens(recipientAddress, amount);
      toast.success(`✅ ${amount} tokens minted for ${name}. They need to delegate their own votes to activate voting power.`);

      await axios.post(
        "http://localhost:8000/update-token-status",
        { roleId: id },
        { withCredentials: true }
      );
      setClickedRoles((prev) => ({ ...prev, [id]: true }));

      toast.success(`✅ Token status updated in backend`);
    } catch (err) {
      console.error("Error providing token:", err);
      toast.error(`Something went wrong while providing token`);
    } finally {
      setLoadingRoles((prev) => ({ ...prev, [id]: false }));
      setIsProcessing(false); // 👈 unlock for the next click
    }
  };

  const handleProvideFiveToken = async ({ name, id }) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      // Mint 5 tokens directly for the given role ID
      const recipientAddress = id;
      const amount = 5;

      await mintTokens(recipientAddress, amount);
      toast.success(`✅ ${amount} tokens minted for ${name}. They need to delegate their own votes to activate voting power.`);
    } catch (err) {
      console.error("Error providing 5 tokens:", err);
      toast.error("Something went wrong while providing 5 tokens");
    } finally {
      setLoadingRoles((prev) => ({ ...prev, [id]: false }));
      setIsProcessing(false);
    }
  };

  const handleSelfDelegate = async () => {          // 👈 NEW — paste this whole block
    try {
      await delegateTokens(walletAddress);
      const { votes } = await checkVotingPower(walletAddress);
      setVotingPower(ethers.formatUnits(votes, 18));
      toast.success(`✅ Your votes are now active! Voting power: ${ethers.formatUnits(votes, 18)}`);
    } catch (err) {
      console.error("Self-delegate failed:", err);
      toast.error("Failed to delegate your votes. Please try again.");
    }
  };

  const handleRequestYieldToken = async () => {
    if (!yieldRequestAmount || Number(yieldRequestAmount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await axios.post(
        "http://localhost:8000/yield-token/request",
        { roleId: walletAddress, amount: Number(yieldRequestAmount) },
        { withCredentials: true }
      );
      toast.success(`✅ Requested ${yieldRequestAmount} YieldToken. Waiting for Admin to approve.`);
      setYieldRequestAmount("");
    } catch (err) {
      console.error("Error requesting YieldToken:", err);
      toast.error("Failed to submit request");
    }
  };

  const fetchPendingYieldRequests = async () => {
    try {
      const res = await axios.get("http://localhost:8000/yield-token/pending-requests", {
        withCredentials: true,
      });
      setPendingYieldRequests(res.data);
    } catch (err) {
      console.error("Error fetching pending yield requests:", err);
    }
  };

  const handleProvideYieldToken = async (request) => {
    try {
      await mintYieldToken(request.userid, request.yieldTokenRequestAmount);
      toast.success(`✅ Provided ${request.yieldTokenRequestAmount} YieldToken to ${request.role}`);

      await axios.post(
        "http://localhost:8000/yield-token/fulfill",
        { roleId: request.userid },
        { withCredentials: true }
      );

      fetchPendingYieldRequests(); // refresh the list
    } catch (err) {
      console.error("Error providing YieldToken:", err);
      toast.error("Failed to provide YieldToken");
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <Vote className="mr-2 text-dao-600" size={24} />
          DAO Governance
        </h2>

          <div className="flex items-center gap-2">
          {userRole === "Developer" && (
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-[#4c8a70] hover:bg-[#114F11] text-white font-medium px-5 py-2 rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-700 transition duration-300"
            >
              <Vote size={18} className="text-white" />
              New Proposal
            </button>
          )}


          <UserRoleCard
            role={userRole ?? "Guest"}
            votingPower={votingPower}
            onDelegate={handleSelfDelegate}
            yieldRequestAmount={yieldRequestAmount}
            setYieldRequestAmount={setYieldRequestAmount}
            onRequestYield={handleRequestYieldToken}
          />
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed font-openSans inset-0 z-50 flex items-center justify-center  bg-black/30">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowModal(false)}
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-4">Create New Proposal</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);

                if (Number(amount) <= 0) {
                  setError("Enter an amount greater than 0");
                  return;
                }
                try {
                  const { proposalId, targets, values, calldatas } = await createProposal(
                    plant,
                    fishType,
                    noOfFish,
                    amount,
                    walletAddress,
                    title
                  );
                  toast.success(`Proposal stored on-chain! ID: ${proposalId}`);

                  // Save it to the backend too, so we don't have to scan the blockchain to list it
                  try {
                    await axios.post("http://localhost:8000/proposals/add", {
                      id: proposalId,
                      title,
                      amount: Number(amount),
                      plant,
                      fishType,
                      noOfFish: Number(noOfFish),
                      proposer: walletAddress,
                      targets,
                      values,
                      calldatas,
                    });
                  } catch (dbErr) {
                    console.error("⚠️ Proposal created on-chain but failed to save to backend:", dbErr);
                    toast.error("Proposal created on-chain, but list may not update until refresh.");
                  }

                  // reset form
                  setTitle("");
                  setAmount("");
                  setPlant("");
                  setFishType("");
                  setNoOfFish("");
                  setError("");
                  setShowModal(false);
                } catch (err) {
                  console.error("❌ Error:", err);
                  setError("Something went wrong");
                  toast.error("Something went wrong");
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Amout (In INR)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    setAmount(value);
                    if (Number(value) > 0) {
                      setError("");
                    }
                  }}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Plant</label>
                <input
                  type="text"
                  value={plant}
                  onChange={(e) => setPlant(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Fish Type
                </label>
                <input
                  type="text"
                  value={fishType}
                  onChange={(e) => setFishType(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  {" "}
                  Number of Fish
                </label>
                <input
                  type="number"
                  value={noOfFish}
                  onChange={(e) => setNoOfFish(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>

              {error && <p className="text-red-500 text-xs">{error}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  className={`px-4 py-2 rounded min-w-[90px] transition-colors duration-200 ${loading
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gray-400 hover:bg-gray-500 text-white"
                    }`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-4 py-2 rounded flex items-center justify-center min-w-[120px] transition-colors duration-200 ${loading
                      ? "bg-green-400 cursor-not-allowed"
                      : "bg-green-700 hover:bg-green-800"
                    } text-white`}
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 mr-2 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    "Submit"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔐 Admin Only Section */}
      {userRole === "Admin" && (
        <div className="bg-white border border-gray-300 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">
            Admin Controls
          </h3>

          <div className="grid gap-4">
            {[
              {
                name: "Developer",
                id: "0x89713757BC39b9Eb0fDA5da2978C45E86dbE2EE1",
              },
              { name: "Advisor", id: "0xc1C143084AC4E2C11CD8Db67D029F6dda3f2dDde" },
              { name: "KBA", id: "0x9fEe857c9D2649Fd2985ed2F1880A5EcC0aC096c" },
              { name: "DUK", id: "0x5fEDD78D828038cC0a7d99c2fa836bD0e2Ab8c20" },
            ].map(({ name, id }) => (
              <div
                key={name}
                className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm hover:shadow-md transition"
              >
                <span className="text-sm font-medium text-gray-700">
                  {name}
                </span>
                {!clickedRoles[id] ? (
                  <button
                    onClick={() => handleProvideToken({ name, id })}
                    // disabled={loadingRoles[id]}
                    disabled={loadingRoles[id] || isProcessing}
                    className={`px-4 py-1.5 text-xs font-medium rounded-lg text-white transition ${loadingRoles[id]
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-green-500 hover:bg-green-600"
                      }`}
                  >
                    {loadingRoles[id] ? (
                      <svg
                        className="animate-spin h-4 w-4 mx-auto text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                    ) : (
                      "Provide Governance Token"
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => handleProvideFiveToken({ name, id })}
                    disabled={isProcessing}
                    className={`px-4 py-1.5 text-xs font-medium rounded-lg text-white transition ${isProcessing
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-purple-500 hover:bg-purple-600"
                      }`}
                  >
                    Provide 5 Governance Token
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {userRole === "Admin" && pendingYieldRequests.length > 0 && (
        <div className="bg-white border border-gray-300 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">
            Pending Yield Token Requests
          </h3>
          <div className="grid gap-4">
            {pendingYieldRequests.map((request) => (
              <div
                key={request.userid}
                className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm hover:shadow-md transition"
              >
                <span className="text-sm font-medium text-gray-700">
                  {request.role} — requested {request.yieldTokenRequestAmount} YT
                </span>
                <button
                  onClick={() => handleProvideYieldToken(request)}
                  className="bg-purple-500 hover:bg-purple-600 px-4 py-1.5 text-xs font-medium rounded-lg text-white transition"
                >
                  Provide
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Proposals  */}
      <ProposalList userRole={userRole} onVote={onVote} />

      
    </div>
  );
};

export default DAOActivityPanel;
