import { Box, Tooltip } from '@mui/material';

/* eslint-disable react/prop-types */
export const ColorLabelsArray = ({ colorLabels = [] }) => (
  <Box display="flex" alignItems="center" gap="10px">
    {
      colorLabels.map(({ label, colorCode }) => (
        <Tooltip title={label}>
          <Box
            bgcolor={colorCode} height="17px" minWidth="17px" borderRadius="50%"
            sx={{ cursor: 'pointer' }}
          />
        </Tooltip>
      ))
    }
  </Box>
);
