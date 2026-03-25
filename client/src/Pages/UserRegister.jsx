import { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Typography,
  Container,
  Paper,
  Grid,
  Alert,
  InputAdornment,
  IconButton,
  MenuItem,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverLink } from "../Data/Variables";

const UserRegister = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: "", severity: "success" });
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    username: "",
    fname: "",
    lname: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    voterId: "",
    dateOfBirth: "",
    location: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    selectedElection: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [elections, setElections] = useState([]);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      const _ = await axios.get(`${serverLink}/api/auth/voting/elections`);
      setElections(_.data);
    } catch (error) {
      console.error("Error fetching elections:", error);
    }
  };

  const showAlert = (message, severity) => {
    setAlert({ show: true, message, severity });
    setTimeout(() => setAlert({ show: false, message: "", severity: "success" }), 5000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    setProfileImage(e.target.files[0]);
  };

  const validateForm = () => {
    if (!formData.username || formData.username.length < 3) {
      showAlert("Username must be at least 3 characters", "error");
      return false;
    }
    if (!formData.fname || !formData.lname) {
      showAlert("Please enter your full name", "error");
      return false;
    }
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      showAlert("Please enter a valid email", "error");
      return false;
    }
    if (!formData.mobile || formData.mobile.length !== 10) {
      showAlert("Mobile number must be 10 digits", "error");
      return false;
    }
    if (!formData.voterId || !/^[A-Z]{3}[0-9]{7}$/.test(formData.voterId)) {
      showAlert("Voter ID format: ABC1234567 (3 letters + 7 digits)", "error");
      return false;
    }
    if (!formData.dateOfBirth) {
      showAlert("Please enter your date of birth", "error");
      return false;
    }
    const age = new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear();
    if (age < 18) {
      showAlert("You must be at least 18 years old to register", "error");
      return false;
    }
    if (!formData.selectedElection) {
      showAlert("Please select an election to register for", "error");
      return false;
    }
    if (!formData.password || formData.password.length < 6) {
      showAlert("Password must be at least 6 characters", "error");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      showAlert("Passwords do not match", "error");
      return false;
    }
    if (!profileImage) {
      showAlert("Please upload your photo", "error");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);

    const data = new FormData();
    data.append("username", formData.username);
    data.append("fname", formData.fname);
    data.append("lname", formData.lname);
    data.append("email", formData.email);
    data.append("mobile", formData.mobile);
    data.append("password", formData.password);
    data.append("voterId", formData.voterId.toUpperCase());
    data.append("dateOfBirth", formData.dateOfBirth);
    data.append("location", formData.location);
    data.append("selectedElection", formData.selectedElection);
    data.append("profile", profileImage);
    
    // Address object
    const address = {
      street: formData.street,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
    };
    data.append("address", JSON.stringify(address));

    try {
      const response = await axios.post(`${serverLink}/api/auth/register`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      showAlert(
        "Registration submitted successfully! Please wait for admin approval.",
        "success"
      );
      
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (error) {
      console.error("Registration error:", error);
      showAlert(
        error.response?.data || "Registration failed. Please try again.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
        <Typography
          variant="h4"
          align="center"
          gutterBottom
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: "bold",
            mb: 3,
          }}
        >
          Voter Registration
        </Typography>

        {alert.show && (
          <Alert severity={alert.severity} sx={{ mb: 2 }}>
            {alert.message}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Personal Information */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ color: "#667eea", fontWeight: "bold" }}>
                Personal Information
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                inputProps={{ minLength: 3, maxLength: 20 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="First Name"
                name="fname"
                value={formData.fname}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Last Name"
                name="lname"
                value={formData.lname}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Mobile Number"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                inputProps={{ maxLength: 10 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Voter ID"
                name="voterId"
                value={formData.voterId}
                onChange={handleChange}
                required
                placeholder="ABC1234567"
                inputProps={{ maxLength: 10 }}
                helperText="Format: 3 letters + 7 digits"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Select Election"
                name="selectedElection"
                value={formData.selectedElection}
                onChange={handleChange}
                required
                helperText="Choose which election you want to register for"
              >
                {elections.map((election) => (
                  <MenuItem key={election._id} value={election._id}>
                    {election.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Address Information */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ color: "#667eea", fontWeight: "bold", mt: 2 }}>
                Address Information
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Location/Area"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Street Address"
                name="street"
                value={formData.street}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="State"
                name="state"
                value={formData.state}
                onChange={handleChange}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Pincode"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                inputProps={{ maxLength: 6 }}
              />
            </Grid>

            {/* Security */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ color: "#667eea", fontWeight: "bold", mt: 2 }}>
                Security
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </Grid>

            {/* Photo Upload */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ color: "#667eea", fontWeight: "bold", mt: 2 }}>
                Photo Upload
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Button variant="outlined" component="label" fullWidth>
                Upload Your Photo
                <input type="file" hidden accept="image/*" onChange={handleImageChange} />
              </Button>
              {profileImage && (
                <Typography variant="body2" sx={{ mt: 1, color: "green" }}>
                  Selected: {profileImage.name}
                </Typography>
              )}
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  mt: 2,
                  py: 1.5,
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                  },
                }}
              >
                {loading ? "Submitting..." : "Register"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default UserRegister;