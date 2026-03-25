import * as React from "react";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Link from "@mui/material/Link";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { Paper, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { serverLink } from "../../Data/Variables";

const theme = createTheme({
  palette: {
    primary: {
      main: "#6366f1",
    },
    secondary: {
      main: "#8b5cf6",
    },
  },
});

export default function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = React.useState("");
  const [forgotPasswordOpen, setForgotPasswordOpen] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState("");
  const [resetMessage, setResetMessage] = React.useState("");
  const [resetError, setResetError] = React.useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(""); // Clear previous errors
    
    const data = new FormData(event.currentTarget);
    let password = data.get("password");
    let email = data.get("email");
    
    console.log("Login attempt:", { email }); // Debug log (don't log password)
    
    try {
      const response = await fetch(`${serverLink}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();
      console.log("Login response status:", response.status);
      console.log("Login response data:", result);

      // Check for status 200 or 201 (both indicate success)
      if (response.ok || response.status === 201) {
        console.log("Login response:", result); // Debug log
        
        // Check if user is admin - result has user data directly, not nested
        if (result.isAdmin) {
          console.log("Admin login successful");
          // Store admin ID in localStorage
          localStorage.setItem("userId", result._id);
          localStorage.setItem("userEmail", result.email);
          localStorage.setItem("isAdmin", "true");
          navigate("/admin/dashboard");
        } else {
          setError("Access denied. Admin privileges required.");
        }
      } else {
        setError(result.message || "Invalid email or password. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Network error. Please try again.");
    }
  };

  const handleForgotPassword = async () => {
    setResetError("");
    setResetMessage("");
    
    if (!forgotEmail) {
      setResetError("Please enter your email address");
      return;
    }

    try {
      const response = await fetch("http://localhost:1322/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: forgotEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setResetMessage(data.message || "Password reset link sent to your email!");
        setTimeout(() => {
          setForgotPasswordOpen(false);
          setForgotEmail("");
          setResetMessage("");
        }, 3000);
      } else {
        setResetError(data.message || "Failed to send reset link");
      }
    } catch (error) {
      setResetError("Network error. Please try again.");
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4,
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
            pointerEvents: "none"
          }
        }}
      >
        <Container component="main" maxWidth="xs" sx={{ px: { xs: 2, sm: 3 } }}>
          <CssBaseline />
          
          {/* Welcome Text Above Card */}
          <Box sx={{ textAlign: "center", mb: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h4" 
              sx={{ 
                color: "white", 
                fontWeight: 700,
                mb: 1,
                textShadow: "0 2px 10px rgba(0,0,0,0.2)",
                fontSize: { xs: "1.75rem", sm: "2rem", md: "2.25rem" }
              }}
            >
              Welcome Back
            </Typography>
            <Typography 
              variant="body1" 
              sx={{ 
                color: "rgba(255,255,255,0.9)",
                textShadow: "0 2px 10px rgba(0,0,0,0.2)",
                fontSize: { xs: "0.9rem", sm: "1rem" }
              }}
            >
              Sign in to manage elections
            </Typography>
          </Box>

          <Paper
            elevation={20}
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              backdropFilter: "blur(10px)",
              background: "rgba(255,255,255,0.98)",
              maxWidth: "100%"
            }}
          >
            <Box
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                py: { xs: 3, sm: 3.5 },
                px: { xs: 2, sm: 3 },
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "white",
                position: "relative"
              }}
            >
              <Box
                sx={{
                  bgcolor: "rgba(255,255,255,0.2)",
                  borderRadius: "50%",
                  p: { xs: 1.5, sm: 1.5 },
                  mb: 1.5,
                  backdropFilter: "blur(10px)"
                }}
              >
                <AdminPanelSettingsIcon sx={{ fontSize: { xs: 45, sm: 50 } }} />
              </Box>
              <Typography 
                component="h1" 
                variant="h5" 
                sx={{ 
                  fontWeight: 700, 
                  mb: 0.5,
                  fontSize: { xs: "1.5rem", sm: "1.75rem" }
                }}
              >
                Admin Portal
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  opacity: 0.95, 
                  textAlign: "center", 
                  px: { xs: 2, sm: 3 },
                  fontSize: { xs: "0.85rem", sm: "0.9rem" }
                }}
              >
                Blockchain election management
              </Typography>
            </Box>

            <Box sx={{ p: { xs: 3, sm: 3.5 } }}>
              <Box
                component="form"
                onSubmit={handleSubmit}
                noValidate
              >
                {error && (
                  <Box
                    sx={{
                      bgcolor: "#fee2e2",
                      color: "#dc2626",
                      p: 2.5,
                      borderRadius: 2,
                      mb: 3,
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      border: "1px solid #fecaca",
                      display: "flex",
                      alignItems: "center",
                      gap: 1
                    }}
                  >
                    ⚠️ {error}
                  </Box>
                )}
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  defaultValue=""
                  sx={{
                    mb: 2,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#f9fafb",
                      "&:hover": {
                        bgcolor: "#fff",
                      },
                      "&:hover fieldset": {
                        borderColor: "#6366f1",
                      },
                      "&.Mui-focused": {
                        bgcolor: "#fff",
                      }
                    },
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  id="password"
                  autoComplete="current-password"
                  defaultValue=""
                  sx={{
                    mb: 1,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#f9fafb",
                      "&:hover": {
                        bgcolor: "#fff",
                      },
                      "&:hover fieldset": {
                        borderColor: "#6366f1",
                      },
                      "&.Mui-focused": {
                        bgcolor: "#fff",
                      }
                    },
                  }}
                />
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1, mb: 2 }}>
                  <FormControlLabel
                    control={<Checkbox value="remember" color="primary" />}
                    label="Remember me"
                  />
                  <Link 
                    href="#" 
                    variant="body2" 
                    sx={{ 
                      color: "#6366f1",
                      fontWeight: 500,
                      textDecoration: "none",
                      "&:hover": {
                        textDecoration: "underline"
                      }
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      setForgotPasswordOpen(true);
                    }}
                  >
                    Forgot password?
                  </Link>
                </Box>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{
                    mt: 2,
                    mb: 2,
                    py: 1.3,
                    fontSize: "1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(102, 126, 234, 0.5)"
                    },
                    transition: "all 0.3s"
                  }}
                >
                  Sign In
                </Button>
              </Box>
            </Box>
          </Paper>
        </Container>

        {/* Forgot Password Dialog */}
        <Dialog 
          open={forgotPasswordOpen} 
          onClose={() => {
            setForgotPasswordOpen(false);
            setForgotEmail("");
            setResetError("");
            setResetMessage("");
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 3,
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
            }
          }}
        >
          <DialogTitle sx={{ 
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            fontWeight: 600,
            fontSize: "1.5rem",
            py: 3
          }}>
            Reset Your Password
          </DialogTitle>
          <DialogContent sx={{ mt: 3, pb: 2 }}>
            <Typography variant="body1" sx={{ mb: 3, color: "#666", lineHeight: 1.6 }}>
              Enter your email address and we'll send you a secure link to reset your password.
            </Typography>
            
            {resetMessage && (
              <Box
                sx={{
                  bgcolor: "#d1fae5",
                  color: "#065f46",
                  p: 2.5,
                  borderRadius: 2,
                  mb: 3,
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  border: "1px solid #a7f3d0",
                  display: "flex",
                  alignItems: "center",
                  gap: 1
                }}
              >
                ✓ {resetMessage}
              </Box>
            )}
            
            {resetError && (
              <Box
                sx={{
                  bgcolor: "#fee2e2",
                  color: "#dc2626",
                  p: 2.5,
                  borderRadius: 2,
                  mb: 3,
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  border: "1px solid #fecaca",
                  display: "flex",
                  alignItems: "center",
                  gap: 1
                }}
              >
                ⚠️ {resetError}
              </Box>
            )}
            
            <TextField
              autoFocus
              margin="dense"
              label="Email Address"
              type="email"
              fullWidth
              variant="outlined"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="admin@example.com"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  bgcolor: "#f9fafb",
                  "&:hover": {
                    bgcolor: "#fff",
                  },
                  "&:hover fieldset": {
                    borderColor: "#6366f1",
                  },
                  "&.Mui-focused": {
                    bgcolor: "#fff",
                  }
                },
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button 
              onClick={() => {
                setForgotPasswordOpen(false);
                setForgotEmail("");
                setResetError("");
                setResetMessage("");
              }}
              sx={{ 
                color: "#666",
                textTransform: "none",
                px: 3,
                py: 1,
                fontSize: "1rem",
                "&:hover": {
                  bgcolor: "#f3f4f6"
                }
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleForgotPassword}
              variant="contained"
              sx={{
                textTransform: "none",
                px: 4,
                py: 1,
                fontSize: "1rem",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                "&:hover": {
                  background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                  boxShadow: "0 6px 20px rgba(102, 126, 234, 0.5)"
                }
              }}
            >
              Send Reset Link
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}
