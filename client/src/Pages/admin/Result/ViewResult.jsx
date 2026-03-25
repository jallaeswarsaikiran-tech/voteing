import React, { useContext, useEffect, useState } from "react";
import { TransactionContext } from "../../../context/TransactionContext";
import { Grid, Toolbar, Typography, Box } from "@mui/material";
import ElectionResult from "../../../Components/Admin/ElectionResult";
import ContentHeader from "../../../Components/ContentHeader";
import { getResult } from "../../../Data/Methods";

const ViewResult = () => {
  const { getAllTransactions } = useContext(TransactionContext);
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getData() {
      setLoading(true);
      const transactions = await getAllTransactions();
      const ans = await getResult(transactions);
      setResult(ans);
      setLoading(false);
    }
    getData();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="admin__content">
      <ContentHeader />
      <div style={{ paddingBottom: 25 }}>
        <Toolbar>
          <Box sx={{ width: '100%' }}>
            <Box sx={{ 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '30px',
              borderRadius: '10px',
              marginBottom: '30px',
              textAlign: 'center'
            }}>
              <Typography variant="h3" sx={{ color: '#fff', fontWeight: 'bold', marginBottom: '10px' }}>
                📊 Election Results
              </Typography>
              <Typography variant="body1" sx={{ color: '#e0e0e0' }}>
                View and manage election results. Release results to make them visible to voters.
              </Typography>
            </Box>

            {loading ? (
              <Box sx={{ textAlign: 'center', padding: '50px' }}>
                <Typography variant="h6" color="text.secondary">
                  Loading results...
                </Typography>
              </Box>
            ) : result.length === 0 ? (
              <Box sx={{ 
                textAlign: 'center', 
                padding: '50px',
                background: '#f5f5f5',
                borderRadius: '10px'
              }}>
                <Typography variant="h6" color="text.secondary">
                  📭 No results available yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ marginTop: '10px' }}>
                  Results will appear here once elections are completed and votes are cast.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {result.map((item, index) => {
                  return (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <ElectionResult
                        index={index}
                        title={item.name}
                        candidates={item.candidates}
                        info={item}
                        link={item.name}
                      />
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        </Toolbar>
      </div>
    </div>
  );
};

export default ViewResult;
