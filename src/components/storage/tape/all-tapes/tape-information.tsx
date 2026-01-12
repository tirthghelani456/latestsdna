/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, FC } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@material-ui/core';
import { darkPrimary } from 'src/colors';
import { Close, Info } from '@material-ui/icons';
import { IconButton, Paper } from '@mui/material';
import { DownloadLogs } from '../tape-devices/download-logs';

interface TapeInformationDialogProps {
  onClose: () => void;
  open: boolean;
  tapeData?: any
  loading?: boolean
}

export const TapeInformationDialog: FC<TapeInformationDialogProps> = (props) => {
  const { open, onClose, tapeData, loading = false } = props;
  const [openLogs, setOpenLogs] = useState('');

  return (
    <>
      <Dialog
        onClose={() => {
          onClose();
        }}
        open={open}
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: '1000px',
            boxShadow: '0px 0px 0px 1px #65676E',
          }
        }}
      >
        {loading ? (
          <Box style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress />
          </Box>
        ) : (
          <DialogContent style={{ padding: '24px' }}>
            {/* <TableContainer sx={{ padding: '1px', borderRadius: '6px' }}> */}

            <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0px 0px 20px 16px', }}>
              <Box style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Info sx={{ color: 'text.secondary' }} fontSize="large" />
                <Typography variant="h5">{`Tape Information - ${tapeData?.serial}`}</Typography>
              </Box>
              <IconButton onClick={onClose}><Close sx={{ color: '#506176DB' }} /></IconButton>
            </Box>

            <Box>
              {/* Verification Information */}
              <Table sx={{ maxWidth: '1200px', borderBottom: '2px solid #1E212A' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">Verification Run</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow key="date" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Date</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>{tapeData?.verifyDate}</TableCell>
                  </TableRow>
                  <TableRow key="Result" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Result</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>{tapeData?.verifyResult}</TableCell>
                  </TableRow>
                  <TableRow key="Reports" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Reports</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                      <Typography variant="body2">{tapeData?.verifyReports}</Typography>
                      <Button size="small" variant="text" sx={{ minWidth: '110px', p: 0, minHeight: 'fit-content' }} onClick={() => setOpenLogs('verify')}>View Logs</Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              {/* Duplication Information */}
              <Table style={{ maxWidth: '1200px', marginTop: '20px' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">Duplication Run</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow key="date" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Date</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>{tapeData?.duplicateDate}</TableCell>
                  </TableRow>
                  <TableRow key="Result" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Result</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>{tapeData?.duplicateResult}</TableCell>
                  </TableRow>
                  <TableRow key="Reports" hover>
                    <TableCell sx={{ py: '8px', px: '16px', width: '140px' }}>Reports</TableCell>
                    <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                      <Typography variant="body2">{tapeData?.duplicateReports}</Typography>
                      <Button size="small" variant="text" sx={{ p: 0, minWidth: '110px', minHeight: 'fit-content' }} onClick={() => setOpenLogs('duplicate')}>View Logs</Button>
                    </TableCell>
                  </TableRow>
                </TableBody>

              </Table>
            </Box>
            {/* </TableContainer> */}
          </DialogContent>
        )}
      </Dialog>
      {
        openLogs?.length > 0
        && (
          <DownloadLogs
            open={openLogs?.length > 0}
            handleClose={() => setOpenLogs('')}
            parent={openLogs}
            tapeSerials={openLogs === 'verify' ? tapeData?.serial : ''}
            isSingleTapeLog={openLogs === 'verify'}
          />
        )
      }
    </>
  );
};
