import React, { useEffect, useState } from "react";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import { Avatar, Dialog, DialogContent, IconButton, Box } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { stringToColor, stringToAv, getAvatarUrl } from "../../Data/Methods";
import { serverLink } from "../../Data/Variables";

const Candidate = (props) => {
  const [data, setData] = useState("");
  const [openImage, setOpenImage] = useState(false);

  useEffect(() => {
    async function getData() {
      let res = await axios.get(`${serverLink}/api/auth/candidate/${props.username}`);
      let user = res.data;
      setData(user);
    }
    getData();
  }, [props.username]);

  const handleImageClick = () => {
    if (data.avatar) {
      setOpenImage(true);
    }
  };

  const handleCloseImage = () => {
    setOpenImage(false);
  };

  return (
    <>
      <Card sx={{ maxWidth: 345, borderRadius: 3 }}>
        <CardMedia
          sx={{
            display: "flex",
            justifyContent: "center",
            height: "285px",
            alignItems: "center",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          }}
        >
          <Avatar
            src={getAvatarUrl(data.avatar)}
            aria-label="recipe"
            onClick={handleImageClick}
            sx={{
              width: "200px",
              height: "200px",
              fontSize: "50px",
              bgcolor: stringToColor((data.firstName || "") + " " + (data.lastName || "")),
              border: "6px solid white",
              boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
              cursor: data.avatar ? 'pointer' : 'default',
              transition: 'transform 0.2s',
              '&:hover': data.avatar ? {
                transform: 'scale(1.05)',
              } : {},
              // Ensure image fits perfectly in circle
              '& img': {
                objectFit: 'cover',
                width: '100%',
                height: '100%',
                borderRadius: '50%'
              }
            }}
          >
            {!data.avatar && data !== "" && stringToAv(data.firstName, data.lastName)}
          </Avatar>
        </CardMedia>
        <CardContent>
          <Typography gutterBottom variant="h5" component="div" sx={{ fontWeight: 600 }}>
            {data.firstName} {data.lastName}
          </Typography>
          {data.partyName && (
            <Typography variant="body1" sx={{ color: "#667eea", fontWeight: 600, mb: 1 }}>
              🏛️ {data.partyName}
            </Typography>
          )}
          <Typography variant="body2" color="text.secondary" component="div">
            {data !== null && (
              <>
                <Typography sx={{ mb: 0.5 }}>
                  <strong>Username:</strong> {props.username}
                </Typography>
                <Typography sx={{ mb: 0.5 }}>
                  <strong>Total Votes:</strong> {props.vote}
                </Typography>
                <Typography>
                  <strong>Location:</strong> {data.location}
                </Typography>
              </>
            )}
          </Typography>
        </CardContent>
        <CardActions>
          {/* <Button size="small" onClick={() => handleClick(data._id)}>
            Vote
          </Button> */}
        </CardActions>
      </Card>

      {/* Full Image Dialog */}
      <Dialog
        open={openImage}
        onClose={handleCloseImage}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden'
          }
        }}
      >
        <IconButton
          onClick={handleCloseImage}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'white',
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            '&:hover': {
              bgcolor: 'rgba(0, 0, 0, 0.7)',
            },
            zIndex: 1
          }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent sx={{ p: 0, bgcolor: '#000' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '400px',
              maxHeight: '80vh'
            }}
          >
            <img
              src={getAvatarUrl(data.avatar)}
              alt={`${data.firstName} ${data.lastName}`}
              style={{
                maxWidth: '100%',
                maxHeight: '80vh',
                objectFit: 'contain'
              }}
            />
          </Box>
          <Box sx={{ p: 2, bgcolor: 'white', textAlign: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {data.firstName} {data.lastName}
            </Typography>
            {data.partyName && (
              <Typography variant="body1" sx={{ color: "#667eea", fontWeight: 600 }}>
                🏛️ {data.partyName}
              </Typography>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Candidate;
