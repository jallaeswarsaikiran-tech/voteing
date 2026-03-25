import * as React from "react";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link } from "react-router-dom";
import { Box, Chip } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

export default function CardLayout(props) {
  // Use static image based on index for consistency
  const image = `https://picsum.photos/seed/${props.index}/400/250`;
  const link = "" + props.link;

  return (
    <Card 
      sx={{ 
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s",
        borderRadius: 3,
        overflow: "hidden",
        "&:hover": {
          transform: "translateY(-8px)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
        }
      }}
    >
      <CardMedia
        component="img"
        height="200"
        image={image}
        alt={props.title}
        sx={{
          objectFit: "cover"
        }}
      />
      <CardContent sx={{ flexGrow: 1, p: 3 }}>
        <Typography 
          gutterBottom 
          variant="h5" 
          component="div"
          sx={{ 
            fontWeight: 700,
            mb: 2,
            color: "#1e293b"
          }}
        >
          {props.title}
        </Typography>
        
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <PeopleIcon sx={{ color: "#6366f1", fontSize: 20 }} />
          <Chip
            label={`${props.candidates.length} Candidate${props.candidates.length !== 1 ? 's' : ''}`}
            size="small"
            sx={{
              bgcolor: "#ede9fe",
              color: "#6366f1",
              fontWeight: 600
            }}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <Typography 
            variant="body2" 
            sx={{ 
              fontWeight: 600,
              color: "#64748b",
              mb: 1
            }}
          >
            Featured Candidates:
          </Typography>
          {props.candidates.slice(0, 2).map((item, index) => {
            return (
              <Typography 
                key={index}
                variant="body2"
                sx={{
                  color: "#475569",
                  pl: 2,
                  py: 0.5,
                  borderLeft: "3px solid #e0e7ff"
                }}
              >
                • {item}
              </Typography>
            );
          })}
          {props.candidates.length > 2 && (
            <Typography 
              variant="body2" 
              sx={{ 
                color: "#6366f1",
                pl: 2,
                pt: 0.5,
                fontWeight: 600
              }}
            >
              +{props.candidates.length - 2} more
            </Typography>
          )}
        </Box>
      </CardContent>
      
      <CardActions sx={{ p: 3, pt: 0 }}>
        <Link to={link} state={{ info: props.info }} style={{ width: "100%" }}>
          <Button 
            fullWidth
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              py: 1.5,
              fontSize: "1rem",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 2,
              "&:hover": {
                background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                transform: "scale(1.02)"
              },
              transition: "all 0.3s"
            }}
          >
            View Details & Vote
          </Button>
        </Link>
      </CardActions>
    </Card>
  );
}
