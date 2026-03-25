import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Switch,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { serverLink } from "../../../Data/Variables";
import ContentHeader from "../../../Components/ContentHeader";

const ManageConstituency = () => {
  const [constituencies, setConstituencies] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentConstituency, setCurrentConstituency] = useState({
    name: "",
    code: "",
    state: "",
    district: "",
    description: "",
  });
  const [alert, setAlert] = useState({ show: false, message: "", severity: "success" });

  useEffect(() => {
    fetchConstituencies();
  }, []);

  const fetchConstituencies = async () => {
    try {
      const response = await axios.get(`${serverLink}/api/auth/constituencies`);
      setConstituencies(response.data);
    } catch (error) {
      console.error("Error fetching constituencies:", error);
      showAlert("Error fetching constituencies", "error");
    }
  };

  const showAlert = (message, severity) => {
    setAlert({ show: true, message, severity });
    setTimeout(() => setAlert({ show: false, message: "", severity: "success" }), 5000);
  };

  const handleOpenDialog = (constituency = null) => {
    if (constituency) {
      setCurrentConstituency(constituency);
      setEditMode(true);
    } else {
      setCurrentConstituency({
        name: "",
        code: "",
        state: "",
        district: "",
        description: "",
      });
      setEditMode(false);
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setCurrentConstituency({
      name: "",
      code: "",
      state: "",
      district: "",
      description: "",
    });
  };

  const handleSave = async () => {
    if (!currentConstituency.name || !currentConstituency.code || !currentConstituency.state || !currentConstituency.district) {
      showAlert("Please fill all required fields", "warning");
      return;
    }

    try {
      if (editMode) {
        await axios.put(`${serverLink}/api/auth/constituency/update/${currentConstituency._id}`, currentConstituency);
        showAlert("Constituency updated successfully", "success");
      } else {
        await axios.post(`${serverLink}/api/auth/constituency/create`, currentConstituency);
        showAlert("Constituency created successfully", "success");
      }
      handleCloseDialog();
      fetchConstituencies();
    } catch (error) {
      console.error("Error saving constituency:", error);
      showAlert(error.response?.data || "Error saving constituency", "error");
    }
  };

  const handleDelete = async (code) => {
    if (!window.confirm("Are you sure you want to delete this constituency?")) {
      return;
    }

    try {
      await axios.delete(`${serverLink}/api/auth/constituency/delete/${code}`);
      showAlert("Constituency deleted successfully", "success");
      fetchConstituencies();
    } catch (error) {
      console.error("Error deleting constituency:", error);
      showAlert(error.response?.data || "Error deleting constituency", "error");
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await axios.post(`${serverLink}/api/auth/constituency/toggle/${id}`);
      showAlert("Constituency status updated", "success");
      fetchConstituencies();
    } catch (error) {
      console.error("Error toggling constituency:", error);
      showAlert("Error updating constituency status", "error");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <ContentHeader title="Manage Constituencies" />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
            },
          }}
        >
          Add Constituency
        </Button>
      </Box>

      {alert.show && (
        <Alert severity={alert.severity} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <TableContainer component={Paper} elevation={3}>
        <Table>
          <TableHead sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}>
            <TableRow>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Code</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Name</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>State</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>District</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Total Voters</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Status</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {constituencies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No constituencies found
                </TableCell>
              </TableRow>
            ) : (
              constituencies.map((constituency) => (
                <TableRow key={constituency._id} hover>
                  <TableCell>
                    <Chip label={constituency.code} color="primary" size="small" />
                  </TableCell>
                  <TableCell>{constituency.name}</TableCell>
                  <TableCell>{constituency.state}</TableCell>
                  <TableCell>{constituency.district}</TableCell>
                  <TableCell>{constituency.totalVoters}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Switch
                        checked={constituency.isActive}
                        onChange={() => handleToggleActive(constituency._id)}
                        size="small"
                      />
                      <Chip
                        label={constituency.isActive ? "Active" : "Inactive"}
                        color={constituency.isActive ? "success" : "default"}
                        size="small"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDialog(constituency)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(constituency.code)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? "Edit Constituency" : "Add New Constituency"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
            <TextField
              fullWidth
              label="Constituency Name"
              value={currentConstituency.name}
              onChange={(e) => setCurrentConstituency({ ...currentConstituency, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Constituency Code"
              value={currentConstituency.code}
              onChange={(e) => setCurrentConstituency({ ...currentConstituency, code: e.target.value.toUpperCase() })}
              placeholder="e.g., MUM001"
              required
              inputProps={{ maxLength: 10 }}
            />
            <TextField
              fullWidth
              label="State"
              value={currentConstituency.state}
              onChange={(e) => setCurrentConstituency({ ...currentConstituency, state: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="District"
              value={currentConstituency.district}
              onChange={(e) => setCurrentConstituency({ ...currentConstituency, district: e.target.value })}
              required
            />
            <TextField
              fullWidth
              label="Description"
              value={currentConstituency.description}
              onChange={(e) => setCurrentConstituency({ ...currentConstituency, description: e.target.value })}
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            {editMode ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageConstituency;
