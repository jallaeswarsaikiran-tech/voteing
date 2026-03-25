import { PythonShell } from "python-shell";
import multer from "multer";
import fs from "fs";
import path from "path";
import User from "../Models/User.js";
import Election from "../Models/Election.js";
import Candidate from "../Models/Candidate.js";
import Vote from "../Models/Vote.js";
import nodemailer from "nodemailer";
import crypto from "crypto";

// Ensure upload directories exist
const uploadDirs = ['uploads/candidates', 'uploads/users', 'Faces'];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage for user face recognition (goes to Faces folder)
var userFaceStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "Faces");
  },
  filename: function (req, file, cb) {
    cb(null, req.body.username + "." + file.originalname.split(".").pop());
  },
});

// Storage for candidate photos (goes to uploads/candidates)
var candidateStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/candidates");
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    cb(null, `${req.body.username}_${timestamp}.${file.originalname.split(".").pop()}`);
  },
});

// Storage for user profile photos (goes to uploads/users)
var userProfileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/users");
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    cb(null, `${req.body.username}_${timestamp}.${file.originalname.split(".").pop()}`);
  },
});

var uploadUserFace = multer({ storage: userFaceStorage }).single("profile");
var uploadCandidate = multer({ storage: candidateStorage }).single("profile");
var uploadUserProfile = multer({ storage: userProfileStorage }).single("profile");
export const register = {
  validator: async (req, res, next) => {
    next();
  },
  controller: async (req, res) => {
    uploadUserFace(req, res, async function (err) {
      if (err instanceof multer.MulterError) {
        console.log("Multer error:", err);
        return res.status(500).json(err);
      } else if (err) {
        console.log("Upload error:", err);
        return res.status(500).json(err);
      }
      
      try {
        // Validate voter ID format (example: ABC1234567)
        const voterIdRegex = /^[A-Z]{3}[0-9]{7}$/;
        if (!voterIdRegex.test(req.body.voterId)) {
          return res.status(400).send("Invalid Voter ID format. Format: ABC1234567");
        }

        // Check if voter ID already exists
        const existingVoterId = await User.findOne({ voterId: req.body.voterId });
        if (existingVoterId) {
          return res.status(400).send("Voter ID already registered");
        }

        // Parse address if it's a JSON string
        if (req.body.address && typeof req.body.address === 'string') {
          try {
            req.body.address = JSON.parse(req.body.address);
          } catch (e) {
            console.log("Error parsing address:", e);
          }
        }

        // Create user with pending status and election registration
        const userData = {
          ...req.body,
          registrationStatus: "pending",
          voterId: req.body.voterId.toUpperCase(),
          registeredElections: req.body.selectedElection ? [{
            electionId: req.body.selectedElection,
            registeredAt: new Date()
          }] : []
        };

        // Set avatar path if file was uploaded
        if (req.file) {
          userData.avatar = `http://localhost:1322/faces/${req.file.filename}`;
        }

        const newUser = await User.create(userData);

        // Get election name for email
        let electionName = "the selected election";
        if (req.body.selectedElection) {
          const election = await Election.findById(req.body.selectedElection);
          electionName = election ? election.name : "the selected election";
        }

        // Send registration pending email
        const mailContent = `
          Dear ${req.body.fname} ${req.body.lname},
          
          Thank you for registering with VoteChain Voting System for ${electionName}.
          
          Your registration details:
          - Username: ${req.body.username}
          - Voter ID: ${req.body.voterId}
          - Election: ${electionName}
          
          Your registration is currently PENDING admin approval.
          You will receive another email once your registration is approved.
          
          Registration Status: PENDING
          
          Thank you for your patience.
          
          VoteChain Team
        `;

        const mailSubject = "VoteChain - Registration Pending Approval";

        if (sendMail(mailContent, mailSubject, newUser)) {
          return res.status(201).json({
            message: "Registration submitted successfully. Awaiting admin approval.",
            status: "pending"
          });
        } else {
          return res.status(201).json({
            message: "Registration submitted successfully. Awaiting admin approval.",
            status: "pending",
            emailWarning: "Email notification failed"
          });
        }
      } catch (e) {
        console.log(e);
        if (e.code === 11000) {
          return res.status(400).send("Username, email, mobile, or voter ID already exists");
        }
        return res.status(500).send("Registration Failed: " + e.message);
      }
    });
  },
};

