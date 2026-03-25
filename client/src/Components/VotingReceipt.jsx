import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Avatar, Divider, Button } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { stringToColor, stringToAv, getAvatarUrl } from "../Data/Methods";

const VotingReceipt = ({ voterData, candidateData, electionName, onClose }) => {
  const currentDate = new Date().toLocaleString();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // Start countdown
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onClose(); // Auto-close after 5 seconds
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup on unmount
    return () => clearInterval(timer);
  }, [onClose]);

  // Validate required data AFTER hooks
  if (!voterData || !candidateData) {
    console.error("VotingReceipt: Missing required data", { voterData, candidateData });
    return null;
  }

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: 2
      }}
      onClick={onClose}
    >
      <Paper
        elevation={24}
        sx={{
          maxWidth: { xs: '95%', sm: 500 },
          width: "100%",
          maxHeight: { xs: '90vh', sm: '95vh' },
          overflowY: 'auto',
          borderRadius: 3,
          overflow: "hidden",
          animation: "slideIn 0.3s ease-out",
          margin: { xs: 1, sm: 2 }
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            py: { xs: 2, sm: 3 },
            textAlign: "center",
            color: "white"
          }}
        >
          <CheckCircleIcon sx={{ fontSize: { xs: 50, sm: 60 }, mb: 1 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
            Vote Cast Successfully!
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.875rem', sm: '1rem' }, px: 2 }}>
            Your vote has been recorded on the blockchain
          </Typography>
          
          {/* Countdown Timer */}
          <Box
            sx={{
              mt: 2,
              display: "inline-block",
              px: 2,
              py: 0.5,
              borderRadius: 2,
              background: "rgba(255, 255, 255, 0.2)",
              border: "1px solid rgba(255, 255, 255, 0.3)"
            }}
          >
            <Typography variant="caption" sx={{ color: "white", fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              Auto-closing in {countdown}s
            </Typography>
          </Box>
        </Box>

        {/* Receipt Content */}
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              fontWeight: 600,
              color: "#1e293b",
              textAlign: "center",
              fontSize: { xs: '1.1rem', sm: '1.25rem' }
            }}
          >
            Voting Receipt
          </Typography>

          {/* Election Name */}
          <Box
            sx={{
              mb: 2,
              p: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: "#f0f9ff",
              border: "1px solid #bae6fd"
            }}
          >
            <Typography variant="caption" sx={{ color: "#0369a1", fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
              Election
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600, color: "#0c4a6e", fontSize: { xs: '0.9rem', sm: '1rem' } }}>
              {electionName}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Candidate Details */}
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <HowToVoteIcon sx={{ color: "#667eea", fontSize: { xs: 18, sm: 20 } }} />
              <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748b", fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                Voted For
              </Typography>
            </Box>
            <Box sx={{ pl: { xs: 3, sm: 4 } }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, sm: 2 }, mb: 1 }}>
                <Avatar
                  src={getAvatarUrl(candidateData.avatar)}
                  sx={{
                    width: { xs: 50, sm: 55 },
                    height: { xs: 50, sm: 55 },
                    bgcolor: stringToColor((candidateData.firstName || "Candidate") + " " + (candidateData.lastName || "Name")),
                    fontSize: { xs: '1rem', sm: '1.2rem' },
                    // Ensure image fits perfectly in circle
                    '& img': {
                      objectFit: 'cover',
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%'
                    }
                  }}
                >
                  {!candidateData.avatar && stringToAv(candidateData.firstName || "C", candidateData.lastName || "N")}
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: "#10b981", fontSize: { xs: '0.95rem', sm: '1rem' } }}>
                    {candidateData.firstName || "Unknown"} {candidateData.lastName || "Candidate"}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#64748b", fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                    @{candidateData.username || "unknown"}
                  </Typography>
                  {candidateData.location && (
                    <Typography variant="caption" sx={{ display: "block", color: "#64748b", fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                      {candidateData.location}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Timestamp */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: { xs: 2, sm: 3 } }}>
            <AccessTimeIcon sx={{ color: "#64748b", fontSize: { xs: 16, sm: 18 } }} />
            <Typography variant="caption" sx={{ color: "#64748b", fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
              {currentDate}
            </Typography>
          </Box>

          {/* Security Notice */}
          <Box
            sx={{
              p: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              background: "#fef3c7",
              border: "1px solid #fbbf24",
              mb: 2
            }}
          >
            <Typography variant="caption" sx={{ color: "#92400e", display: "block", mb: 0.5, fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
              Blockchain Verified
            </Typography>
            <Typography variant="caption" sx={{ color: "#78350f", fontSize: { xs: '0.65rem', sm: '0.7rem' } }}>
              Your vote is immutable and securely stored on the blockchain. A confirmation email has been sent to your registered email address.
            </Typography>
          </Box>

          {/* Close Button */}
          <Button
            fullWidth
            variant="contained"
            onClick={onClose}
            sx={{
              py: { xs: 1, sm: 1.2 },
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 2,
              fontSize: { xs: '0.875rem', sm: '1rem' },
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)"
              }
            }}
          >
            Close Now (or wait {countdown}s)
          </Button>
        </Box>
      </Paper>

      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateY(-50px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </Box>
  );
};

export default VotingReceipt;
