import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Avatar,
  IconButton,
  Tooltip,
  Button,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import VisibilityIcon from "@mui/icons-material/Visibility";
import axios from "axios";
import { serverLink } from "../../../Data/Variables";

const PendingApprovals = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [alert, setAlert] = useState({ show: false, message: "", severity: "success" });

  const adminId = localStorage.getItem("userId");

  const showAlert = useCallback((message, severity) => {
    setAlert({ show: true, message, severity });
    setTimeout(() => setAlert({ show: false, message: "", severity: "success" }), 5000);
  }, []);

  const fetchPendingUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${serverLink}/api/auth/users/pending`);
      setPendingUsers(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching pending users:", error);
      showAlert("Error fetching pending users", "error");
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    // Check if admin is logged in
    if (!adminId) {
      showAlert("Please login as admin first", "error");
      return;
    }
    fetchPendingUsers();
  }, [adminId, fetchPendingUsers, showAlert]);


  const handleApprove = async (userId) => {
    if (!adminId) {
      showAlert("Admin authentication required", "error");
      return;
    }

    try {
      await axios.post(`${serverLink}/api/auth/user/approve/${userId}`, {
        adminId: adminId,
      });
      showAlert("User approved successfully!", "success");
      fetchPendingUsers();
    } catch (error) {
      console.error("Error approving user:", error);
      showAlert(error.response?.data || "Error approving user", "error");
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      showAlert("Please provide a rejection reason", "warning");
      return;
    }

    if (!adminId) {
      showAlert("Admin authentication required", "error");
      return;
    }

    try {
      await axios.post(`${serverLink}/api/auth/user/reject/${selectedUser._id}`, {
        adminId: adminId,
        reason: rejectionReason,
      });
      showAlert("User rejected successfully", "success");
      setRejectDialogOpen(false);
      setRejectionReason("");
      fetchPendingUsers();
    } catch (error) {
      console.error("Error rejecting user:", error);
      showAlert(error.response?.data || "Error rejecting user", "error");
    }
  };

  const openViewDialog = (user) => {
    setSelectedUser(user);
    setViewDialogOpen(true);
  };

  const openRejectDialog = (user) => {
    setSelectedUser(user);
    setRejectDialogOpen(true);
  };

  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };


  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        mb: 3 
      }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: "bold",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        >
          Pending User Approvals
        </Typography>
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
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Photo</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Name</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Username</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Voter ID</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Election</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Email</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Age</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Registered</TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : pendingUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  No pending approvals
                </TableCell>
              </TableRow>
            ) : (
              pendingUsers.map((user) => (
                <TableRow key={user._id} hover>
                  <TableCell>
                    <Avatar src={user.avatar} alt={user.username} />
                  </TableCell>
                  <TableCell>{`${user.fname} ${user.lname}`}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>
                    <Chip label={user.voterId} size="small" color="primary" />
                  </TableCell>
                  <TableCell>
                    {user.registeredElections && user.registeredElections.length > 0 
                      ? user.registeredElections[0].name || 'Election Info Loading...'
                      : 'No Election Selected'
                    }
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.mobile}</TableCell>
                  <TableCell>{calculateAge(user.dateOfBirth)} years</TableCell>
                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => openViewDialog(user)}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Approve">
                        <IconButton
                          size="small"
                          color="success"
                          onClick={() => handleApprove(user._id)}
                        >
                          <CheckCircleIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Reject">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => openRejectDialog(user)}
                        >
                          <CancelIcon />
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


      {/* View Details Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
          User Details
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar src={selectedUser.avatar} sx={{ width: 80, height: 80 }} />
                <Box>
                  <Typography variant="h6">{`${selectedUser.fname} ${selectedUser.lname}`}</Typography>
                  <Chip label={selectedUser.voterId} color="primary" size="small" />
                </Box>
              </Box>
              <Typography><strong>Username:</strong> {selectedUser.username}</Typography>
              <Typography><strong>Email:</strong> {selectedUser.email}</Typography>
              <Typography><strong>Mobile:</strong> {selectedUser.mobile}</Typography>
              <Typography><strong>Date of Birth:</strong> {new Date(selectedUser.dateOfBirth).toLocaleDateString()} ({calculateAge(selectedUser.dateOfBirth)} years old)</Typography>
              <Typography><strong>Registered Election:</strong> {
                selectedUser.registeredElections && selectedUser.registeredElections.length > 0 
                  ? selectedUser.registeredElections[0].name || 'Election Info Loading...'
                  : 'No Election Selected'
              }</Typography>
              <Typography><strong>Location:</strong> {selectedUser.location}</Typography>
              {selectedUser.address && (
                <Box>
                  <Typography><strong>Address:</strong></Typography>
                  <Typography variant="body2">
                    {selectedUser.address.street && `${selectedUser.address.street}, `}
                    {selectedUser.address.city && `${selectedUser.address.city}, `}
                    {selectedUser.address.state && `${selectedUser.address.state} `}
                    {selectedUser.address.pincode && `- ${selectedUser.address.pincode}`}
                  </Typography>
                </Box>
              )}
              <Typography><strong>Registered:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
          <Button 
            onClick={() => {
              setViewDialogOpen(false);
              handleApprove(selectedUser._id);
            }} 
            variant="contained" 
            color="success"
            startIcon={<CheckCircleIcon />}
          >
            Approve
          </Button>
          <Button 
            onClick={() => {
              setViewDialogOpen(false);
              openRejectDialog(selectedUser);
            }} 
            variant="contained" 
            color="error"
            startIcon={<CancelIcon />}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
          Reject User Registration
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, mt: 2 }}>
            Please provide a reason for rejecting this registration:
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g., Invalid voter ID, Incorrect information, etc."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleReject} variant="contained" color="error">
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PendingApprovals;