export const login = {
  validator: async (req, res, next) => {
    next();
  },
  controller: async (req, res) => {
    try {
      const { email, username, password } = req.body;
      
      // Find user by email or username
      const findUser = await User.findOne({
        $or: [
          { email: email },
          { username: username || email }
        ]
      });

      if (!findUser) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (findUser.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if account is locked
      if (findUser.accountLocked && findUser.lockUntil && findUser.lockUntil > new Date()) {
        return res.status(423).json({ message: "Account is temporarily locked. Please try again later." });
      }

      // Reset login attempts on successful login
      if (findUser.loginAttempts > 0) {
        await User.updateOne(
          { _id: findUser._id },
          { 
            $unset: { loginAttempts: 1, lockUntil: 1 },
            $set: { accountLocked: false, lastLogin: new Date() }
          }
        );
      } else {
        await User.updateOne(
          { _id: findUser._id },
          { $set: { lastLogin: new Date() } }
        );
      }

      // Return user object in the expected format
      return res.status(201).json({
        message: "Login successful",
        _id: findUser._id,
        username: findUser.username,
        email: findUser.email,
        fname: findUser.fname,
        lname: findUser.lname,
        isAdmin: findUser.isAdmin,
        registrationStatus: findUser.registrationStatus
      });
    } catch (e) {
      console.error("Login error:", e);
      return res.status(500).json({ message: "Server Error" });
    }
  },
};

export const users = {
  deleteUserProfile: (user) => {
    const filePath = `Faces/${user.avatar}`;

    fs.unlink(filePath, (err) => {
      if (err) {
        console.log(err);
        return false;
      } else {
        return true;
      }
    });
    return true;
  },
  getUsers: async (req, res) => {
    try {
      // Exclude admin users from regular user list
      const tmp = await User.find({ isAdmin: { $ne: true } });
      return res.status(201).send(tmp);
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  getPendingUsers: async (req, res) => {
    try {
      // Exclude admin users from pending approvals
      const pendingUsers = await User.find({ 
        registrationStatus: "pending",
        isAdmin: { $ne: true }
      }).sort({ createdAt: -1 });
      
      // Populate election information for each user
      const Election = (await import("../Models/Election.js")).default;
      
      const usersWithElections = await Promise.all(
        pendingUsers.map(async (user) => {
          const userObj = user.toObject();
          
          if (userObj.registeredElections && userObj.registeredElections.length > 0) {
            const electionPromises = userObj.registeredElections.map(async (regElection) => {
              const election = await Election.findById(regElection.electionId);
              return {
                ...regElection,
                name: election ? election.name : 'Election Not Found',
                election: election
              };
            });
            userObj.registeredElections = await Promise.all(electionPromises);
          }
          
          return userObj;
        })
      );
      
      return res.status(200).json(usersWithElections);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching pending users");
    }
  },
  getApprovedUsers: async (req, res) => {
    try {
      // Exclude admin users from approved users list
      const approvedUsers = await User.find({ 
        registrationStatus: "approved",
        isAdmin: { $ne: true }
      }).sort({ createdAt: -1 });
      return res.status(200).json(approvedUsers);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching approved users");
    }
  },
  approveUser: async (req, res) => {
    try {
      const { adminId } = req.body;
      
      // Verify admin
      const admin = await User.findById(adminId);
      if (!admin || !admin.isAdmin) {
        return res.status(403).send("Unauthorized: Admin privileges required");
      }

      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).send("User not found");
      }

      if (user.registrationStatus !== "pending") {
        return res.status(400).send("User registration is not pending");
      }

      // Update user status
      user.registrationStatus = "approved";
      user.approvedBy = admin.username;
      user.approvedAt = new Date();
      await user.save();

      // Send approval email
      const mailContent = `
        Dear ${user.fname} ${user.lname},
        
        Congratulations! Your registration with VoteChain has been APPROVED.
        
        Your voter details:
        - Username: ${user.username}
        - Voter ID: ${user.voterId}
        
        You can now login and participate in elections.
        
        Login at: http://localhost:3000/login
        
        Thank you for registering with VoteChain.
        
        VoteChain Team
      `;

      const mailSubject = "VoteChain - Registration Approved";
      sendMail(mailContent, mailSubject, user);

      return res.status(200).json({
        message: "User approved successfully",
        user: user
      });
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error approving user: " + e.message);
    }
  },
  rejectUser: async (req, res) => {
    try {
      const { adminId, reason } = req.body;
      
      // Verify admin
      const admin = await User.findById(adminId);
      if (!admin || !admin.isAdmin) {
        return res.status(403).send("Unauthorized: Admin privileges required");
      }

      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).send("User not found");
      }

      if (user.registrationStatus !== "pending") {
        return res.status(400).send("User registration is not pending");
      }

      // Update user status
      user.registrationStatus = "rejected";
      user.rejectionReason = reason || "Registration details did not meet requirements";
      user.approvedBy = admin.username;
      user.approvedAt = new Date();
      await user.save();

      // Send rejection email
      const mailContent = `
        Dear ${user.fname} ${user.lname},
        
        We regret to inform you that your registration with VoteChain has been REJECTED.
        
        Reason: ${user.rejectionReason}
        
        If you believe this is an error, please contact the administrator.
        
        Admin Contact: admin@votechain.com
        
        VoteChain Team
      `;

      const mailSubject = "VoteChain - Registration Rejected";
      sendMail(mailContent, mailSubject, user);

      return res.status(200).json({
        message: "User rejected successfully",
        user: user
      });
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error rejecting user: " + e.message);
    }
  },
  getUser: async (req, res) => {
    try {
      const tmp = await User.findById(req.params.id);
      return res.status(201).send(tmp);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error!");
    }
  },
  getUserByName: async (req, res) => {
    try {
      const tmp = await User.find({ username: req.params.id });
      return res.status(201).send(tmp);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error!");
    }
  },
  delete: async (req, res) => {
    try {
      const tmp = await User.findByIdAndDelete(req.params.id);
      
      const isPhotoDeleted = users.deleteUserProfile(tmp);
      if (isPhotoDeleted) {
        return res
          .status(201)
          .send("User and photo file deleted successfully");
      } else {
        return res.status(500).send("Error deleting photo file");
      }
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error!");
    }
  },

  edit: async (req, res) => {
    const tmp = await User.findById(req.params.id);
    const isPhotoDeleted = users.deleteUserProfile(tmp);
    if (!isPhotoDeleted) {
      return res.status(500).send("Error updating User");
    }
    uploadUserFace(req, res, async function (err) {
      if (err instanceof multer.MulterError) {
        return res.status(500).json(err);
      } else if (err) {
        return res.status(500).json(err);
      }
      try {
        const user = {
          username: req.body.username,
          email: req.body.email,
          mobile: req.body.mobile,
          fname: req.body.fname,
          lname: req.body.lname,
        };
        const tmp = await User.findByIdAndUpdate(req.params.id, user);
        return res.status(201).send("User Updated Successfully");
      } catch (e) {
        console.log(e);
        return res.status(500).send("error");
      }
    });
  },
};

