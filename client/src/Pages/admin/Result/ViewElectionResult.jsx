import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Grid, Toolbar, Typography, Box, Button, Alert, Chip } from "@mui/material";
import Candidate from "../../../Components/Admin/Candidate";
import ContentHeader from "../../../Components/ContentHeader";
import axios from "axios";
import { serverLink } from "../../../Data/Variables";

const ViewElectionResult = () => {
  const location = useLocation();
  const data = location.state.info;
  const [electionData, setElectionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch election data to get resultsReleased status
  useEffect(() => {
    async function fetchElectionData() {
      try {
        const res = await axios.get(`${serverLink}/api/auth/elections`);
        const election = res.data.find(e => e.name === data.name);
        setElectionData(election);
      } catch (error) {
        console.error("Error fetching election data:", error);
      }
    }
    fetchElectionData();
  }, [data.name]);

  const handleReleaseResults = async () => {
    if (!electionData) return;
    
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await axios.post(`${serverLink}/api/auth/election/release-results/${electionData._id}`);
      setMessage({ type: 'success', text: 'Results released successfully! Voters can now view the results.' });
      setElectionData({ ...electionData, resultsReleased: true });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data || 'Failed to release results. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate winner
  const maxVotes = data.vote && data.vote.length > 0 ? Math.max(...data.vote) : 0;
  const winnerIndices = data.vote ? data.vote.map((v, i) => v === maxVotes ? i : -1).filter(i => i !== -1) : [];
  const isTie = winnerIndices.length > 1;
  const winner = winnerIndices.length === 1 ? data.candidates[winnerIndices[0]] : null;
  const totalVotes = data.vote ? data.vote.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="admin__content" style={{ width: '100%', maxWidth: '100%' }}>
      <ContentHeader />
      <Box sx={{ paddingBottom: 3, paddingX: { xs: 2, sm: 3, md: 4 }, width: '100%' }}>
        <Box sx={{ width: '100%', maxWidth: '100%' }}>
          {/* Header Section */}
          <Box sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: { xs: '20px', sm: '25px', md: '30px' },
            borderRadius: '10px',
            marginBottom: { xs: '20px', md: '30px' },
            textAlign: 'center'
          }}>
            <Typography 
              variant="h3" 
              sx={{ 
                color: '#fff', 
                fontWeight: 'bold', 
                marginBottom: '10px',
                fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' }
              }}
            >
              🏆 {data.name}
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#e0e0e0', 
                marginBottom: '20px',
                fontSize: { xs: '1rem', sm: '1.15rem', md: '1.25rem' }
              }}
            >
              Election Results
            </Typography>
            
            {electionData && (
              <Chip 
                label={electionData.resultsReleased ? "✅ Results Released" : "🔒 Results Not Released"}
                sx={{ 
                  background: electionData.resultsReleased ? '#10b981' : '#f59e0b',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: { xs: '12px', sm: '14px' },
                  padding: { xs: '3px 8px', sm: '5px 10px' }
                }}
              />
            )}
          </Box>

          {/* Stats Section */}
          <Grid container spacing={{ xs: 2, md: 3 }} sx={{ marginBottom: { xs: '20px', md: '30px' } }}>
            <Grid item xs={12} sm={4}>
              <Box sx={{ 
                background: '#f0f9ff',
                padding: { xs: '15px', md: '20px' },
                borderRadius: '10px',
                textAlign: 'center',
                border: '2px solid #667eea'
              }}>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    color: '#667eea', 
                    fontWeight: 'bold',
                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' }
                  }}
                >
                  {totalVotes}
                </Typography>
                <Typography 
                  variant="body1" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Total Votes Cast
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Box sx={{ 
                background: '#f0fdf4',
                padding: { xs: '15px', md: '20px' },
                borderRadius: '10px',
                textAlign: 'center',
                border: '2px solid #10b981'
              }}>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    color: '#10b981', 
                    fontWeight: 'bold',
                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' }
                  }}
                >
                  {data.candidates ? data.candidates.length : 0}
                </Typography>
                <Typography 
                  variant="body1" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Total Candidates
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Box sx={{ 
                background: '#fffbeb',
                padding: { xs: '15px', md: '20px' },
                borderRadius: '10px',
                textAlign: 'center',
                border: '2px solid #f59e0b'
              }}>
                <Typography 
                  variant="h4" 
                  sx={{ 
                    color: isTie ? '#dc2626' : '#f59e0b', 
                    fontWeight: 'bold',
                    fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' },
                    wordBreak: 'break-word',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {isTie ? '🤝 Election Tie' : (winner || 'N/A')}
                </Typography>
                <Typography 
                  variant="body1" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  {isTie ? `${winnerIndices.length} Candidates Tied` : 'Winner'}
                </Typography>
                {isTie && (
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      display: 'block', 
                      mt: 1, 
                      color: '#dc2626',
                      fontSize: { xs: '0.7rem', sm: '0.75rem' }
                    }}
                  >
                    {winnerIndices.map(i => data.candidates[i]).join(', ')}
                  </Typography>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Release Results Button */}
          {electionData && !electionData.resultsReleased && (
            <Box sx={{ marginBottom: '30px', textAlign: 'center' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleReleaseResults}
                disabled={loading}
                sx={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#fff',
                  padding: { xs: '12px 30px', md: '15px 40px' },
                  fontSize: { xs: '14px', md: '16px' },
                  fontWeight: 'bold',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  }
                }}
              >
                {loading ? '🔄 Releasing...' : '🚀 Release Results to Voters'}
              </Button>
            </Box>
          )}

          {/* Message Alert */}
          {message.text && (
            <Alert 
              severity={message.type} 
              sx={{ marginBottom: '20px' }}
              onClose={() => setMessage({ type: '', text: '' })}
            >
              {message.text}
            </Alert>
          )}

          {/* Candidates Grid */}
          <Typography 
            variant="h5" 
            sx={{ 
              marginBottom: { xs: '15px', md: '20px' }, 
              fontWeight: 'bold',
              fontSize: { xs: '1.25rem', sm: '1.5rem' }
            }}
          >
            Candidate Results
          </Typography>
          <Grid container spacing={{ xs: 2, sm: 2, md: 3 }}>
            {data.candidates != null &&
              data.candidates.map((item, index) => {
                const isWinner = winnerIndices.includes(index);
                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                    <Box sx={{ 
                      position: 'relative',
                      ...(isWinner && {
                        '&::before': {
                          content: isTie ? '"🤝"' : '"🏆"',
                          position: 'absolute',
                          top: '-10px',
                          right: '-10px',
                          fontSize: { xs: '30px', sm: '40px' },
                          zIndex: 1
                        }
                      })
                    }}>
                      <Candidate
                        username={item}
                        index={index}
                        id={data._id}
                        vote={data.vote[index]}
                      />
                    </Box>
                  </Grid>
                );
              })}
          </Grid>
        </Box>
      </Box>
    </div>
  );
};

export default ViewElectionResult;
