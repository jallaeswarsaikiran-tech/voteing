import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Button,
  Typography,
  Box,
  Grid,
  Paper,
  Autocomplete,
  TextField,
  Container,
  Alert,
} from "@mui/material";
import InputField from "../../../Components/Form/InputField";
import { serverLink } from "../../../Data/Variables";
import ContentHeader from "../../../Components/ContentHeader";
import InputTags from "../../../Components/Form/InputTags";
import { phases } from "../../../Data/Variables";
import LoopIcon from "@mui/icons-material/Loop";

const EditPhase = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function getData() {
      try {
        let link = `${serverLink}/api/auth/election/${id}`;
        let res = await axios.get(link);
        setData(res.data);
        setCandidates(res.data.candidates || []);
      } catch (error) {
        console.error("Error fetching election:", error);
        setError("Failed to load election data");
      }
    }
    getData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const name = e.target.name.value;
      const currentPhase = e.target.currentPhase.value;

      const newData = { name, currentPhase };
      const link = `${serverLink}/api/auth/phase/edit/${data._id}`;

      const res = await axios.post(link, newData);
      
      if (res.status === 201) {
        setSuccess("Phase updated successfully! Redirecting...");
        setTimeout(() => {
          navigate("/admin/phase");
        }, 1500);
      }
    } catch (err) {
      console.error("Error updating phase:", err);
      setError("Failed to update phase. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Box
      className="admin__content"
      sx={{
        flex: 1,
        bgcolor: "#f8fafc",
        minHeight: "100vh",
        p: 4,
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 1,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Edit Election Phase
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Update the current phase of the election
          </Typography>
        </Box>

        <ContentHeader />

        {data && (
          <Box sx={{ mt: 3 }}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3,
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
              }}
            >
              <Box
                sx={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  p: 3,
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  color: "white",
                }}
              >
                <LoopIcon sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Phase Configuration
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>
                    Manage election lifecycle and transitions
                  </Typography>
                </Box>
              </Box>

              <Box p={4}>
                <form onSubmit={handleSubmit} method="POST">
                  {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                      {error}
                    </Alert>
                  )}

                  {success && (
                    <Alert severity="success" sx={{ mb: 3 }}>
                      {success}
                    </Alert>
                  )}

                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <InputField
                        label="Election Name"
                        name="name"
                        fullWidth={true}
                        value={data.name}
                        disabled
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <Typography
                        variant="subtitle2"
                        sx={{ mb: 1, color: "#64748b", fontWeight: 600 }}
                      >
                        Candidates
                      </Typography>
                      <InputTags
                        setCandidates={setCandidates}
                        candidates={candidates}
                        readOnly
                      />
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Autocomplete
                        id="phase-selector"
                        options={phases}
                        defaultValue={data.currentPhase}
                        renderInput={(params) => (
                          <TextField
                            required
                            {...params}
                            name="currentPhase"
                            label="Current Phase"
                            sx={{
                              "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                "&:hover fieldset": {
                                  borderColor: "#667eea",
                                },
                              },
                            }}
                          />
                        )}
                      />
                      <Typography
                        variant="caption"
                        sx={{ mt: 1, display: "block", color: "#64748b" }}
                      >
                        Select the current phase of the election
                      </Typography>
                    </Grid>
                  </Grid>

                  <Box mt={4} sx={{ display: "flex", gap: 2 }}>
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
                          boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                        },
                        "&:disabled": {
                          background: "#cbd5e1",
                          color: "#94a3b8",
                        },
                        transition: "all 0.3s",
                      }}
                    >
                      {loading ? "Updating..." : "Update Phase"}
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => navigate("/admin/phase")}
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
                          bgcolor: "rgba(102, 126, 234, 0.1)",
                        },
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </form>
              </Box>
            </Paper>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default EditPhase;
