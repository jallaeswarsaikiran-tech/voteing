import React, { useEffect, useState } from "react";
import { Box, Container, Typography, IconButton, Tooltip, Chip, Switch } from "@mui/material";
import BasicTable from "../../../Components/BasicTable";
import ContentHeader from "../../../Components/ContentHeader";
import axios from "axios";
import { serverLink } from "../../../Data/Variables";
import DeleteIcon from "@mui/icons-material/Delete";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import { Alert, Snackbar } from "@mui/material";

const ViewElection = () => {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState({ type: 'success', text: '' });

  const handleToggleVoting = async (electionId) => {
    try {
      const response = await axios.post(`${serverLink}/api/auth/election/toggle-voting/${electionId}`);
      setMessage({ 
        type: 'success', 
        text: response.data.message || 'Voting status updated successfully' 
      });
      setOpen(true);
      // Refresh the data to show updated status
      getData();
    } catch (error) {
      console.error("Error toggling voting:", error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data || 'Error updating voting status' 
      });
      setOpen(true);
    }
  };

  const columns = [
    { field: "_id", headerName: "Id", width: 220, hide: true },
    { 
      field: "name", 
      headerName: "Election Name", 
      width: 400,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <HowToVoteIcon sx={{ color: "#667eea", fontSize: 24 }} />
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b" }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    { 
      field: "candidates", 
      headerName: "Candidates", 
      width: 300,
      renderCell: (params) => {
        if (!params.value || params.value === '') {
          return (
            <Chip 
              label="No candidates"
              size="small"
              sx={{
                bgcolor: "#fee2e2",
                color: "#dc2626",
                fontWeight: 600,
                fontSize: "0.85rem"
              }}
            />
          );
        }
        
        // Handle both string and array formats
        let candidateList = [];
        if (typeof params.value === 'string') {
          candidateList = params.value.split(',').map(c => c.trim()).filter(c => c);
        } else if (Array.isArray(params.value)) {
          candidateList = params.value.filter(c => c);
        }
        
        const count = candidateList.length;
        
        if (count === 0) {
          return (
            <Chip 
              label="No candidates"
              size="small"
              sx={{
                bgcolor: "#fee2e2",
                color: "#dc2626",
                fontWeight: 600,
                fontSize: "0.85rem"
              }}
            />
          );
        }
        
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Chip 
              label={`${count} Candidate${count !== 1 ? 's' : ''}`}
              size="small"
              sx={{
                bgcolor: "#dbeafe",
                color: "#1e40af",
                fontWeight: 600,
                fontSize: "0.85rem"
              }}
            />
            <Tooltip 
              title={
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, display: "block", mb: 0.5 }}>
                    Candidates:
                  </Typography>
                  {candidateList.map((candidate, idx) => (
                    <Typography key={idx} variant="caption" sx={{ display: "block" }}>
                      • {candidate}
                    </Typography>
                  ))}
                </Box>
              }
              arrow
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  color: "#667eea",
                  "&:hover": {
                    color: "#5568d3"
                  }
                }}
              >
                <Typography variant="caption" sx={{ fontSize: "0.75rem", fontWeight: 500 }}>
                  View all
                </Typography>
              </Box>
            </Tooltip>
          </Box>
        );
      },
    },
    { 
      field: "currentPhase", 
      headerName: "Phase", 
      width: 120,
      renderCell: (params) => {
        const phase = params.value || 'init';
        const colors = {
          'init': { bg: '#f1f5f9', text: '#475569' },
          'voting': { bg: '#dcfce7', text: '#166534' },
          'result': { bg: '#fef3c7', text: '#92400e' }
        };
        const color = colors[phase] || colors.init;
        
        return (
          <Chip 
            label={phase.charAt(0).toUpperCase() + phase.slice(1)}
            size="small"
            sx={{
              bgcolor: color.bg,
              color: color.text,
              fontWeight: 600,
              fontSize: "0.85rem"
            }}
          />
        );
      },
    },
    { 
      field: "votingEnabled", 
      headerName: "Voting Status", 
      width: 150,
      renderCell: (params) => {
        const isEnabled = params.value === true;
        
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Switch
              checked={isEnabled}
              onChange={() => handleToggleVoting(params.row._id)}
              size="small"
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: '#22c55e',
                },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: '#22c55e',
                },
              }}
            />
            <Chip 
              label={isEnabled ? "Enabled" : "Disabled"}
              size="small"
              sx={{
                bgcolor: isEnabled ? "#dcfce7" : "#fee2e2",
                color: isEnabled ? "#166534" : "#dc2626",
                fontWeight: 600,
                fontSize: "0.75rem"
              }}
            />
          </Box>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      sortable: false,
      renderCell: (params) => {
        const deleteBtn = () => {
          const link = `${serverLink}/api/auth/election/delete/${params.row._id}`;
          axios.get(link);
          setOpen(true);
        };
        return (
          <Tooltip title="Delete Election" arrow>
            <IconButton
              size="small"
              onClick={deleteBtn}
              sx={{
                color: "#ef4444",
                "&:hover": {
                  bgcolor: "rgba(239, 68, 68, 0.1)",
                },
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      },
    },
  ];

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  const getData = async () => {
    try {
      let res = await axios.get(`${serverLink}/api/auth/elections`);
      setData(res.data);
    } catch (error) {
      console.error("Error fetching elections:", error);
    }
  };

  useEffect(() => {
    getData();
  }, [open]);

  return (
    <Box
      className="admin__content"
      sx={{
        flex: 1,
        bgcolor: "#f8fafc",
        minHeight: "100vh",
        p: 4,
      }}
    >
      <Container maxWidth="xl">
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 1,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Election Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Create and manage blockchain-powered elections
          </Typography>
        </Box>

        <ContentHeader title="Add Election" link="/admin/election/add" />

        <Box sx={{ mt: 3 }}>
          <BasicTable columns={columns} rows={data} />
        </Box>
      </Container>

      <Snackbar 
        open={open} 
        autoHideDuration={4000} 
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert 
          onClose={handleClose} 
          severity={message.type} 
          variant="filled"
          sx={{ 
            width: "100%",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
          }}
        >
          {message.text || "Operation completed successfully!"}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ViewElection;
