import * as React from "react";
import { TextField, Button, Typography, Box, Grid, Paper } from "@mui/material";
import DatePicker from "../../../Components/Form/DatePicker";
import ContentHeader from "../../../Components/ContentHeader";
import InputField from "../../../Components/Form/InputField";
import { ErrorMessage } from "../../../Components/Form/ErrorMessage";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

export default function AddCandidate() {
  const today = new Date();
  const maxDate =
    today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
  const navigate = useNavigate();
  const [join, setJoin] = useState(2000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const username = e.target.username.value;
      const firstName = e.target.fname.value;
      const lastName = e.target.lname.value;
      const dob = e.target.dob.value;
      const qualification = e.target.qualification.value;
      const location = e.target.location.value;
      const partyName = e.target.partyName.value;
      const description = e.target.description.value;
      const profile = e.target.profile.files[0];

      if (!username || !firstName || !dob || !qualification || !location || !partyName) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      if (!profile) {
        setError("Candidate photo is required");
        setLoading(false);
        return;
      }

      // Create FormData to send file
      const formData = new FormData();
      formData.append("username", username);
      formData.append("firstName", firstName);
      formData.append("lastName", lastName || "");
      formData.append("dob", dob);
      formData.append("qualification", qualification);
      formData.append("join", join);
      formData.append("location", location);
      formData.append("partyName", partyName);
      formData.append("description", description || "");
      formData.append("profile", profile);

      console.log("Submitting candidate with photo:", profile.name);

      const res = await axios.post(
        "http://localhost:1322/api/auth/candidate/register", 
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      console.log("Response:", res.status, res.data);

      if (res.status === 201) {
        setSuccess("Candidate added successfully! Redirecting...");
        setTimeout(() => {
          navigate("/admin/candidate");
        }, 1500);
      }
    } catch (err) {
      console.error("Error adding candidate:", err);
      console.error("Error response:", err.response);
      
      let errorMessage = "Failed to add candidate. ";
      
      if (err.code === 'ERR_NETWORK' || err.code === 'ERR_CONNECTION_REFUSED') {
        errorMessage += "Server is not running. Please start the server.";
      } else if (err.response) {
        errorMessage += err.response.data?.error || err.response.data || "Please try again.";
      } else {
        errorMessage += err.message || "Unknown error occurred.";
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="admin__content">
      <ContentHeader />
      <div className="content">
        <form onSubmit={handleSubmit} method="POST">
          <Paper elevation={3}>
            <Box px={3} py={2}>
              <Typography variant="h6" align="center" margin="dense">
                Add Candidate
              </Typography>

              {error && (
                <Box
                  sx={{
                    bgcolor: "#fee2e2",
                    color: "#dc2626",
                    p: 2,
                    borderRadius: 2,
                    mt: 2,
                    fontSize: "0.9rem"
                  }}
                >
                  {error}
                </Box>
              )}

              {success && (
                <Box
                  sx={{
                    bgcolor: "#d1fae5",
                    color: "#065f46",
                    p: 2,
                    borderRadius: 2,
                    mt: 2,
                    fontSize: "0.9rem"
                  }}
                >
                  {success}
                </Box>
              )}

              <Grid container pt={3} spacing={3}>
                <Grid item xs={12} sm={12}>
                  <InputField
                    label="Username *"
                    name="username"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    label="First Name *"
                    name="fname"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField 
                    label="Last Name" 
                    name="lname" 
                    fullWidth={true} 
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DatePicker 
                    name="dob" 
                    title="Birth Date *" 
                    max={maxDate}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Politics Join From (Year)"
                    fullWidth
                    inputProps={{ min: 1900, max: 2099 }}
                    value={join}
                    onChange={(e) => {
                      setJoin(e.target.value);
                    }}
                    variant="outlined"
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    label="Qualification *"
                    name="qualification"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    label="Location *"
                    name="location"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    label="Party Name *"
                    name="partyName"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={12}>
                  <TextField
                    label="Description"
                    name="description"
                    multiline
                    rows={5}
                    fullWidth={true}
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Typography variant="body2" sx={{ mb: 1, color: "#1e293b", fontWeight: 600 }}>
                    Candidate Photo * (Required)
                  </Typography>
                  <input
                    type="file"
                    label="Upload Image"
                    name="profile"
                    accept="image/*"
                    required
                    style={{
                      padding: "12px",
                      border: "2px solid #e2e8f0",
                      borderRadius: "8px",
                      width: "100%",
                      fontSize: "0.95rem",
                      cursor: "pointer"
                    }}
                  />
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 1 }}>
                    Upload a clear photo of the candidate
                  </Typography>
                  <ErrorMessage />
                </Grid>
              </Grid>
              <Box mt={3} sx={{ display: "flex", gap: 2 }}>
                <Button 
                  type="submit" 
                  variant="contained"
                  disabled={loading}
                  sx={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    px: 4,
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 10px 20px rgba(0,0,0,0.2)"
                    },
                    "&:disabled": {
                      background: "#cbd5e1",
                      color: "#94a3b8"
                    },
                    transition: "all 0.3s"
                  }}
                >
                  {loading ? "Adding..." : "Add Candidate"}
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => navigate("/admin/candidate")}
                  disabled={loading}
                  sx={{
                    borderColor: "#6366f1",
                    color: "#6366f1",
                    px: 4,
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#5568d3",
                      bgcolor: "rgba(102, 126, 234, 0.1)"
                    }
                  }}
                >
                  Cancel
                </Button>
              </Box>
            </Box>
          </Paper>
        </form>
      </div>
    </div>
  );
}
