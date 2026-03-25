import * as React from "react";
import CssBaseline from "@mui/material/CssBaseline";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Box, Container, Typography, Button, Grid, Card, CardContent } from "@mui/material";
import { useNavigate } from "react-router-dom";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import SecurityIcon from "@mui/icons-material/Security";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import SpeedIcon from "@mui/icons-material/Speed";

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

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <SecurityIcon sx={{ fontSize: 50, color: "#6366f1" }} />,
      title: "Blockchain Security",
      description: "Every vote is recorded on the blockchain, ensuring transparency and immutability"
    },
    {
      icon: <VerifiedUserIcon sx={{ fontSize: 50, color: "#8b5cf6" }} />,
      title: "Verified Voting",
      description: "Secure authentication with facial recognition and wallet verification"
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 50, color: "#6366f1" }} />,
      title: "Real-time Results",
      description: "Instant vote counting with live blockchain verification"
    },
    {
      icon: <HowToVoteIcon sx={{ fontSize: 50, color: "#8b5cf6" }} />,
      title: "Easy to Use",
      description: "Simple and intuitive interface for seamless voting experience"
    }
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <main>
        {/* Hero Section */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            py: 12,
            minHeight: "70vh",
            display: "flex",
            alignItems: "center"
          }}
        >
          <Container maxWidth="lg">
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography
                  variant="h2"
                  component="h1"
                  gutterBottom
                  sx={{ fontWeight: 700, mb: 3 }}
                >
                  Secure Digital Voting
                </Typography>
                <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
                  Experience the future of democracy with blockchain-powered voting. 
                  Transparent, secure, and verifiable elections.
                </Typography>
                <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/election")}
                    sx={{
                      bgcolor: "white",
                      color: "#667eea",
                      px: 4,
                      py: 1.5,
                      fontSize: "1.1rem",
                      "&:hover": {
                        bgcolor: "#f3f4f6",
                        transform: "translateY(-2px)",
                        boxShadow: "0 10px 20px rgba(0,0,0,0.2)"
                      },
                      transition: "all 0.3s"
                    }}
                  >
                    View Elections
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate("/result")}
                    sx={{
                      borderColor: "white",
                      color: "white",
                      px: 4,
                      py: 1.5,
                      fontSize: "1.1rem",
                      "&:hover": {
                        borderColor: "white",
                        bgcolor: "rgba(255,255,255,0.1)",
                        transform: "translateY(-2px)"
                      },
                      transition: "all 0.3s"
                    }}
                  >
                    View Results
                  </Button>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center"
                  }}
                >
                  <img
                    style={{
                      width: "100%",
                      maxWidth: "500px",
                      borderRadius: "20px",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
                    }}
                    src="https://media.kasperskydaily.com/wp-content/uploads/sites/92/2020/10/16044143/M187_Digital-voting-header.png"
                    alt="Digital Voting"
                  />
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Features Section */}
        <Container maxWidth="lg" sx={{ py: 10 }}>
          <Typography
            variant="h3"
            align="center"
            gutterBottom
            sx={{ fontWeight: 700, mb: 2 }}
          >
            Why Choose Our Platform?
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Built with cutting-edge blockchain technology for maximum security
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    p: 3,
                    transition: "all 0.3s",
                    "&:hover": {
                      transform: "translateY(-10px)",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
                    }
                  }}
                >
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>

        {/* CTA Section */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            py: 8,
            textAlign: "center"
          }}
        >
          <Container maxWidth="md">
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
              Ready to Vote?
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Join thousands of voters using our secure blockchain platform
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/election")}
              sx={{
                bgcolor: "white",
                color: "#667eea",
                px: 5,
                py: 2,
                fontSize: "1.2rem",
                "&:hover": {
                  bgcolor: "#f3f4f6",
                  transform: "scale(1.05)",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
                },
                transition: "all 0.3s"
              }}
            >
              Start Voting Now
            </Button>
          </Container>
        </Box>
      </main>
    </ThemeProvider>
  );
}
