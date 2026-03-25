import { Breadcrumbs, Button, Box, Typography } from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import AddIcon from "@mui/icons-material/Add";

const ContentHeader = (props) => {
  const navigate = useNavigate();
  const url = window.location.pathname;
  const filename = url.substring(url.lastIndexOf("/admin") + 7);
  const data = filename.split("/").filter(item => item);

  const handleHomeClick = () => {
    navigate("/admin/dashboard");
  };

  const handleButtonClick = () => {
    if (props?.link) {
      navigate(props.link);
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Box 
        sx={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2
        }}
      >
        <Breadcrumbs 
          separator={<NavigateNextIcon fontSize="small" sx={{ color: "#94a3b8" }} />}
          aria-label="breadcrumb"
          sx={{
            "& .MuiBreadcrumbs-li": {
              fontSize: "0.95rem"
            }
          }}
        >
          <Typography
            sx={{
              color: "#667eea",
              fontWeight: 500,
              fontSize: "0.95rem",
              cursor: "pointer",
              "&:hover": {
                color: "#764ba2"
              }
            }}
            onClick={handleHomeClick}
          >
            Home
          </Typography>
          {data.map((item, index) => {
            const isLast = index === data.length - 1;
            return (
              <Typography
                key={index}
                sx={{
                  color: isLast ? "#1e293b" : "#64748b",
                  fontWeight: isLast ? 600 : 400,
                  textTransform: "capitalize",
                  fontSize: "0.95rem"
                }}
              >
                {item}
              </Typography>
            );
          })}
        </Breadcrumbs>
        
        {props?.title && (
          <Button 
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleButtonClick}
            disabled={!props?.link}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              px: 3,
              py: 1.2,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
              "&:hover": {
                background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                transform: "translateY(-2px)",
                boxShadow: "0 6px 20px rgba(102, 126, 234, 0.5)"
              },
              "&:disabled": {
                opacity: 0.6
              },
              transition: "all 0.3s"
            }}
          >
            {props.title}
          </Button>
        )}
      </Box>
      <Box 
        sx={{ 
          mt: 3,
          height: "2px",
          background: "linear-gradient(90deg, #667eea 0%, #764ba2 50%, transparent 100%)",
          borderRadius: "2px"
        }} 
      />
    </Box>
  );
};

export default ContentHeader;