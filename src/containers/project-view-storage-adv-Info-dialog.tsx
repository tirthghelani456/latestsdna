/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Dialog, DialogContent, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@material-ui/core';
import { Close } from '@material-ui/icons';
import React from 'react';
import HistoryIcon from '@mui/icons-material/History';
import { darkPrimary } from 'src/colors';

export const StrorageAnalysisAdvInfoView = (props) => {
  const { open, onClose, extensionData } = props;

  return (
    <Dialog
      onClose={() => {
        onClose();
      }}
      open={open}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: '810px',
          boxShadow: '0px 0px 0px 1px #65676E',
        }
      }}
    >
      <div
        style={{
          backgroundColor: '#000000',
          borderRadius: '8px',
          padding: '10px'
        }}
      >
        <DialogContent sx={{ p: '10px !important', maxWidth: '800px', borderRadius: '6px' }}>
          <Table sx={{ maxWidth: '1200px' }}>
            <TableHead>
              <TableRow>
                <TableCell colSpan={3} sx={{ p: 0, backgroundColor: '#506176' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 17px', }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <HistoryIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                      <Typography variant="h5">Extension Based Data</Typography>
                    </div>
                    <div><IconButton onClick={onClose}><Close /></IconButton></div>
                  </div>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableHead>
              <TableRow>
                <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                  <Typography variant="subtitle2">Count</Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              { Object.entries(extensionData?.extensionBasedCount || {})?.map(([keys, values], index) => (
                <TableRow
                  key={keys}
                  hover
                >
                  <TableCell sx={{ py: '8px', px: '16px' }}>
                    {keys}
                  </TableCell>
                  <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                    {values}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                  <Typography variant="subtitle2">Size</Typography>
                </TableCell>
              </TableRow>
              { Object.entries(extensionData?.extensionBasedSize || {})?.map(([keys, values], index) => (
                <TableRow
                  key={keys}
                  hover
                >
                  <TableCell sx={{ py: '8px', px: '16px' }}>
                    {keys}
                  </TableCell>
                  <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                    {values}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
      </div>
    </Dialog>
  );
};
