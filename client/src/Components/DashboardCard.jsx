import React from "react";
import { Card, CardContent, Typography, Box } from "@mui/material";
import GroupIcon from "@mui/icons-material/Group";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import PersonIcon from "@mui/icons-material/Person";

const iconMap = {
  Users: <GroupIcon sx={{ fontSize: 50 }} />,
  Candidates: <PersonIcon sx={{ fontSize: 50 }} />,
  Elections: <HowToVoteIcon sx={{ fontSize: 50 }} />
};

const colorMap = {
  Users: { gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", light: "#667eea" },
  Candidates: { gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", light: "#f093fb" },
  Elections: { gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", light: "#4facfe" }
};

const DashboardCard = ({ title, data }) => {
  const colors = colorMap[title] || colorMap.Users;
  const icon = iconMap[title] || iconMap.Users;

  return (
    <Card
      sx={{
        flex: 1,
        minWidth: "250px",
        borderRadius: 4,
        background: "white",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        transition: "all 0.3s ease",
        position: "relative",
        overflow: "hidden",
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: "0 12px 40px rgba(0,0,0,0.15)"
        },
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "5px",
          background: colors.gradient
        }
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography 
              variant="h6" 
              sx={{ 
                color: "#64748b",
                fontWeight: 600,
                mb: 2,
                fontSize: "0.95rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px"
              }}
            >
              {title}
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                fontWeight: 700,
                background: colors.gradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text"
              }}
            >
              {data}
            </Typography>
          </Box>
          <Box
            sx={{
              width: 70,
              height: 70,
              borderRadius: "50%",
              background: colors.gradient,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: `0 8px 20px ${colors.light}40`
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DashboardCard;
