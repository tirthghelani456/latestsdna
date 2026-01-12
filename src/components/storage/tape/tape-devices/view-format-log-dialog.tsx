/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  IconButton,
  TextField,
  Typography
} from '@material-ui/core';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { useState, useEffect, useCallback } from 'react';
import { SdTable } from 'src/shared/components/sd-table';
import { darkPrimary } from 'src/colors';
import { GridColDef, GridFooterContainer, GridRowSelectionModel, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdInput } from 'src/shared/components/sd-input';
import { StorageService } from 'src/api/storage-service';
import debounce from 'src/shared/utils/debounce';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import Draggable from 'react-draggable';
import Paper from '@mui/material/Paper';

const DraggableBrowser = (props) => (
  <Draggable handle="#draggableDialog1" cancel={'[class*="MuiDialogContent-root"]'}>
    <Paper {...props} />
  </Draggable>
);

export default DraggableBrowser;

interface ViewFormatLogDialogProps {
  isDialogOpen: boolean;
  handleDialogClose?: (result?: any) => void;
  data: any;
  onSubmit?: (data: any[]) => void;
  selectedData: any[];
  closeParent?: () => void;
  parent?: string;
}

export const ViewFormatLogDialog = (props: ViewFormatLogDialogProps) => {
  const { isDialogOpen, handleDialogClose, data, onSubmit, selectedData, closeParent, parent } = props;
  const [formateLogs, setFormateLogs] = useState({ loading: true, data: [] });
  const [filter, setFilter] = useState<string>('');
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>(selectedData);
  const [tapeWarningModel, setTapeWarningModel] = useState(false);
  const [tapSerialErrorMsg, setTapSerialErrorMsg] = useState('');

  const getTapeData = useCallback(async (filterValue) => {
    const { autoLoaderId, clientId, deviceId, requestType, repoGuid, deviceGeneration } = data;
    setFormateLogs((prev) => ({ ...prev, loading: true }));
    try {
      const result = await StorageService.getTapeFormat(deviceId, autoLoaderId, clientId, filterValue, requestType, repoGuid, deviceGeneration);
      if (result.success === '0') {
        setTapSerialErrorMsg(result.message);
        setTapeWarningModel(true);
      }
      setFormateLogs((prev) => ({ ...prev, data: ['format', 'verify'].includes(parent) ? result?.result?.items?.filter((e) => (parent === 'format' ? e?.insystem !== 'true' : e?.insystem !== 'false')) : result?.result?.items, loading: false }));
      setRowSelectionModel(selectedData);
    } catch (error) {
      console.error(error);
      setFormateLogs({ loading: false, data: [] });
    }
  }, [data]);

  const handleChange = (event: any) => {
    const { value } = event.target;
    setFilter(value);
    debounce(() => {
      getTapeData(value);
    }, 1000);
  };

  useEffect(() => {
    getTapeData('');
    return () => {
      setFormateLogs(() => ({ loading: true, data: [] }));
    };
  }, []);

  const columns: GridColDef[] = [
    { field: 'tapeSerial', headerName: 'Tape Serial', disableColumnMenu: true, renderCell: (params: GridValueGetterParams) => params.row.tapeSerial },
    {
      field: 'id',
      headerName: 'Item ID',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => params.row.id,
    },
    {
      field: 'location',
      headerName: 'Location',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => params.row.location,
    },
    {
      field: 'insystem',
      headerName: 'Part of System',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => params.row.insystem,
    }
  ];

  function CustomFooter() {
    return (
      <GridFooterContainer sx={{
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      >
        <Typography sx={{
          fontFamily: 'Inter',
          fontSize: '12px',
          fontWeight: '400',
          lineHeight: '19px',
          letterSpacing: '0.15px',
          textAlign: 'right',
          marginRight: '20px',
        }}
        >
          {
            rowSelectionModel.length > 0 ? `${rowSelectionModel.length} tape(s) selected.` : 'No tape(s) selected.'
          }

        </Typography>
      </GridFooterContainer>
    );
  }

  return (
    <>
      <Dialog
        PaperProps={{
          sx: {
            width: '980px',
            height: '672px',
            '.css-x9r57h-MuiModal-root-MuiDialog-root': {
              paddingTop: '10px'
            }
          },
        }}
        maxWidth="xl"
        open={isDialogOpen}
        onClose={handleDialogClose}
        PaperComponent={DraggableBrowser}
      >
        <Box id="draggableDialog1" style={{ cursor: 'move', height: '30px' }}>
          <IconButton
            aria-label="close"
            onClick={handleDialogClose}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box>
          <Box padding="0 33px">
            <Typography
              variant="h5"
            >
              {`Select tapes you would like to ${parent}`}
            </Typography>
            <Typography
              variant="body2" color="text.secondary"
              sx={{ margin: '10px 0px' }}
            >
              {`Please find the tapes you would like to ${parent}. Tapes can be searched using extact names, wildcards (*) or range of tapes (e.g. AYX400-AYX499).
              You can also search for multiple criteria (e.g. AYS400 AYX60* AYX500-AYX505).`}
            </Typography>
          </Box>
        </Box>
        <DialogContent style={{
          padding: '0px 32px 35px',
          overflowY: 'hidden'
        }}
        >
          <Box sx={{
            background: 'linear-gradient(0deg, rgba(54, 48, 137, 0.5), rgba(54, 48, 137, 0.5)), #506176',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            padding: '18px 20px 22px',
            marginTop: '10px',
            borderTopLeftRadius: '6px',
            borderTopRightRadius: '6px'
          }}
          >
            <Box sx={{
              display: 'flex',
              flexDirection: 'row',
              marginTop: '4px'
            }}
            >
              <Typography
                sx={{
                  width: '113px',
                  height: '27px',
                  fontFamily: 'Inter',
                  fontWeight: '600',
                  fontSize: '18px',
                  lineHeight: '150%',
                }}
              >
                Select Tapes
              </Typography>
            </Box>
            <Box>
              <SdInput
                placeholder="Search Tapes"
                variant="outlined"
                value={filter}
                onChange={handleChange}
                sx={{
                  width: '610px',
                  height: '32px',
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment
                      position="start"
                      sx={{
                        height: '17px',
                        width: '17px',
                        margin: '3px 11px 0px 0px',
                      }}
                    >
                      <SearchIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment
                      position="end"
                    >
                      <CloseIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Box>
          </Box>
          <Box sx={{ height: 'calc(100% - 70px)', width: '100%', }}>
            <SdTable
              columns={columns}
              rows={formateLogs.data}
              headerColor={darkPrimary.dark}
              loading={formateLogs.loading}
              rowUniqFieldName="tapeSerial"
              autoHeight={false}
              checkboxSelection
              hideFooterPagination
              hideFooterRowCount
              sdTableStyle={{
                borderTopLeftRadius: '0px',
                borderTopRightRadius: '0px',
              }}
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(newRowSelectionModel) => {
                setRowSelectionModel(newRowSelectionModel);
              }}
              components={{ Footer: () => <CustomFooter /> }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{
          display: 'flex',
        }}
        >
          <Box sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'flex-end'
          }}
          >
            <Button
              size="small"
              variant="outlined"
              type="submit"
              sx={{
                m: '0 11px',
              }}
              onClick={handleDialogClose}
            >
              Cancel
            </Button>
            <Button size="small" onClick={() => { onSubmit(rowSelectionModel); }}>
              Add Selected Tape
            </Button>
          </Box>
        </DialogActions>

      </Dialog>

      <ConfirmationDialog
        message={tapSerialErrorMsg}
        onCancel={() => { setTapeWarningModel(false); handleDialogClose(); }}
        open={tapeWarningModel}
        // cancelText="Ok"
        confirmText="Ok"
        onConfirm={() => {
          setTapeWarningModel(false);
          handleDialogClose();
        }}
        // cancelBtnColor="primary"
        // cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="No Tapes to Format"
        variant="warning"
      />
    </>
  );
};
