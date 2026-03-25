import Mongoose from "mongoose";

const UserSchema = new Mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      min: 3,
      max: 20,
      unique: true,
    },
    fname: {
      type: String,
      min: 3,
      max: 20,
    },
    lname: {
      type: String,
      min: 3,
      max: 20,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      max: 50,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
      minLength: 10,
      maxLength: 10,
    },
    location: {
      type: String,
      required: true,
    },
    // New fields for enhanced voter security
    voterId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    // Election registration
    registeredElections: [{
      electionId: String,
      registeredAt: {
        type: Date,
        default: Date.now
      }
    }],
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    // Registration approval system
    registrationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedBy: {
      type: String,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    emailverified: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
      default:
        "https://firebasestorage.googleapis.com/v0/b/luxuryhub-3b0f6.appspot.com/o/Site%20Images%2Fprofile.png?alt=media&token=6f94d26d-315c-478b-9892-67fda99d2cd6",
    },
    isAdmin: {
      type: Boolean,
      default: 0,
    },
    // Security fields
    lastLogin: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    accountLocked: {
      type: Boolean,
      default: false,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for faster queries
UserSchema.index({ registrationStatus: 1 });
UserSchema.index({ voterId: 1 });

const User = Mongoose.model("User", UserSchema);
export default User;
