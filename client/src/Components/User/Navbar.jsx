import React from "react";
import { Toolbar, Typography, AppBar, Grid, Box, Button } from "@mui/material";
import HowToVoteOutlinedIcon from "@mui/icons-material/HowToVoteOutlined";
import { NavbarData } from "../../Data/NavbarData";
import { Link } from "react-router-dom";

export default function ButtonAppBar() {
  return (
    <>
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        <Toolbar sx={{ py: 1 }}>
          <Grid container spacing={0} alignItems="center">
            <Grid item xs={6} display="flex" alignItems="center">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  cursor: "pointer",
                  transition: "transform 0.3s",
                  "&:hover": {
                    transform: "scale(1.05)"
                  }
                }}
              >
                <HowToVoteOutlinedIcon sx={{ fontSize: 35 }} />
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 700,
                    letterSpacing: "0.5px"
                  }}
                >
                  VoteChain
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Grid container gap={4} justifyContent="flex-end" alignItems="center">
                {NavbarData.map((item, index) => {
                  return (
                    <Link 
                      to={item.link} 
                      key={index}
                      style={{ textDecoration: "none" }}
                    >
                      <Button
                        sx={{
                          color: "white",
                          fontSize: "1rem",
                          fontWeight: 500,
                          textTransform: "none",
                          px: 2,
                          py: 1,
                          borderRadius: "8px",
                          transition: "all 0.3s",
                          "&:hover": {
                            bgcolor: "rgba(255,255,255,0.15)",
                            transform: "translateY(-2px)"
                          }
                        }}
                      >
                        {item.title}
                      </Button>
                    </Link>
                  );
                })}
              </Grid>
            </Grid>
          </Grid>
        </Toolbar>
      </AppBar>
      <Toolbar sx={{ mb: 2 }} />
    </>
  );
}
