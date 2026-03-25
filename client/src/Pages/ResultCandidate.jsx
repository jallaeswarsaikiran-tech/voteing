import React from "react";
import { useLocation } from "react-router-dom";
import { Grid, Typography, Container, Box, Chip } from "@mui/material";
import Candidate from "../Components/Admin/Candidate";
import AssessmentIcon from "@mui/icons-material/Assessment";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

const ResultCandidate = () => {
  const location = useLocation();
  const data = location.state.info;

  // Find winner (candidate with most votes)
  const maxVotes = data.vote ? Math.max(...data.vote) : 0;
  const winnerIndex = data.vote ? data.vote.indexOf(maxVotes) : -1;

  return (
    <Box sx={{ bgcolor: "#f8fafc", minHeight: "100vh", pb: 6 }}>
      <Box
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          py: 8,
          mb: 6
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center" }}>
            <AssessmentIcon sx={{ fontSize: 60, mb: 2 }} />
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 700,
                mb: 2
              }}
            >
              {data.name}
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, mb: 3 }}>
              Final Results - Verified on Blockchain
            </Typography>
            {winnerIndex >= 0 && (
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                <EmojiEventsIcon sx={{ fontSize: 30 }} />
                <Chip
                  label={`Winner: ${data.candidates[winnerIndex]} (${maxVotes} votes)`}
                  sx={{
                    bgcolor: "rgba(255,215,0,0.3)",
                    color: "white",
                    fontSize: "1.1rem",
                    px: 3,
                    py: 3,
                    fontWeight: 700,
                    border: "2px solid rgba(255,215,0,0.5)"
                  }}
                />
              </Box>
            )}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {data.candidates != null &&
            data.candidates.map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Candidate
                    username={item}
                    index={index}
                    id={data._id}
                    vote={data.vote[index]}
                  />
                </Grid>
              );
            })}
        </Grid>
      </Container>
    </Box>
  );
};

export default ResultCandidate;
