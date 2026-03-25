import React from "react";
import { useParams } from "react-router-dom";
import { Grid, Typography, Container, Box } from "@mui/material";
import CandidateLayout from "../Components/User/CandidateLayout";
import { useEffect, useState } from "react";
import axios from "axios";
import { serverLink } from "../Data/Variables";
import HowToVoteIcon from "@mui/icons-material/HowToVote";

const ViewElection = () => {
  const { id } = useParams();
  const [data, setData] = useState([]);

  useEffect(() => {
    async function getData() {
      let link = `${serverLink}/api/auth/election/${id}`;
      let res = await axios.get(link);
      let users = res.data;
      setData(users);
    }
    getData();
  }, [id]);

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
              {data.name || "Election"}
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              Select a candidate below to cast your vote
            </Typography>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {data.candidates != null &&
            data.candidates.map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <CandidateLayout
                    username={item}
                    index={index}
                    id={data._id}
                  />
                </Grid>
              );
            })}
        </Grid>
      </Container>
    </Box>
  );
};

export default ViewElection;
