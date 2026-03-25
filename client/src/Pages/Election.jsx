import { Grid, Typography, Container, Box, Chip } from "@mui/material";
import React from "react";
import CardLayout from "../Components/User/CardLayout";
import { useEffect, useState } from "react";
import axios from "axios";
import { serverLink } from "../Data/Variables";
import HowToVoteIcon from "@mui/icons-material/HowToVote";

const Election = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    async function getData() {
      let res = await axios.get(`${serverLink}/api/auth/voting/elections`);
      let users = res.data;
      setData(users);
    }
    getData();
  }, []);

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
            <HowToVoteIcon sx={{ fontSize: 60, mb: 2 }} />
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 700,
                mb: 2
              }}
            >
              Active Elections
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Choose an election below to view candidates and cast your vote
            </Typography>
            <Chip
              label={`${data.length} Active Election${data.length !== 1 ? 's' : ''}`}
              sx={{
                mt: 3,
                bgcolor: "rgba(255,255,255,0.2)",
                color: "white",
                fontSize: "1rem",
                px: 2,
                py: 3
              }}
            />
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {data.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 10,
              bgcolor: "white",
              borderRadius: 4,
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
            }}
          >
            <Typography variant="h5" color="text.secondary" gutterBottom>
              No Active Elections
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Check back later for upcoming elections
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={4}>
            {data.map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <CardLayout
                    index={index}
                    title={item.name}
                    candidates={item.candidates}
                    election={item._id}
                    link={item._id}
                  />
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default Election;
