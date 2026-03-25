import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";

const AdminLogout = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // Clear any stored authentication data
    localStorage.removeItem("adminToken");
    sessionStorage.clear();
    
    // Redirect to home page after a brief delay
    const timer = setTimeout(() => {
      navigate("/");
    }, 500);
    
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white"
      }}
    >
      <CircularProgress sx={{ color: "white", mb: 3 }} size={60} />
      <Typography variant="h5" sx={{ fontWeight: 600 }}>
        Logging out...
      </Typography>
      <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
        Redirecting to home page
      </Typography>
    </Box>
  );
};

export default AdminLogout;
