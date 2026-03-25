import React from "react";
import { Box, Container, Typography, Grid, Link as MuiLink, IconButton } from "@mui/material";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import GitHubIcon from "@mui/icons-material/GitHub";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

const Footer = () => (
  <Box
    component="footer"
    sx={{
      background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
      color: "white",
      py: 6,
      mt: "auto"
    }}
  >
    <Container maxWidth="lg">
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <HowToVoteIcon sx={{ fontSize: 30 }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              VoteChain
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
            Secure, transparent, and decentralized voting powered by blockchain technology.
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <IconButton sx={{ color: "white", "&:hover": { color: "#6366f1" } }}>
              <GitHubIcon />
            </IconButton>
            <IconButton sx={{ color: "white", "&:hover": { color: "#6366f1" } }}>
              <TwitterIcon />
            </IconButton>
            <IconButton sx={{ color: "white", "&:hover": { color: "#6366f1" } }}>
              <LinkedInIcon />
            </IconButton>
          </Box>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Quick Links
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <MuiLink href="/" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Home
            </MuiLink>
            <MuiLink href="/election" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Elections
            </MuiLink>
            <MuiLink href="/result" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Results
            </MuiLink>
          </Box>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Resources
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <MuiLink href="#" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Documentation
            </MuiLink>
            <MuiLink href="#" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Help Center
            </MuiLink>
            <MuiLink href="#" sx={{ color: "white", opacity: 0.8, textDecoration: "none", "&:hover": { opacity: 1, color: "#6366f1" } }}>
              Privacy Policy
            </MuiLink>
          </Box>
        </Grid>

        <Grid item xs={12} md={3}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Contact
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
            Email: support@votechain.com
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Built with ❤️ using Blockchain
          </Typography>
        </Grid>
      </Grid>

      <Box
        sx={{
          borderTop: "1px solid rgba(255,255,255,0.1)",
          mt: 4,
          pt: 3,
          textAlign: "center"
        }}
      >
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          © {new Date().getFullYear()} VoteChain. All rights reserved. Powered by Ethereum Blockchain.
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default Footer;
