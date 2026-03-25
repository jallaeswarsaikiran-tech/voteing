import * as React from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { Box, Paper } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#667eea",
    },
    secondary: {
      main: "#764ba2",
    },
  },
});

export default function DataTable(props) {
  return (
    <ThemeProvider theme={theme}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <Box sx={{ width: "100%" }}>
          <DataGrid
            getRowId={(row) => row._id}
            autoHeight
            rows={props.rows}
            pageSize={25}
            columns={props.columns}
            checkboxSelection={props.checkboxSelection ? false : true}
            disableSelectionOnClick
            components={{ Toolbar: GridToolbar }}
            sx={{
              border: "none",
              "& .MuiDataGrid-columnHeaders": {
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                fontSize: "0.95rem",
                fontWeight: 600,
                borderRadius: 0,
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 700,
              },
              "& .MuiDataGrid-row": {
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "rgba(102, 126, 234, 0.08)",
                  transform: "scale(1.001)",
                },
              },
              "& .MuiDataGrid-cell": {
                borderBottom: "1px solid #f1f5f9",
                fontSize: "0.9rem",
              },
              "& .MuiDataGrid-toolbarContainer": {
                padding: "16px",
                backgroundColor: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
                "& .MuiButton-root": {
                  color: "#667eea",
                  fontWeight: 500,
                },
              },
              "& .MuiDataGrid-footerContainer": {
                backgroundColor: "#f8fafc",
                borderTop: "1px solid #e2e8f0",
              },
              "& .MuiCheckbox-root": {
                color: "#667eea",
                "&.Mui-checked": {
                  color: "#667eea",
                },
              },
              "& .MuiDataGrid-selectedRowCount": {
                color: "#667eea",
              },
            }}
          />
        </Box>
      </Paper>
    </ThemeProvider>
  );
}
