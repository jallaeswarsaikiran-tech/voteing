import mongoose from "mongoose";

const VoteSchema = new mongoose.Schema({
  user_id: {
    type: String,
    required: true,
  },
  election_id: {
    type: String,
    required: true,
  },
  candidate_id: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  from: {
    type: String,
    default: "system",
  },
  receiver: {
    type: String,
    default: "system",
  },
});

// Compound index to ensure one vote per user per election
VoteSchema.index({ user_id: 1, election_id: 1 }, { unique: true });

const Vote = mongoose.model("Vote", VoteSchema);
export default Vote;
