import { Button, Typography, Box, Container, Avatar, Paper } from "@mui/material";
import { useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import InputField from "../Components/Form/InputField";
import { ErrorMessage } from "../Components/Form/ErrorMessage";
import { TransactionContext } from "../context/TransactionContext";
import { serverLink, isFaceRecognitionEnable } from "../Data/Variables";
import { ObjectGroupBy } from "../Data/Methods";
import axios from "axios";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import NetworkStatus from "../Components/NetworkStatus";
import VotingReceipt from "../Components/VotingReceipt";

const Login = () => {
  const location = useLocation();
  const { connectWallet, sendTransaction, getAllTransactions, checkNetwork } =
    useContext(TransactionContext);
  const [election, setElection] = useState({});
  const [showReceipt, setShowReceipt] = useState(false);
  const [voterData, setVoterData] = useState(null);
  const [candidateData, setCandidateData] = useState(null);
  const [validationError, setValidationError] = useState(null);

  console.log("Location state:", location);
  
  // Safely extract data from location state
  const data = location.state?.info;
  
  // Validate data on component mount
  useEffect(() => {
    if (!data) {
      console.error("No voting data found in location state");
      setValidationError("No voting data found");
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }
    
    // Validate required fields
    if (!data.election_id || !data.candidate_id || (!data.user_id && !data.user_username)) {
      console.error("Incomplete voting data:", data);
      setValidationError("Incomplete voting data");
      alert("Incomplete voting data. Please try voting again.");
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      return;
    }
    
    console.log("Voting data:", data);
  }, [data]);

  // Fetch election and candidate data
  useEffect(() => {
    if (!data || validationError) return;
    
    connectWallet();

    async function getData() {
      console.log("Fetching election and candidate data...", data);
      let link = `${serverLink}/api/auth/election/${data.election_id}`;
      try {
        let res = await axios.get(link);
        let election = res.data;
        setElection(election);
        console.log("Election data loaded:", election);
        
        // Fetch candidate data
        if (data.candidate_username) {
          let candidateRes = await axios.get(`${serverLink}/api/auth/candidate/${data.candidate_username}`);
          setCandidateData(candidateRes.data);
          console.log("Candidate data loaded:", candidateRes.data);
        } else {
          console.error("No candidate_username in data:", data);
        }
      } catch (error) {
        console.error("Error fetching election data:", error);
        console.error("Error details:", error.response?.data || error.message);
      }
    }
    getData();
    // eslint-disable-next-line
  }, [data, validationError]);

  // Show validation error screen
  if (validationError) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4
        }}
      >
        <Container maxWidth="xs">
          <Paper
            elevation={10}
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              p: 4,
              textAlign: "center"
            }}
          >
            <Typography variant="h6" sx={{ mb: 2, color: "#d32f2f" }}>
              {validationError}
            </Typography>
            <Typography variant="body2" sx={{ color: "#666" }}>
              Redirecting to elections...
            </Typography>
          </Paper>
        </Container>
      </Box>
    );
  }

  // If no data yet, show loading
  if (!data) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4
        }}
      >
        <Container maxWidth="xs">
          <Paper
            elevation={10}
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              p: 4,
              textAlign: "center"
            }}
          >
            <Typography variant="h6">Loading...</Typography>
          </Paper>
        </Container>
      </Box>
    );
  }

  const checkDuplicateVote = async (user_id) => {
    try {
      let transactions = await getAllTransactions();
      
      // Check if transactions exist
      if (!transactions || transactions.length === 0) {
        console.log("No transactions found");
        return; // No votes yet, so no duplicates
      }
      
      var electionGroup = ObjectGroupBy(transactions, "election_id");
      
      // Check if this election has any votes
      if (!electionGroup[election._id]) {
        console.log("No votes for this election yet");
        return; // No votes for this election yet
      }
      
      var candidate = ObjectGroupBy(electionGroup[election._id], "user_id");
      
      // Check if this user has voted
      if (candidate[user_id] && candidate[user_id].length > 0) {
        alert("You already Voted");
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Error checking duplicate vote:", error);
      // Don't block voting if duplicate check fails
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const password = e.target.password.value;
    const username = e.target.username.value;
    const tmp = {
      username,
      password,
    };

    try {
      let check = await axios.post(`${serverLink}/api/auth/login`, tmp);
      if (check.status === 202) {
        alert(check.data);
      } else if (check.status === 200 || check.status === 201) {
        // Ensure MetaMask is connected and on correct network
        console.log("Login successful, checking wallet connection...");
        
        // Always ensure wallet is connected before proceeding
        const walletConnection = await connectWallet();
        if (!walletConnection.valid) {
          alert(`Wallet Connection Failed: ${walletConnection.message}\n\nPlease:\n1. Install MetaMask\n2. Connect your wallet\n3. Switch to Sepolia Test Network`);
          return;
        }
        
        // Verify network one more time
        const networkCheck = await checkNetwork();
        if (!networkCheck.valid) {
          alert(`Network Error: ${networkCheck.message}`);
          return;
        }
        
        console.log("Wallet connected, checking for duplicate votes...");
        console.log("Transaction data:", {
          election_id: data.election_id,
          candidate_id: data.candidate_id,
          user_id: check.data._id,
          data: data,
          loginResponse: check.data
        });
        
        // Ensure we have user_id for the transaction
        let userId = check.data._id;
        if (!userId && data.user_id) {
          userId = data.user_id;
        }
        
        if (!userId) {
          alert("Unable to identify user for transaction. Please try again.");
          return;
        }
        
        // Check for duplicate vote
        await checkDuplicateVote(userId);
        
        console.log("Sending blockchain transaction...");
        
        // Send transaction with validated parameters
        const trans = await sendTransaction(
          data.election_id,
          data.candidate_id,
          userId
        );

        if (trans.valid) {
          console.log("Transaction successful:", trans.hash);
          
          // Send confirmation email
          try {
            await axios.post(`${serverLink}/api/auth/votingEmail`, { id: userId });
          } catch (emailError) {
            console.warn("Email notification failed:", emailError);
            // Don't fail the voting process if email fails
          }
          
          // Set voter and candidate data for receipt
          setVoterData(check.data);
          setShowReceipt(true);
        } else {
          alert(`Transaction Failed: ${trans.mess}\n\nPlease check:\n1. MetaMask is connected\n2. You have enough ETH for gas\n3. You're on Sepolia Test Network\n4. Try refreshing the page`);
        }
      }
    } catch (error) {
      console.error("Error during submission:", error);
      alert("An error occurred during the voting process. Please try again.\n\nError: " + (error.message || "Unknown error"));
    }
  };

  return (
    <>
      {showReceipt && voterData && candidateData && election.name && (
        <VotingReceipt
          voterData={voterData}
          candidateData={candidateData}
          electionName={election.name || "Election"}
          onClose={() => {
            setShowReceipt(false);
            window.location.href = "/";
          }}
        />
      )}
      
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4
        }}
      >
      <NetworkStatus />
      <Container maxWidth="xs">
        <Paper
          elevation={10}
          sx={{
            borderRadius: 3,
            overflow: "hidden"
          }}
        >
          {/* Header Section */}
          <Box
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              py: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: "white"
            }}
          >
            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor: "rgba(255, 255, 255, 0.2)",
                mb: 1.5
              }}
            >
              <HowToVoteIcon sx={{ fontSize: 35 }} />
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              Confirm Vote
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9, fontSize: "0.85rem" }}>
              Enter password to cast vote
            </Typography>
          </Box>

          {/* Form Section */}
          <Box sx={{ p: 3 }}>
            <form onSubmit={handleSubmit} method="POST">
              {/* Face Recognition Badge */}
              {isFaceRecognitionEnable && (
                <Box
                  sx={{
                    mb: 2,
                    p: 1.5,
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                    border: "2px solid #10b981",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5
                  }}
                >
                  <CheckCircleIcon sx={{ color: "#059669", fontSize: 24 }} />
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: "#065f46", display: "block" }}>
                      Face Verified
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#047857", fontSize: "0.75rem" }}>
                      Identity confirmed
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Voter Information Card */}
              <Box
                sx={{
                  mb: 2,
                  p: 2,
                  borderRadius: 2,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0"
                }}
              >
                <Typography variant="caption" sx={{ color: "#64748b", mb: 1.5, fontWeight: 600, display: "block" }}>
                  Voting Details
                </Typography>
                
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                  <PersonIcon sx={{ color: "#667eea", fontSize: 20 }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", fontSize: "0.7rem" }}>
                      Voter
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b", fontSize: "0.9rem" }}>
                      {data.user_username}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                  <HowToVoteIcon sx={{ color: "#667eea", fontSize: 20 }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", fontSize: "0.7rem" }}>
                      Candidate
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b", fontSize: "0.9rem" }}>
                      {data.candidate_username}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <LockIcon sx={{ color: "#667eea", fontSize: 20 }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", fontSize: "0.7rem" }}>
                      Election ID
                    </Typography>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        fontFamily: "monospace", 
                        color: "#1e293b",
                        fontSize: "0.75rem"
                      }}
                    >
                      {data.election_id.substring(0, 16)}...
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Password Input */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" sx={{ mb: 0.5, fontWeight: 600, color: "#334155", display: "block" }}>
                  Password
                </Typography>
                <InputField
                  label="Password"
                  name="password"
                  fullWidth={true}
                  type="password"
                  id="password"
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover fieldset": {
                        borderColor: "#667eea",
                      },
                    },
                  }}
                />
                <ErrorMessage />
              </Box>

              {/* Hidden Fields */}
              <input type="hidden" name="username" value={data.user_username} />
              <input type="hidden" name="election_id" value={data.election_id} />
              <input type="hidden" name="candidate_name" value={data.candidate_username} />

              {/* Submit Button */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  py: 1.2,
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.2)"
                  },
                  transition: "all 0.3s"
                }}
              >
                Cast Vote
              </Button>

              {/* Security Notice */}
            </form>
          </Box>
        </Paper>
      </Container>
    </Box>
    </>
  );
};

export default Login;
