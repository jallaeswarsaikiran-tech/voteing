import React, { useEffect, useState } from "react";
import { Box, Container, Typography, IconButton, Tooltip, Chip } from "@mui/material";
import BasicTable from "../../../Components/BasicTable";
import ContentHeader from "../../../Components/ContentHeader";
import axios from "axios";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonIcon from "@mui/icons-material/Person";
import { serverLink } from "../../../Data/Variables";
import { Alert, Snackbar } from "@mui/material";
import { Link } from "react-router-dom";

const ViewUser = () => {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);

  const columns = [
    { field: "_id", headerName: "ID", width: 220, hide: true },
    { 
      field: "username", 
      headerName: "Username", 
      width: 180,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <PersonIcon sx={{ color: "#667eea", fontSize: 20 }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    { 
      field: "email", 
      headerName: "Email", 
      width: 280,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          {params.value}
        </Typography>
      ),
    },
    { 
      field: "location", 
      headerName: "Location", 
      width: 150,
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
      field: "mobile", 
      headerName: "Mobile", 
      width: 180,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "time",
      headerName: "Updated At",
      width: 150,
      valueGetter: (params) => {
        let date = new Date(params.row.updatedAt);
        return (
          date.getFullYear() +
          "/" +
          (date.getMonth() + 1) +
          "/" +
          date.getDate()
        );
      },
      hide: true,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      renderCell: (params) => {
        const deleteBtn = () => {
          const link = `${serverLink}/api/auth/user/delete/${params.row._id}`;
          axios.get(link);
          setOpen(true);
        };
        
        return (
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Link to={`edit/${params.row._id}`}>
              <Tooltip title="Edit User" arrow>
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
            <Tooltip title="Delete User" arrow>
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
          </Box>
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

  useEffect(() => {
    async function getData() {
      try {
        let res = await axios.get(`${serverLink}/api/auth/users`);
        setData(res.data);
      } catch (error) {
        console.error("Error fetching users:", error);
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
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and monitor all registered users
          </Typography>
        </Box>

        <ContentHeader title="Add User" link="/admin/user/add" />

        <Box sx={{ mt: 3 }}>
          <BasicTable columns={columns} rows={data} checkboxSelection={true} />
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
          User deleted successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ViewUser;
