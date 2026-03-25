import React, { useEffect, useState } from "react";
import { Box, Container, Typography, IconButton, Tooltip, Chip } from "@mui/material";
import axios from "axios";
import { serverLink } from "../../../Data/Variables";
import BasicTable from "../../../Components/BasicTable";
import ContentHeader from "../../../Components/ContentHeader";
import EditIcon from "@mui/icons-material/Edit";
import LoopIcon from "@mui/icons-material/Loop";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import { Link } from "react-router-dom";

const ViewPhase = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const getPhaseColor = (phase) => {
    const colors = {
      "Registration": { bg: "#dbeafe", text: "#1e40af" },
      "Voting": { bg: "#dcfce7", text: "#166534" },
      "Result": { bg: "#fef3c7", text: "#92400e" },
      "Completed": { bg: "#f3e8ff", text: "#6b21a8" }
    };
    return colors[phase] || { bg: "#f1f5f9", text: "#475569" };
  };

  const columns = [
    { field: "_id", headerName: "Id", width: 220, hide: true },
    { 
      field: "name", 
      headerName: "Election Name", 
      width: 350,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <HowToVoteIcon fontSize="small" />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b" }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    { field: "candidates", headerName: "Candidates", width: 220, hide: true },
    { 
      field: "currentPhase", 
      headerName: "Current Phase", 
      width: 200,
      renderCell: (params) => {
        const colors = getPhaseColor(params.value);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LoopIcon sx={{ color: colors.text, fontSize: 20 }} />
            <Chip 
              label={params.value || "Not Set"}
              size="small"
              sx={{
                bgcolor: colors.bg,
                color: colors.text,
                fontWeight: 600,
                fontSize: "0.85rem"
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
        return (
          <Link to={`edit/${params.row._id}`}>
            <Tooltip title="Edit Phase" arrow>
              <IconButton
                size="small"
                sx={{
                  color: "#667eea",
                  "&:hover": {
                    bgcolor: "rgba(102, 126, 234, 0.1)",
                  },
                }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Link>
        );
      },
    },
  ];

  useEffect(() => {
    async function getData() {
      try {
        let link = `${serverLink}/api/auth/elections`;
        let res = await axios.get(link);
        setData(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching phases:", error);
        setLoading(false);
      }
    }
    getData();
  }, []);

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
            Phase Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage election phases and transitions
          </Typography>
        </Box>

        <ContentHeader />

        {!loading && (
          <Box sx={{ mt: 3 }}>
            <BasicTable columns={columns} checkboxSelection rows={data} />
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default ViewPhase;