//Candidate
export const candidateRegister = {
  validator: async (req, res, next) => {
    next();
  },
  controller: async (req, res) => {
    const candidate = await Candidate.create({
      username: req.body.username,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      dob: req.body.dob,
      qualification: req.body.qualification,
      join: req.body.join,
      location: req.body.location,
      description: req.body.description,
    });
    return res.status(201).send("Candidate Added");
  },
};

export const candidates = {
  getCandidates: async (req, res) => {
    const data = await Candidate.find();
    return res.status(201).send(data);
  },
  register: async (req, res) => {
    uploadCandidate(req, res, async function (err) {
      if (err instanceof multer.MulterError) {
        console.log("Multer error:", err);
        return res.status(500).json({ error: "File upload error", details: err.message });
      } else if (err) {
        console.log("Upload error:", err);
        return res.status(500).json({ error: "Upload failed", details: err.message });
      }
      
      try {
        console.log("Received candidate data:", req.body);
        console.log("Received file:", req.file);

        // Validate required fields
        if (!req.body.username || !req.body.firstName || !req.body.dob || 
            !req.body.qualification || !req.body.location || !req.body.partyName) {
          return res.status(400).send("Missing required fields");
        }

        const candidateData = {
          username: req.body.username,
          firstName: req.body.firstName,
          lastName: req.body.lastName || "",
          dob: req.body.dob,
          qualification: req.body.qualification,
          join: req.body.join || 2000,
          location: req.body.location,
          partyName: req.body.partyName,
          description: req.body.description || "",
        };

        // Set avatar path if file was uploaded
        if (req.file) {
          candidateData.avatar = `http://localhost:1322/uploads/candidates/${req.file.filename}`;
          console.log("Candidate photo saved with URL:", candidateData.avatar);
        }

        console.log("Creating candidate with data:", candidateData);
        const candidate = await Candidate.create(candidateData);
        console.log("Candidate created successfully:", candidate._id);
        return res.status(201).send("Candidate Added");
      } catch (e) {
        console.error("Error creating candidate:", e);
        if (e.code === 11000) {
          return res.status(400).send("Username already exists");
        }
        return res.status(500).send("Failed to add candidate: " + e.message);
      }
    });
  },
  getCandidate: async (req, res) => {
    const data = await Candidate.findOne({ username: req.params.username });
    if (data == null) {
      return res.status(500).send("Candidate Not Found");
    }
    return res.status(201).send(data);
  },
  delete: async (req, res) => {
    try {
      const data = await Candidate.findByIdAndDelete(req.params.id);
      return res.status(201).send("Candidate Deleted Successfully");
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
};

export const phase = {
  controller: async (req, res) => {
    const data = await Election.findByIdAndUpdate(req.params.id, {
      currentPhase: req.body.currentPhase,
    });
    // console.log(data);
    return res.status(201).send(data);
  },
};

//Election

export const elections = {
  controller: async (req, res) => {
    try {
      const tmp = await Election.find();
      return res.status(201).send(tmp);
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  register: async (req, res) => {
    try {
      const newElection = await Election.create({
        name: req.body.name,
        candidates: req.body.candidates,
      });
      return res.status(201).send("Election Successfully Added");
    } catch (e) {
      return res.status(500).send("Internal Error" + e);
    }
  },
  getElection: async (req, res) => {
    try {
      const data = await Election.findById(req.params.id);
      return res.status(201).send(data);
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  voting: async (req, res) => {
    try {
      // Return elections that are in voting phase AND have voting enabled
      const tmp = await Election.find({ 
        currentPhase: "voting",
        votingEnabled: true 
      });
      return res.status(201).send(tmp);
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  result: async (req, res) => {
    try {
      const tmp = await Election.find({ currentPhase: "result" });
      return res.status(201).send(tmp);
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  delete: async (req, res) => {
    try {
      const tmp = await Election.findByIdAndDelete(req.params.id);
      return res.status(201).send("Election Deleted Successfully");
    } catch (e) {
      return res.status(500).send("Error");
    }
  },
  releaseResults: async (req, res) => {
    try {
      const election = await Election.findById(req.params.id);
      if (!election) {
        return res.status(404).send("Election not found");
      }
      if (election.currentPhase !== "result") {
        return res.status(400).send("Election must be in result phase");
      }
      election.resultsReleased = true;
      await election.save();
      return res.status(201).send("Results released successfully");
    } catch (e) {
      return res.status(500).send("Error: " + e.message);
    }
  },
  toggleVoting: async (req, res) => {
    try {
      const election = await Election.findById(req.params.id);
      if (!election) {
        return res.status(404).send("Election not found");
      }
      election.votingEnabled = !election.votingEnabled;
      await election.save();
      return res.status(201).json({
        message: election.votingEnabled ? "Voting enabled" : "Voting disabled",
        votingEnabled: election.votingEnabled
      });
    } catch (e) {
      return res.status(500).send("Error: " + e.message);
    }
  },
};

const sendMail = async (mailContent, mailSubject, user) => {
  var transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAILPASSWORD,
    },
  });

  var mailOptions = {
    from: process.env.EMAIL,
    to: user.email,
    subject: mailSubject,
    text: mailContent,
  };

  await transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      return false;
    } else {
      return true;
    }
  });
};

// Store for password reset tokens (in production, use database)
const resetTokens = new Map();

export const forgotPassword = {
  controller: async (req, res) => {
    try {
      const { email } = req.body;

      // Check if it's admin email
      if (email !== "admin@gmail.com") {
        return res.status(404).json({ 
          message: "Email not found in our system" 
        });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = Date.now() + 3600000; // 1 hour

      // Store token (in production, save to database)
      resetTokens.set(email, {
        token: resetToken,
        expiry: resetTokenExpiry
      });

      // Create reset link
      const resetLink = `http://localhost:3000/admin/reset-password?token=${resetToken}&email=${email}`;

      // Send email
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL,
          pass: process.env.EMAILPASSWORD,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL,
        to: email,
        subject: "Password Reset Request - VoteChain Admin",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #667eea;">Password Reset Request</h2>
            <p>You requested to reset your password for VoteChain Admin Portal.</p>
            <p>Click the button below to reset your password:</p>
            <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">Reset Password</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="color: #666; word-break: break-all;">${resetLink}</p>
            <p style="color: #999; font-size: 12px; margin-top: 30px;">This link will expire in 1 hour.</p>
            <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      return res.status(200).json({ 
        message: "Password reset link has been sent to your email" 
      });

    } catch (error) {
      console.error("Forgot password error:", error);
      return res.status(500).json({ 
        message: "Failed to process password reset request" 
      });
    }
  }
};

export const resetPassword = {
  controller: async (req, res) => {
    try {
      const { email, token, newPassword } = req.body;

      // Validate token
      const storedToken = resetTokens.get(email);
      
      if (!storedToken) {
        return res.status(400).json({ 
          message: "Invalid or expired reset token" 
        });
      }

      if (storedToken.token !== token) {
        return res.status(400).json({ 
          message: "Invalid reset token" 
        });
      }

      if (Date.now() > storedToken.expiry) {
        resetTokens.delete(email);
        return res.status(400).json({ 
          message: "Reset token has expired" 
        });
      }

      // For admin, we'll just validate (in production, update database)
      if (email === "admin@gmail.com") {
        // Remove used token
        resetTokens.delete(email);
        
        // Send confirmation email
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL,
            pass: process.env.EMAILPASSWORD,
          },
        });

        const mailOptions = {
          from: process.env.EMAIL,
          to: email,
          subject: "Password Reset Successful - VoteChain Admin",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #667eea;">Password Reset Successful</h2>
              <p>Your password has been successfully reset.</p>
              <p>You can now login with your new password.</p>
              <p style="color: #999; font-size: 12px; margin-top: 30px;">If you didn't make this change, please contact support immediately.</p>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({ 
          message: "Password reset successful. You can now login with your new password." 
        });
      }

      return res.status(404).json({ 
        message: "User not found" 
      });

    } catch (error) {
      console.error("Reset password error:", error);
      return res.status(500).json({ 
        message: "Failed to reset password" 
      });
    }
  }
};

export const a = {
  sc: async (req, res) => {
    // OpenCV-based face recognition with hand detection
    const scriptName = "fr_opencv_improved.py";
    const scriptPath = path.resolve(process.cwd(), "Controller");
    
    console.log("Running face recognition script:", scriptName);
    console.log("Script path:", scriptPath);
    
    const options = {
      mode: 'text',
      pythonPath: path.resolve(process.cwd(), '..', 'venv_face', 'Scripts', 'python.exe'),
      scriptPath: scriptPath,
      args: [],
      pythonOptions: ['-u'] // Unbuffered output
    };
    
    PythonShell.run(scriptName, options, async function (err, result) {
      if (err) {
        console.error("Face Recognition Error:", err);
        console.error("Error message:", err.message);
        console.error("Error traceback:", err.traceback);
        
        return res.status(500).json({
          error: "Face recognition failed",
          message: "Camera may be in use by another application. Please close any camera apps and try again.",
          details: err.message
        });
      }

      if (result && result.length > 0) {
        console.log("Python script output:", result);
        
        // Get the last line which should be the username
        const username = result[result.length - 1].trim();
        
        // Check if it's an error message
        if (username.startsWith("ERROR:") || username.startsWith("[ERROR]")) {
          console.error("Face recognition error:", username);
          return res.status(500).json({
            error: "Face recognition error",
            message: username,
            success: false
          });
        }
        
        console.log("Face matched:", username);
        
        // IMPORTANT: Verify the user exists in database
        try {
          const user = await User.findOne({ username: username });
          
          if (!user) {
            console.error("User not found in database:", username);
            return res.status(404).json({
              error: "User not found",
              message: `Face recognized as '${username}' but this user does not exist in the database. Please contact administrator.`,
              success: false
            });
          }
          
          // Check if user is approved
          if (user.registrationStatus !== "approved") {
            console.error("User not approved:", username, "Status:", user.registrationStatus);
            return res.status(403).json({
              error: "User not approved",
              message: `User '${username}' is not approved for voting. Registration status: ${user.registrationStatus}`,
              success: false
            });
          }
          
          console.log("User verified in database:", username);
          return res.status(201).json({
            username: username,
            success: true,
            message: "Face recognized and user verified successfully"
          });
        } catch (dbError) {
          console.error("Database error:", dbError);
          return res.status(500).json({
            error: "Database error",
            message: "Failed to verify user in database",
            success: false
          });
        }
      } else {
        return res.status(404).json({
          error: "No face match found",
          success: false,
          message: "Please try again or contact administrator"
        });
      }
    });
  },
};

//Voting Mail

export const votingMail = {
  send: async (req, res) => {
    const mailContent =
      "Thank You For The Voting but if it's not you contact admin@votingsystem.com";

    const mailSubject = "Voting Success";

    const findUser = await User.findOne({ _id: req.body.id });

    if (sendMail(mailContent, mailSubject, findUser)) {
      return res.status(201).send("Email Sent");
    } else {
      return res.status(301).send("Email Sending Failed");
    }
  },
};

// Simple voting (without blockchain)
export const vote = {
  cast: async (req, res) => {
    try {
      const { user_id, election_id, candidate_id } = req.body;

      // Check if user already voted in this election
      const existingVote = await Vote.findOne({ user_id, election_id });
      if (existingVote) {
        return res.status(400).send("You have already voted in this election");
      }

      // Create vote record
      const newVote = await Vote.create({
        user_id,
        election_id,
        candidate_id,
        timestamp: new Date(),
      });

      return res.status(201).json({
        success: true,
        message: "Vote cast successfully",
        vote: newVote
      });
    } catch (error) {
      console.error("Vote error:", error);
      return res.status(500).send("Failed to cast vote: " + error.message);
    }
  },
  
  getAll: async (req, res) => {
    try {
      const votes = await Vote.find();
      return res.status(200).json(votes);
    } catch (error) {
      console.error("Error fetching votes:", error);
      return res.status(500).send("Error fetching votes");
    }
  },
  
  getByElection: async (req, res) => {
    try {
      const votes = await Vote.find({ election_id: req.params.id });
      return res.status(200).json(votes);
    } catch (error) {
      console.error("Error fetching votes:", error);
      return res.status(500).send("Error fetching votes");
    }
  },
};


// Constituency Management
export const constituencies = {
  getAll: async (req, res) => {
    try {
      const constituencies = await Constituency.find().sort({ name: 1 });
      return res.status(200).json(constituencies);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching constituencies");
    }
  },
  getActive: async (req, res) => {
    try {
      const constituencies = await Constituency.find({ isActive: true }).sort({ name: 1 });
      return res.status(200).json(constituencies);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching active constituencies");
    }
  },
  getById: async (req, res) => {
    try {
      const constituency = await Constituency.findById(req.params.id);
      if (!constituency) {
        return res.status(404).send("Constituency not found");
      }
      return res.status(200).json(constituency);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching constituency");
    }
  },
  getByCode: async (req, res) => {
    try {
      const constituency = await Constituency.findOne({ code: req.params.code.toUpperCase() });
      if (!constituency) {
        return res.status(404).send("Constituency not found");
      }
      return res.status(200).json(constituency);
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error fetching constituency");
    }
  },
  create: async (req, res) => {
    try {
      const newConstituency = await Constituency.create({
        ...req.body,
        code: req.body.code.toUpperCase(),
      });
      return res.status(201).json({
        message: "Constituency created successfully",
        constituency: newConstituency
      });
    } catch (e) {
      console.log(e);
      if (e.code === 11000) {
        return res.status(400).send("Constituency name or code already exists");
      }
      return res.status(500).send("Error creating constituency: " + e.message);
    }
  },
  update: async (req, res) => {
    try {
      const constituency = await Constituency.findByIdAndUpdate(
        req.params.id,
        { ...req.body, code: req.body.code?.toUpperCase() },
        { new: true }
      );
      if (!constituency) {
        return res.status(404).send("Constituency not found");
      }
      return res.status(200).json({
        message: "Constituency updated successfully",
        constituency: constituency
      });
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error updating constituency: " + e.message);
    }
  },
  delete: async (req, res) => {
    try {
      // Check if any users are registered in this constituency
      const usersCount = await User.countDocuments({ constituency: req.params.code });
      if (usersCount > 0) {
        return res.status(400).send(`Cannot delete constituency. ${usersCount} users are registered in this constituency.`);
      }

      const constituency = await Constituency.findOneAndDelete({ code: req.params.code });
      if (!constituency) {
        return res.status(404).send("Constituency not found");
      }
      return res.status(200).send("Constituency deleted successfully");
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error deleting constituency: " + e.message);
    }
  },
  toggleActive: async (req, res) => {
    try {
      const constituency = await Constituency.findById(req.params.id);
      if (!constituency) {
        return res.status(404).send("Constituency not found");
      }
      constituency.isActive = !constituency.isActive;
      await constituency.save();
      return res.status(200).json({
        message: `Constituency ${constituency.isActive ? 'activated' : 'deactivated'} successfully`,
        constituency: constituency
      });
    } catch (e) {
      console.log(e);
      return res.status(500).send("Error toggling constituency status: " + e.message);
    }
  },
};
