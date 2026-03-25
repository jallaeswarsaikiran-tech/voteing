import * as React from "react";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Paper } from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";

const theme = createTheme({
  palette: {
    primary: {
      main: "#6366f1",
    },
  },
});

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  React.useEffect(() => {
    if (!token || !email) {
      setError("Invalid reset link");
    }
  }, [token, email]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const data = new FormData(event.currentTarget);
    const newPassword = data.get("password");
    const confirmPassword = data.get("confirmPassword");

    if (!newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:1322/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          token,
          newPassword,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setSuccess(result.message);
        setTimeout(() => {
          navigate("/admin/login");
        }, 2000);
      } else {
        setError(result.message || "Failed to reset password");
      }
    } catch (error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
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
        }}
      >
        <Container component="main" maxWidth="xs">
          <CssBaseline />
          <Paper
            elevation={10}
            sx={{
              borderRadius: 4,
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                py: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "white",
              }}
            >
              <LockResetIcon sx={{ fontSize: 60, mb: 1 }} />
              <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
                Reset Password
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
                Enter your new password
              </Typography>
            </Box>

            <Box sx={{ p: 4 }}>
              <Box component="form" onSubmit={handleSubmit} noValidate>
                {error && (
                  <Box
                    sx={{
                      bgcolor: "#fee2e2",
                      color: "#dc2626",
                      p: 2,
                      borderRadius: 2,
                      mb: 2,
                      fontSize: "0.9rem",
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
                      mb: 2,
                      fontSize: "0.9rem",
                    }}
                  >
                    {success}
                  </Box>
                )}

                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="New Password"
                  type="password"
                  id="password"
                  autoComplete="new-password"
                  autoFocus
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover fieldset": {
                        borderColor: "#6366f1",
                      },
                    },
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  id="confirmPassword"
                  autoComplete="new-password"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      "&:hover fieldset": {
                        borderColor: "#6366f1",
                      },
                    },
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  disabled={loading || !token || !email}
                  sx={{
                    mt: 3,
                    mb: 2,
                    py: 1.5,
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    borderRadius: 2,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                    },
                    "&:disabled": {
                      background: "#ccc",
                    },
                    transition: "all 0.3s",
                  }}
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </Button>
                <Box sx={{ textAlign: "center", mt: 2 }}>
                  <Link
                    href="/admin/login"
                    variant="body2"
                    sx={{ color: "#6366f1" }}
                  >
                    Back to Login
                  </Link>
                </Box>
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
