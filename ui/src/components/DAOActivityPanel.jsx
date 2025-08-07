import React, { useState } from 'react';
import { format } from 'date-fns';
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
  ChevronUp
} from 'lucide-react';

const getRoleIcon = (role) => {
  switch (role) {
    case 'admin':
      return <Shield size={16} className="text-red-500" />;
    case 'contributor':
      return <Edit3 size={16} className="text-blue-500" />;
    case 'viewer':
      return <Eye size={16} className="text-gray-500" />;
    default:
      return <Users size={16} className="text-gray-500" />;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'executed':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const VotingProgress = ({ votesFor, votesAgainst, totalVotes, quorum }) => {
  const forPercentage = totalVotes > 0 ? (votesFor / totalVotes) * 100 : 0;
  const againstPercentage = totalVotes > 0 ? (votesAgainst / totalVotes) * 100 : 0;
  const quorumPercentage = totalVotes > 0 ? (totalVotes / quorum) * 100 : 0;
  
  return (
    <div className="space-y-3">
      {/* Vote Distribution */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-green-600 font-medium">For: {votesFor}</span>
          <span className="text-red-600 font-medium">Against: {votesAgainst}</span>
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
          <span>{totalVotes} / {quorum} votes</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div 
            className={`h-1.5 rounded-full transition-all duration-300 ${
              quorumPercentage >= 100 ? 'bg-green-500' : 'bg-yellow-500'
            }`}
            style={{ width: `${Math.min(quorumPercentage, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

const ProposalCard = ({ proposal, userRole, onVote }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  
  const canVote = userRole?.permissions?.includes('vote') && 
                  proposal.status === 'active' && 
                  !hasVoted;

  const handleVote = (support) => {
    if (canVote) {
      onVote(proposal.id, support);
      setHasVoted(true);
    }
  };

  return (
    <div className="dao-proposal-card">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{proposal.title}</h3>
            <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(proposal.status)}`}>
              {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
            </span>
          </div>
          <p className="text-gray-600 text-sm mb-2">{proposal.description}</p>
          <div className="flex items-center text-xs text-gray-500">
            <Users size={12} className="mr-1" />
            <span>Proposed by {proposal.proposer}</span>
          </div>
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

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
          {proposal.status === 'executed' ? 'Executed' : `Time left: ${proposal.timeLeft}`}
        </span>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-dao-200 pt-4 mt-4 space-y-3">
          <div>
            <h4 className="text-sm font-medium text-gray-800 mb-2">Proposed Changes:</h4>
            <div className="bg-white/50 rounded-md p-3 text-sm">
              {Object.entries(proposal.proposedChanges).map(([key, value]) => (
                <div key={key} className="mb-2 last:mb-0">
                  <span className="font-medium capitalize">{key}:</span>
                  {typeof value === 'object' ? (
                    <div className="ml-4 mt-1">
                      {value.current && (
                        <div>Current: <span className="text-gray-600">{value.current}</span></div>
                      )}
                      {value.proposed && (
                        <div>Proposed: <span className="text-dao-600 font-medium">{value.proposed}</span></div>
                      )}
                    </div>
                  ) : (
                    <span className="ml-2 text-dao-600 font-medium">{value}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Voting Buttons */}
      {canVote && (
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

      {!canVote && !hasVoted && proposal.status === 'active' && (
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
          <div className="flex items-center text-gray-600 text-sm">
            <AlertCircle size={16} className="mr-2" />
            {userRole?.permissions?.includes('vote') 
              ? 'You have already voted on this proposal'
              : 'You need voting permissions to participate'
            }
          </div>
        </div>
      )}
    </div>
  );
};

const UserRoleCard = ({ role, className = '' }) => {
  if (!role) return null;

  return (
    <div className={`bg-white rounded-lg p-4 border border-gray-200 ${className}`}>
      <div className="flex items-center space-x-3 mb-3">
        {getRoleIcon(role.type)}
        <div>
          <h3 className="text-sm font-medium text-gray-800">{role.label}</h3>
          <p className="text-xs text-gray-500">Your current role</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <p className="text-xs text-gray-600">Permissions:</p>
        <div className="flex flex-wrap gap-1">
          {role.permissions.map((permission, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-aqua-100 text-aqua-700 text-xs rounded-md"
            >
              {permission.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const DAOActivityPanel = ({ 
  proposals = [], 
  userRole = null, 
  onVote = () => {},
  className = '' 
}) => {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] =useState('');
  const [amount, setAmount] = useState('');
  const [plant, setPlant] = useState('');
  const [fishType, setFishType] = useState('');
  const [noOfFish,setNoOfFish]=useState('');
  const [error, setError] = useState('');
  const activeProposals = proposals.filter(p => p.status === 'active');
  const otherProposals = proposals.filter(p => p.status !== 'active');

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <Vote className="mr-2 text-dao-600" size={24} />
          DAO Governance
        </h2>

        <div className="flex items-center gap-2">
        <button
  onClick={() => setShowModal(true)}
  className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium px-5 py-2 rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-700 transition duration-300"
>
  <Vote size={18} className="text-white"  />
  New Proposal
</button>

        <UserRoleCard role={userRole} />

        </div>
      </div>

       {/* Modal */}
       {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/30">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowModal(false)}
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-4">Create New Proposal</h3>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (Number(amount) <= 0) {
                  setError('Enter an amount greater than 0');
                  return;
                }
                setTitle('');
                setAmount('');
                setPlant('');
                setFishType('');
                setNoOfFish('')
                setError('');
                
                setShowModal(false);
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
                <label className="block text-sm font-medium mb-1">Amout (In INR)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => {
                    const value = e.target.value;
                    setAmount(value);
                    if (Number(value) > 0) {
                      setError('');
                    }
                  }}
                  className="w-full border rounded px-3 py-2"
                  required
                />
                 {error && (
          <p className="text-red-500 text-xs mt-1">{error}</p>
        )}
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
                <label className="block text-sm font-medium mb-1">Fish Type</label>
                <input
                  type="text"
                  value={fishType}
                  onChange={(e) => setFishType(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1"> Number of Fish</label>
                <input
                  type="number"
                  value={noOfFish}
                  onChange={(e) =>setNoOfFish(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
             
              
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded bg-gray-400 hover:bg-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-700"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Proposals */}
      {activeProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
            <TrendingUp className="mr-2 text-green-600" size={20} />
            Active Proposals ({activeProposals.length})
          </h3>
          <div className="space-y-4">
            {activeProposals.map(proposal => (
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

      {/* Other Proposals */}
      {otherProposals.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            {otherProposals.map(proposal => (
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

      {proposals.length === 0 && (
        <div className="text-center py-12">
          <Vote size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Proposals</h3>
          <p className="text-gray-500">Governance proposals will appear here when submitted.</p>
        </div>
      )}
    </div>
  );
};

export default DAOActivityPanel;
