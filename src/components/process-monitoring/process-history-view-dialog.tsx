/* eslint-disable react/prop-types */
import { Box, CircularProgress, Dialog, DialogContent, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@material-ui/core';
import React from 'react';
import HistoryIcon from '@mui/icons-material/History';
import { Close } from '@material-ui/icons';
import { darkPrimary } from 'src/colors';

export const ProcessHistoryViewDialog = (props) => {
  const { open, onClose, historyViewData } = props;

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
                      <Typography variant="h5">Status History</Typography>
                    </div>
                    <div><IconButton onClick={onClose}><Close /></IconButton></div>
                  </div>
                </TableCell>
              </TableRow>
            </TableHead>
            {historyViewData?.statusHistory?.map((item) => (
              <>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">{item?.status}</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Description
                    </TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                      {item?.description}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Percentage
                    </TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                        <CircularProgress
                        //   key={getRowValue?.id}
                          disableShrink
                          size={40}
                          thickness={3} value={+item?.percentage} variant="determinate"
                          sx={{
                            animationDuration: '550ms',
                            left: 0,
                          }}
                        />
                        <Box
                        //   key={getRowValue?.id}
                          sx={{
                            top: 0,
                            left: 0,
                            bottom: 0,
                            right: 0,
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
                            {item?.percentage || '0'}
                          </Typography>
                        </Box>
                      </Box>
                      {/* {item?.percentage} */}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </>
            ))}

          </Table>
        </DialogContent>
      </div>
    </Dialog>
  );
};
