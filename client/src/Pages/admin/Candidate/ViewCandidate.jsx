import React, { useEffect, useState } from "react";
import { Box, Container, Typography, IconButton, Tooltip, Chip, Avatar } from "@mui/material";
import BasicTable from "../../../Components/BasicTable";
import axios from "axios";
import ContentHeader from "../../../Components/ContentHeader";
import { serverLink } from "../../../Data/Variables";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonIcon from "@mui/icons-material/Person";
import SchoolIcon from "@mui/icons-material/School";
import { Alert, Snackbar } from "@mui/material";

const ViewCandidate = () => {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);

  const dateConverter = (date) => {
    date = new Date(date);
    return (
      date.getFullYear() + "/" + (date.getMonth() + 1) + "/" + date.getDate()
    );
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  };

  const columnVisibilityModel = {
    _id: false,
    qualification: false,
  };

  const columns = [
    { field: "_id", headerName: "ID", width: 220, hide: true },
    { 
      field: "username", 
      headerName: "Username", 
      width: 180,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar 
            sx={{ 
              width: 32, 
              height: 32, 
              bgcolor: "#667eea",
              fontSize: "0.9rem"
            }}
          >
            {params.value?.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: "fname",
      headerName: "Full Name",
      valueGetter: (data) => {
        return data.row.firstName + " " + data.row.lastName;
      },
      width: 250,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontWeight: 500, color: "#1e293b" }}>
          {params.value}
        </Typography>
      ),
    },
    { 
      field: "location", 
      headerName: "Location", 
      width: 180,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          sx={{ 
            bgcolor: "#f1f5f9",
            color: "#475569",
            fontWeight: 500
          }} 
        />
      ),
    },
    {
      field: "dob",
      headerName: "Date of Birth",
      valueGetter: (params) => dateConverter(params.row.dob),
      width: 140,
      hide: true,
    },
    {
      field: "qualification",
      headerName: "Qualification",
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <SchoolIcon sx={{ color: "#667eea", fontSize: 18 }} />
          <Typography variant="body2">{params.value}</Typography>
        </Box>
      ),
    },
    {
      field: "time",
      headerName: "Updated At",
      width: 140,
      valueGetter: (params) => dateConverter(params.row.updatedAt),
      hide: true,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      sortable: false,
      renderCell: (params) => {
        const deleteBtn = () => {
          const link = `${serverLink}/api/auth/candidate/delete/${params.row._id}`;
          axios.get(link);
          setOpen(true);
        };
        return (
          <Tooltip title="Delete Candidate" arrow>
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

  useEffect(() => {
    async function getData() {
      try {
        let res = await axios.get("http://localhost:1322/api/auth/candidates");
        setData(res.data);
      } catch (error) {
        console.error("Error fetching candidates:", error);
      }
    }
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
            Candidate Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            View and manage all election candidates
          </Typography>
        </Box>

        <ContentHeader title="Add Candidate" link="/admin/candidate/add" />

        <Box sx={{ mt: 3 }}>
          <BasicTable
            columns={columns}
            rows={data}
            checkboxSelection={true}
            columnVisibilityModel={columnVisibilityModel}
          />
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
          severity="success" 
          variant="filled"
          sx={{ 
            width: "100%",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
          }}
        >
          Candidate deleted successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ViewCandidate;
