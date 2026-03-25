import { Grid, Typography, Container, Box, Chip } from "@mui/material";
import React from "react";
import CardLayout from "../Components/User/CardLayout";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { serverLink } from "../Data/Variables";
import { getResult } from "../Data/Methods";
import { TransactionContext } from "../context/TransactionContext";
import AssessmentIcon from "@mui/icons-material/Assessment";
import CircularProgress from "@mui/material/CircularProgress";

const ResultElection = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getAllTransactions } = useContext(TransactionContext);

  useEffect(() => {
    async function getData() {
      try {
        let res = await axios.get(`${serverLink}/api/auth/result/elections`);
        let users = res.data;
        
        // Filter only released results
        users = users.filter(election => election.resultsReleased === true);
        
        let transactions = await getAllTransactions();
        let result = await getResult(transactions);
        let ans = [];
        // eslint-disable-next-line
        users.map((item) => {
          for (let i = 0; i < result.length; i++) {
            if (result[i].name === item.name) {
              item = {
                ...item,
                vote: result[i].vote,
                candidates: result[i].candidates,
                info: result[i],
              };
              ans.push(item);
              break;
            }
          }
        });
        setData(ans);
      } catch (error) {
        console.error("Error fetching results:", error);
      } finally {
        setLoading(false);
      }
    }
    getData();
    // eslint-disable-next-line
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
            <AssessmentIcon sx={{ fontSize: 60, mb: 2 }} />
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 700,
                mb: 2
              }}
            >
              Election Results
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9 }}>
              View verified results from completed elections on the blockchain
            </Typography>
            {!loading && (
              <Chip
                label={`${data.length} Completed Election${data.length !== 1 ? 's' : ''}`}
                sx={{
                  mt: 3,
                  bgcolor: "rgba(255,255,255,0.2)",
                  color: "white",
                  fontSize: "1rem",
                  px: 2,
                  py: 3
                }}
              />
            )}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              py: 10
            }}
          >
            <CircularProgress size={60} sx={{ color: "#667eea" }} />
          </Box>
        ) : data.length === 0 ? (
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
              📭 No Results Available Yet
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
                    link={item.name}
                    info={item.info}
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

export default ResultElection;
