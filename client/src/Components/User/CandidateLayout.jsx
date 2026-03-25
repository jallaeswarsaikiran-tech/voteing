import React, { useEffect, useState } from "react";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Avatar, Backdrop, CircularProgress, Box, Fade, Zoom, Dialog, DialogContent, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { stringToAv, stringToColor, getAvatarUrl } from "../../Data/Methods";
import { serverLink, isFaceRecognitionEnable } from "../../Data/Variables";
import { useNavigate } from "react-router-dom";

const CandidateLayout = (props) => {
  const navigate = useNavigate();
  const [data, setData] = useState("");
  const [msg, setMsg] = useState("");
  const link = "/login";

  const [loading, setLoading] = useState(false);
  const [statusIcon, setStatusIcon] = useState("camera");
  const [openImage, setOpenImage] = useState(false);

  const handleClick = async (id) => {
    setLoading(true);
    if (isFaceRecognitionEnable) {
      setStatusIcon("camera");
      setMsg("📷 Initializing Camera... Please wait");
      
      // Small delay to show message
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMsg("📷 Camera Window Opening - Look at the camera window");
      
      try {
        // Call face recognition API
        const res = await axios.post(`${serverLink}/api/auth/op`);
        
        // Comprehensive response validation
        if (!res) {
          throw new Error("No response received from face recognition service");
        }
        
        if (!res.data) {
          throw new Error("Empty response from face recognition service");
        }
        
        // Check for API error responses
        if (res.data.error || res.data.success === false) {
          const errorMessage = res.data.message || res.data.error || "Face recognition failed";
          throw new Error(errorMessage);
        }
        
        // Validate username in response
        if (!res.data.username || typeof res.data.username !== 'string' || res.data.username.trim() === '') {
          throw new Error("Invalid username returned from face recognition");
        }
        
        const userName = res.data.username.trim();
        setStatusIcon("success");
        setMsg(`✓ Face Detected: ${userName} - Verifying user...`);

        // Verify user exists in database
        let userRes;
        try {
          userRes = await axios.get(`${serverLink}/api/auth/user/username/${userName}`);
        } catch (userErr) {
          console.error("User lookup error:", userErr);
          throw new Error(`Failed to verify user '${userName}' in database: ${userErr.response?.data || userErr.message}`);
        }
        
        // Validate user response
        if (!userRes || !userRes.data) {
          throw new Error(`No data returned when looking up user '${userName}'`);
        }
        
        if (!Array.isArray(userRes.data) || userRes.data.length === 0) {
          throw new Error(`User '${userName}' not found in database. Please contact administrator.`);
        }
        
        const user = userRes.data[0];
        
        // Validate user object
        if (!user || !user._id || !user.username) {
          throw new Error(`Invalid user data returned for '${userName}'`);
        }
        
        // Check user approval status
        if (user.registrationStatus !== 'approved') {
          throw new Error(`User '${userName}' is not approved for voting. Status: ${user.registrationStatus}. Please contact administrator.`);
        }
        
        // Prepare voting data
        const votingData = {
          candidate_id: data._id,
          candidate_username: props.username,
          election_id: props.id,
          user_id: user._id,
          user_username: user.username,
        };
        
        // Validate voting data completeness
        if (!votingData.candidate_id || !votingData.election_id || !votingData.user_id) {
          throw new Error("Incomplete voting data. Please try again.");
        }

        setMsg("✓ Verification Complete! Redirecting...");
        
        // Small delay to show success message
        setTimeout(() => {
          setMsg("");
          setLoading(false);
          navigate(link, { state: { info: votingData } });
        }, 1500);

      } catch (err) {
        console.error("Face recognition error:", err);
        
        // Determine error type and show appropriate message
        let errorTitle = "Face Recognition Failed";
        let errorMessage = "";
        let troubleshooting = [];
        
        if (err.response) {
          // Server responded with error status
          const status = err.response.status;
          const serverError = err.response.data;
          
          switch (status) {
            case 404:
              errorTitle = "Face Not Recognized";
              errorMessage = serverError.message || "Your face was not found in our database.";
              troubleshooting = [
                "Ensure you are a registered user",
                "Check if your face image exists in the system",
                "Try better lighting conditions",
                "Face the camera directly"
              ];
              break;
              
            case 403:
              errorTitle = "Access Denied";
              errorMessage = serverError.message || "You are not authorized to vote.";
              troubleshooting = [
                "Check if your account is approved",
                "Contact administrator for account status",
                "Verify your registration is complete"
              ];
              break;
              
            case 500:
              errorTitle = "Camera/System Error";
              errorMessage = serverError.message || "Face recognition system error.";
              troubleshooting = [
                "Check if camera is connected and working",
                "Close other applications using the camera",
                "Restart your browser",
                "Try again in a few moments"
              ];
              break;
              
            default:
              errorMessage = serverError.message || serverError.error || `Server error (${status})`;
              troubleshooting = [
                "Check your internet connection",
                "Try refreshing the page",
                "Contact technical support"
              ];
          }
        } else if (err.request) {
          // Network error - no response received
          errorTitle = "Connection Error";
          errorMessage = "Unable to connect to face recognition service.";
          troubleshooting = [
            "Check your internet connection",
            "Verify the server is running",
            "Try refreshing the page",
            "Contact technical support if problem persists"
          ];
        } else {
          // Other errors (validation, etc.)
          errorMessage = err.message || "An unexpected error occurred.";
          troubleshooting = [
            "Try the face recognition process again",
            "Ensure good lighting conditions",
            "Face the camera directly",
            "Contact support if problem continues"
          ];
        }
        
        // Show detailed error message
        const fullErrorMessage = `${errorTitle}\n\n${errorMessage}\n\nTroubleshooting:\n${troubleshooting.map((tip, index) => `${index + 1}. ${tip}`).join('\n')}`;
        
        alert(`❌ ${fullErrorMessage}`);
        
        setMsg("");
        setLoading(false);
        return;
      }
    } else {
      // Face recognition disabled - prompt for username
      const username = prompt("Enter your username:");
      if (!username || username.trim() === '') {
        setLoading(false);
        return;
      }

      const cleanUsername = username.trim();
      setMsg(`🔍 Verifying user: ${cleanUsername}`);
      
      try {
        const userRes = await axios.get(`${serverLink}/api/auth/user/username/${cleanUsername}`);
        
        // Validate response
        if (!userRes || !userRes.data) {
          throw new Error("No response received from user verification service");
        }
        
        if (!Array.isArray(userRes.data) || userRes.data.length === 0) {
          throw new Error(`User '${cleanUsername}' not found in database`);
        }
        
        const user = userRes.data[0];
        
        // Validate user data
        if (!user || !user._id || !user.username) {
          throw new Error(`Invalid user data for '${cleanUsername}'`);
        }
        
        // Check approval status
        if (user.registrationStatus !== 'approved') {
          throw new Error(`User '${cleanUsername}' is not approved for voting. Status: ${user.registrationStatus}`);
        }

        const sendingData = {
          candidate_id: data._id,
          candidate_username: props.username,
          election_id: props.id,
          user_id: user._id,
          user_username: user.username,
        };
        
        // Validate voting data
        if (!sendingData.candidate_id || !sendingData.election_id || !sendingData.user_id) {
          throw new Error("Incomplete voting data prepared");
        }
        
        setMsg("✓ User verified! Redirecting...");
        
        setTimeout(() => {
          setMsg("");
          setLoading(false);
          navigate(link, { state: { info: sendingData } });
        }, 1000);
        
      } catch (err) {
        console.error("User verification error:", err);
        
        let errorMessage = "";
        let troubleshooting = [];
        
        if (err.response) {
          const status = err.response.status;
          switch (status) {
            case 404:
              errorMessage = `User '${cleanUsername}' not found in our system.`;
              troubleshooting = [
                "Check if you entered the correct username",
                "Verify you are registered in the system",
                "Contact administrator if you believe this is an error"
              ];
              break;
            case 500:
              errorMessage = "Server error during user verification.";
              troubleshooting = [
                "Try again in a few moments",
                "Check your internet connection",
                "Contact technical support if problem persists"
              ];
              break;
            default:
              errorMessage = `Server error (${status}) during verification.`;
              troubleshooting = [
                "Try refreshing the page",
                "Check your internet connection",
                "Contact technical support"
              ];
          }
        } else if (err.request) {
          errorMessage = "Unable to connect to user verification service.";
          troubleshooting = [
            "Check your internet connection",
            "Verify the server is running",
            "Try refreshing the page"
          ];
        } else {
          errorMessage = err.message || "User verification failed.";
          troubleshooting = [
            "Ensure you entered a valid username",
            "Check if you are registered and approved",
            "Try again or contact support"
          ];
        }
        
        const fullMessage = `❌ User Verification Failed\n\n${errorMessage}\n\nTroubleshooting:\n${troubleshooting.map((tip, index) => `${index + 1}. ${tip}`).join('\n')}`;
        
        alert(fullMessage);
        setMsg("");
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    async function getData() {
      let res = await axios.get(`${serverLink}/api/auth/candidate/${props.username}`);
      let user = res.data;
      setData(user);
    }
    getData();
    // eslint-disable-next-line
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
      <Backdrop
        sx={{ 
          color: "#fff", 
          zIndex: (theme) => theme.zIndex.drawer + 1,
          flexDirection: "column",
          gap: 3,
          background: "rgba(0, 0, 0, 0.95)"
        }}
        open={loading}
      >
        <Fade in={loading} timeout={800}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              p: 3,
              borderRadius: 3,
              background: "rgba(255, 255, 255, 0.05)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              maxWidth: "500px"
            }}
          >
            {/* Face Emoji or Verified Animation */}
            {statusIcon === "camera" ? (
              <Box
                sx={{
                  fontSize: "80px",
                  animation: "scanning 2s ease-in-out infinite",
                  filter: "drop-shadow(0 0 20px rgba(74, 222, 128, 0.5))"
                }}
              >
                😊
              </Box>
            ) : (
              <Zoom in={statusIcon === "success"} timeout={600}>
                <Box
                  sx={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {/* Verified Badge */}
                  <Box
                    sx={{
                      fontSize: "80px",
                      animation: "verifiedPulse 1s ease-out",
                      position: "relative"
                    }}
                  >
                    ✅
                  </Box>
                  {/* Success Ring */}
                  <Box
                    sx={{
                      position: "absolute",
                      width: "120px",
                      height: "120px",
                      borderRadius: "50%",
                      border: "4px solid #22c55e",
                      animation: "successRing 1s ease-out"
                    }}
                  />
                </Box>
              </Zoom>
            )}
            
            <CircularProgress 
              color="inherit" 
              size={50}
              sx={{ color: "#4ade80" }}
            />
            
            <Typography 
              variant="h6" 
              sx={{ 
                textAlign: "center",
                fontWeight: 600,
                textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                maxWidth: "450px",
                lineHeight: 1.4,
                fontSize: "1.1rem"
              }}
            >
              {msg}
            </Typography>
          </Box>
        </Fade>
        
        <style>
          {`
            @keyframes scanning {
              0%, 100% { 
                transform: scale(1) rotate(0deg);
                filter: drop-shadow(0 0 20px rgba(74, 222, 128, 0.5));
              }
              25% { 
                transform: scale(1.1) rotate(-5deg);
                filter: drop-shadow(0 0 30px rgba(74, 222, 128, 0.8));
              }
              50% { 
                transform: scale(1.15) rotate(0deg);
                filter: drop-shadow(0 0 40px rgba(74, 222, 128, 1));
              }
              75% { 
                transform: scale(1.1) rotate(5deg);
                filter: drop-shadow(0 0 30px rgba(74, 222, 128, 0.8));
              }
            }
            
            @keyframes verifiedPulse {
              0% { 
                transform: scale(0) rotate(-180deg);
                opacity: 0;
              }
              50% { 
                transform: scale(1.3) rotate(10deg);
              }
              100% { 
                transform: scale(1) rotate(0deg);
                opacity: 1;
              }
            }
            
            @keyframes successRing {
              0% { 
                transform: scale(0);
                opacity: 1;
              }
              100% { 
                transform: scale(2);
                opacity: 0;
              }
            }
          `}
        </style>
      </Backdrop>

      <Card 
        sx={{ 
          maxWidth: 400,
          borderRadius: 4,
          overflow: "hidden",
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-8px)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
          }
        }}
      >
        {/* Header with gradient */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            height: "120px",
            position: "relative"
          }}
        />
        
        {/* Avatar positioned over gradient */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: "-80px",
            mb: 2
          }}
        >
          <Avatar
            src={getAvatarUrl(data.avatar)}
            onClick={handleImageClick}
            sx={{
              width: 160,
              height: 160,
              fontSize: "3rem",
              bgcolor: stringToColor((data.firstName || "") + " " + (data.lastName || "")),
              border: "6px solid white",
              boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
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
        </Box>

        <CardContent sx={{ textAlign: "center", pt: 0, pb: 2 }}>
          {/* Candidate Name */}
          {data !== null && data.firstName && (
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 700,
                mb: 1,
                color: "#1e293b"
              }}
            >
              {data.firstName} {data.lastName}
            </Typography>
          )}

          {/* Party Name */}
          {data !== null && data.partyName && (
            <Typography 
              variant="h6" 
              sx={{ 
                color: "#667eea",
                fontWeight: 600,
                mb: 2,
                fontSize: "1.1rem"
              }}
            >
              🏛️ {data.partyName}
            </Typography>
          )}

          {/* Location Only */}
          {data !== null && data.location && (
            <Box 
              sx={{ 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                gap: 1,
                p: 1.5,
                bgcolor: "#f8fafc",
                borderRadius: 2
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500, color: "#475569" }}>
                📍 {data.location}
              </Typography>
            </Box>
          )}
        </CardContent>

        <CardActions sx={{ justifyContent: "center", pb: 3, pt: 0 }}>
          <Button 
            size="large"
            onClick={() => handleClick(data._id)}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              px: 6,
              py: 1.5,
              fontSize: "1rem",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 3,
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
              "&:hover": {
                background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                transform: "translateY(-2px)",
                boxShadow: "0 8px 25px rgba(102, 126, 234, 0.5)"
              },
              transition: "all 0.3s"
            }}
          >
            Cast Vote
          </Button>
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

export default CandidateLayout;
