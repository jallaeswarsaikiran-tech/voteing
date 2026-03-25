import React from "react";
import { Button, Typography, Box, Grid, Paper } from "@mui/material";
import InputField from "../../../Components/Form/InputField";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorMessage } from "../../../Components/Form/ErrorMessage";
import axios from "axios";
import ContentHeader from "../../../Components/ContentHeader";
import { serverLink } from "../../../Data/Variables";

const AddUser = () => {
  const navigate = useNavigate();
  const [locationData, setLocation] = useState({});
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
      const fname = e.target.fname.value;
      const lname = e.target.lname.value;
      const email = e.target.email.value;
      const mobile = e.target.mobile.value;
      const password = e.target.password.value;
      const confirmpassword = e.target.confirmpassword.value;
      const location = locationData.country_name || "Unknown";
      const profile = e.target.profile.files[0];

      // Validation
      if (!username || !fname || !email || !mobile || !password) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      if (!profile) {
        setError("Profile photo is required for face recognition");
        setLoading(false);
        return;
      }

      if (password !== confirmpassword) {
        setError("Passwords do not match");
        setLoading(false);
        return;
      }

      if (mobile.length !== 10) {
        setError("Mobile number must be 10 digits");
        setLoading(false);
        return;
      }

      const sendData = new FormData();
      sendData.append("username", username);
      sendData.append("fname", fname);
      sendData.append("lname", lname);
      sendData.append("email", email);
      sendData.append("mobile", mobile);
      sendData.append("password", password);
      sendData.append("location", location);
      
      if (profile) {
        sendData.append("profile", profile);
        sendData.append("avatar", username + "." + profile.name.split(".").pop());
      }

      console.log("Submitting user data...");

      const res = await axios.post(`${serverLink}/api/auth/register`, sendData);
      
      console.log("Response:", res.status);

      if (res.status === 201) {
        setSuccess("User added successfully! Redirecting...");
        setTimeout(() => {
          navigate("/admin/user");
        }, 1500);
      }
    } catch (err) {
      console.error("Error adding user:", err);
      setError(err.response?.data || "Failed to add user. Please try again.");
      setLoading(false);
    }
  };

  useEffect(() => {
    async function getData() {
      await axios
        .get("https://geolocation-db.com/json/")
        .then((res) => {
          setLocation(res.data);
        })
        .catch((err) => {
          console.log(err);
        });
    }
    getData();
  }, []);

  return (
    <div className="admin__content">
      <ContentHeader />
      <div className="content">
        <form onSubmit={handleSubmit} method="POST">
          <Paper elevation={3}>
            <Box px={3} py={2}>
              <Typography variant="h6" align="center" margin="dense">
                Add User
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
                <Grid item xs={12} sm={12}>
                  <InputField 
                    label="E-mail *" 
                    name="email" 
                    fullWidth={true}
                    type="email"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={12}>
                  <InputField 
                    label="Mobile (10 digits) *" 
                    name="mobile" 
                    fullWidth={true}
                    type="tel"
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    type="password"
                    label="Password *"
                    name="password"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputField
                    type="password"
                    label="Confirm Password *"
                    name="confirmpassword"
                    fullWidth={true}
                    required
                  />
                  <ErrorMessage />
                </Grid>
                <Grid item xs={12} sm={12}>
                  <Typography variant="body2" sx={{ mb: 1, color: "#1e293b", fontWeight: 600 }}>
                    Profile Photo * (Required for Face Recognition)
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
                    Upload a clear photo of the user's face for authentication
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
                  {loading ? "Adding User..." : "Add User"}
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => navigate("/admin/user")}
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
};

export default AddUser;
