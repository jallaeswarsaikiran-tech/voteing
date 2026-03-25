import React, { useEffect, useState } from "react";
import { Box, Typography, Container } from "@mui/material";
import axios from "axios";
import ContentHeader from "../../../Components/ContentHeader";
import DashboardCard from "../../../Components/DashboardCard";

const ViewDashboard = () => {
  const [users, setUsers] = useState(0);
  const [candidates, setCandidates] = useState(0);
  const [elections, setElections] = useState(0);

  useEffect(() => {
    async function getUsers() {
      try {
        let res = await axios.get("http://localhost:1322/api/auth/users");
        setUsers(res.data.length);
        
        res = await axios.get("http://localhost:1322/api/auth/candidates");
        setCandidates(res.data.length);
        
        res = await axios.get("http://localhost:1322/api/auth/elections");
        setElections(res.data.length);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    }
    getUsers();
  }, []);

  return (
    <Box 
      className="admin__content"
      sx={{
        flex: 1,
        bgcolor: "#f8fafc",
        minHeight: "100vh",
        p: 4
      }}
    >
      <Container maxWidth="xl">
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700,
              mb: 1,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}
          >
            Dashboard Overview
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back! Here's what's happening with your blockchain voting platform.
          </Typography>
        </Box>

        <ContentHeader />

        {/* Stats Cards */}
        <Box
          sx={{
            display: "flex",
            gap: 3,
            flexWrap: "wrap",
            mt: 4
          }}
        >
          <DashboardCard title="Users" data={users} />
          <DashboardCard title="Candidates" data={candidates} />
          <DashboardCard title="Elections" data={elections} />
        </Box>
      </Container>
    </Box>
  );
};

export default ViewDashboard;
