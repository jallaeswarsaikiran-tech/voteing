import mongoose from "mongoose";

const ElectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  candidates: {
    type: Array,
    required: true,
  },
  currentPhase: {
    type: String,
    default: "init", //init, registration, voting, result
  },
  resultsReleased: {
    type: Boolean,
    default: false,
  },
  votingEnabled: {
    type: Boolean,
    default: false, // Admin must enable voting
  },
});

const Election = mongoose.model("Election", ElectionSchema);
export default Election;
