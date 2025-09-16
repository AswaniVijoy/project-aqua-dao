import mongoose from "mongoose";

const proposalSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  plant: { type: String, required: true },
  fishType: { type: String, required: true },
  noOfFish: { type: Number, required: true },
  proposer: { type: String, required: true }, // later we can link with User
  status: { type: String, default: "executed" }, //Created | active | Successfull or Rejected | Que | executed 
  votesFor: { type: Number, default: 0 },
  votesAgainst: { type: Number, default: 0 },
  totalVotes: { type: Number, default: 0 },
  quorum: { type: Number, default: 10 },
  createdAt: { type: Date, default: Date.now }
});

const Proposal = mongoose.model("Proposal", proposalSchema);

export { Proposal };
