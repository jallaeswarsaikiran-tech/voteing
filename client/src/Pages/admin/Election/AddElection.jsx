import React from "react";
import { Button, Grid, Paper, Typography } from "@mui/material";
import { Box } from "@mui/system";
import InputField from "../../../Components/Form/InputField";
import InputTags from "../../../Components/Form/InputTags";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ContentHeader from "../../../Components/ContentHeader";

const AddElection = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const name = e.target.name.value;

      if (!name) {
        setError("Please enter election name");
        setLoading(false);
        return;
      }

      const data = { name, candidates };
      console.log("Submitting election:", data);

      const res = await axios.post("http://localhost:1322/api/auth/election/register", data);
      
      console.log("Response:", res.status);

      if (res.status === 201) {
        setSuccess("Election created successfully! Redirecting...");
        setTimeout(() => {
          navigate("/admin/election");
        }, 1500);
      }
    } catch (err) {
      console.error("Error creating election:", err);
      setError(err.response?.data || "Failed to create election. Please try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <div className="admin__content">
        <ContentHeader />
        <div className="content">
          <form onSubmit={handleSubmit} method="POST">
            <Paper elevation={3}>
              <Box px={3} py={2}>
                <Typography variant="h6" align="center" margin="dense">
                  Add Election
                </Typography>

                {error && (
                  <Box
                    sx={{
                      bgcolor: "#fee2e2",
                      color: "#dc2626",
                      p: 2,
                      borderRadius: 2,
                      mt: 2,
                      fontSize: "0.9rem"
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
                      mt: 2,
                      fontSize: "0.9rem"
                    }}
                  >
                    {success}
                  </Box>
                )}

                <Grid container pt={3} spacing={3}>
                  <Grid item xs={12} sm={12}>
                    <InputField 
                      label="Election Name *" 
                      name="name" 
                      fullWidth={true}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={12}>
                    <InputTags
                      setCandidates={setCandidates}
                      candidates={candidates}
                    />
                  </Grid>
                </Grid>
                <Box mt={3} sx={{ display: "flex", gap: 2 }}>
                  <Button 
                    type="submit" 
                    variant="contained"
                    disabled={loading}
                    sx={{
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      px: 4,
                      py: 1.5,
                      fontSize: "1rem",
                      fontWeight: 600,
                      textTransform: "none",
                      "&:hover": {
                        background: "linear-gradient(135deg, #5568d3 0%, #6941a8 100%)",
                        transform: "translateY(-2px)",
                        boxShadow: "0 10px 20px rgba(0,0,0,0.2)"
                      },
                      "&:disabled": {
                        background: "#cbd5e1",
                        color: "#94a3b8"
                      },
                      transition: "all 0.3s"
                    }}
                  >
                    {loading ? "Creating..." : "Create Election"}
                  </Button>
                  <Button 
                    variant="outlined"
                    onClick={() => navigate("/admin/election")}
                    disabled={loading}
                    sx={{
                      borderColor: "#6366f1",
                      color: "#6366f1",
                      px: 4,
                      py: 1.5,
                      fontSize: "1rem",
                      fontWeight: 600,
                      textTransform: "none",
                      "&:hover": {
                        borderColor: "#5568d3",
                        bgcolor: "rgba(102, 126, 234, 0.1)"
                      }
                    }}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            </Paper>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddElection;
