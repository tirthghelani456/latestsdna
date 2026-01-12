/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  styled,
  Typography,
} from '@material-ui/core';
import { darkPrimary } from 'src/colors';
import { AddCircleOutline, DeleteOutline, RemoveCircleOutline } from '@material-ui/icons';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdInput } from 'src/shared/components/sd-input';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { ProjectContext } from 'src/contexts/project-context';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { SdSelect } from 'src/shared/components/sd-select';

// const SectionDiv = styled('div')(
//   (() => ({
//     display: 'flex',
//     padding: '14px 40px 16px',
//     borderBottom: '1px solid #2A2F3C'
//   }))
// );
const SectionCard = styled(Card)(() => ({
  height: '296px',
  width: '100%',
  border: '1px solid #43434B',
  marginTop: '20px'
}));

const CardHeader = styled('div')(() => ({
  display: 'flex',
  justifyContent: 'space-between',
  height: 50,
  backgroundColor: darkPrimary.dark,
  alignItems: 'center',
  padding: '24px 16px',
}));
const SectionDiv = styled('div')(() => ({
  // display: 'flex',
  padding: '14px 40px 16px',
  borderBottom: '1px solid #2A2F3C',
  flexDirection: 'row',
  rowGap: '10px',
}));
const HeaderOptions = styled('div')(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '15px',
  flexWrap: 'wrap',
}));
const ExportActivityCSV = ({
  data,
  input,
  isNewChangesGet,
  setIsNewChangesGet,
  isSaveChangesClicked,
  getData,
}: any) => {
  const { project } = useContext(ProjectContext);
  const initialState = input?.map((e) => ({ ...e, _id: Math.random() })) || [];
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [exportActivityData, setExportActivityData] = useState(initialState || []);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [exportActivityItem, setExportActivityItem] = useState(null);
  const [openFolderBrowse, setOpenFolderBrowse] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState('');
  const [infoModel, setInfoModel] = useState(false);

  const columns: GridColDef[] = [
    {
      field: 'activity',
      headerName: 'Activity Type',
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      // width: ,
      renderCell: (params: GridValueGetterParams) => `${params.row?.activity}`,
    },
    {
      field: 'export',
      headerName: 'Export Type',
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      // width: 200,
      renderCell: (params: GridValueGetterParams) => `${params.row?.export}`,
    },
    {
      field: 'copies',
      headerName: 'Copies',
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      // width: 80,
      renderCell: (params: GridValueGetterParams) => `${params.row?.copies || '-'}`,
    },
    {
      field: 'path',
      headerName: 'Destination Folder',
      sortable: false,
      disableColumnMenu: true,
      flex: 2.5,
      // width: 150,
      renderCell: (params: GridValueGetterParams) => `${params.row?.path}`,
    },
  ];

  const ActivityTypeOption = [
    { name: 'Success', value: 'Success' },
    { name: 'Failures', value: 'Failures' },
    { name: 'Deleted', value: 'Deleted' },
    // { name: 'Summary', value: 'Summary' },
    // { name: 'Properties', value: 'Properties' },
    { name: 'Illegal', value: 'Illegal' }
  ];

  const ExportTypeOption = [
    { name: 'Single', value: 'single' },
    { name: 'Multi', value: 'multi' },
    { name: 'Split', value: 'split' },
  ];

  const listOfCopies = Array.from({ length: 20 }, (_, i) => i + 1);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (JSON.stringify(initialState) !== JSON.stringify(exportActivityData)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [exportActivityData]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        activitySettings: [...exportActivityData?.map((item) => ({ activity: item?.activity, copies: Number.isNaN(item?.copies) ? 1 : Number(item?.copies), exportType: item?.export, path: item?.path }))]
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  const handleDeleteItem = () => {
    if (confirmDelete === 'selected') {
      setExportActivityData((prev) => prev?.filter((e) => !rowSelectionModel?.includes(e?._id)));
    } else {
      setExportActivityData([]);
    }
    setConfirmDelete('');
  };

  return (
    <>
      <SectionDiv id={data?.key}>
        <Box sx={{ pr: '16px' }}>
          <Typography sx={{ display: 'flex', alignItems: 'center', gap: '5px' }} variant="h6" fontWeight="500">
            Export Activity CSV
            <IconButton
              sx={{
                cursor: 'pointer',
                p: 0,
              }}
              data-testid="deleteSkipAdd"
              onClick={() => {
                setInfoModel(true);
              }}
            >
              <InfoOutlinedIcon fontSize="small" sx={{ color: '#506176DB' }} />
            </IconButton>
          </Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
            Export job runs (success, warning, failures) as csv files
          </Typography>
        </Box>
        <SectionCard>
          <CardHeader>
            <Typography component="div" variant="body2" fontWeight="light">
              List of Exports
            </Typography>
            <HeaderOptions>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0,
                }}
                data-testid="deleteSkipAdd"
                onClick={() => {
                  setIsModelOpen(true);
                }}
              >
                <AddCircleOutline />
              </IconButton>
              <IconButton
                onClick={() => setConfirmDelete('selected')}
                disabled={rowSelectionModel?.length <= 0}
                data-testid="deleteSkipRemove"
                sx={{
                  cursor: 'pointer',
                  p: 0,
                }}
              >
                <RemoveCircleOutline />
              </IconButton>
              <IconButton
                onClick={() => setConfirmDelete('all')}
                data-testid="deleteSkipDelete"
                sx={{
                  cursor: 'pointer',
                  p: 0,
                }}
              >
                <DeleteOutline />
              </IconButton>
            </HeaderOptions>
          </CardHeader>
          <Box sx={{ height: '100%', width: '100%' }}>
            <SdTable
              rows={exportActivityData}
              columns={columns}
              rowUniqFieldName="_id"
              getRowId={(row) => row?._id}
              checkboxSelection
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(selectionModel: string[]) => { setRowSelectionModel(selectionModel); }}
              autoHeight={false}
            />
          </Box>
          {/* <Box height="calc(100% - 90px)" overflow="scroll">

          </Box> */}
        </SectionCard>
      </SectionDiv>

      <Dialog
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: '800px',
          },
        }}
        open={isModelOpen}
        onClose={() => { setIsModelOpen(false); setExportActivityItem(null); }}
      >
        <DialogTitle>
          <Typography variant="inherit">Export Activity CSV</Typography>
        </DialogTitle>
        <DialogContent
          sx={{ overflowX: 'hidden', display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <FormControl sx={{ display: 'flex', flexDirection: 'row', gap: '16px', width: '100%' }}>
            <SdSelect
              placeholder="Activity type"
              width="100%"
              value={exportActivityItem?.activity || ''}
              onChange={(e) => {
                setExportActivityItem((prev) => ({ ...prev, activity: e?.target?.value }));
              }}
            >
              {ActivityTypeOption.map((item) => (
                <MenuItem value={item?.value}>{item?.name}</MenuItem>
              ))}
            </SdSelect>
            <SdSelect
              placeholder="Export type"
              width="100%"
              value={exportActivityItem?.export || ''}
              onChange={(e) => {
                setExportActivityItem((prev) => ({ ...prev, copies: e?.target?.value === 'single' ? 1 : prev?.copies, export: e?.target?.value }));
              }}
            >
              {ExportTypeOption.map((item) => (
                <MenuItem value={item?.value}>{item?.name}</MenuItem>
              ))}
            </SdSelect>
            {exportActivityItem?.export !== 'single' && (
            <SdSelect
              placeholder="Number of copies"
              width="100%"
              MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              value={exportActivityItem?.copies || ''}
              onChange={(e) => {
                setExportActivityItem((prev) => ({ ...prev, copies: e?.target?.value }));
              }}
            >
              {listOfCopies.map((item) => <MenuItem key={`${item}`} value={`${item}`}>{`${item}`}</MenuItem>)}
            </SdSelect>
            )}
          </FormControl>
          <Box sx={{ display: 'flex', gap: '10px' }}>
            <SdInput
              placeholder="Destination folder"
              variant="outlined"
              value={exportActivityItem?.path || null}
              onChange={(e) => {
                setExportActivityItem((prev) => ({ ...prev, path: e?.target?.value }));
              }}
              width="100%"
            />
            <Button variant="outlined" onClick={() => setOpenFolderBrowse(true)}>Browse</Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            variant="text"
            sx={{ p: 0, color: darkPrimary.main }}
            onClick={() => setExportActivityItem(null)}
          >
            Reset
          </Button>
          <Button
            onClick={() => {
              setExportActivityData((prev) => [...prev, { ...exportActivityItem, _id: Math.random() }]);
              setIsModelOpen(false);
              setExportActivityItem(null);
            }}
            disabled={
                !exportActivityItem?.activity?.length
                || !exportActivityItem?.export?.length
                || (exportActivityItem?.export !== 'single' && !exportActivityItem?.copies?.toString()?.length)
                || !exportActivityItem?.path?.length
            }
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {openFolderBrowse && (
      <FolderSelectSingle
        targetValue=""
        onSubmit={(newFolder: string) => {
          if (newFolder) {
            setExportActivityItem((prev) => ({ ...prev, path: newFolder }));
          }
          setOpenFolderBrowse(false);
        }}
        pathParts={[]}
        clientMachine={project?.clientmachineId}
        open={openFolderBrowse}
        onClose={() => setOpenFolderBrowse(() => false)}
      />
      )}
      <ConfirmationDialog
        message={confirmDelete === 'all' ? 'Are you sure you want to delete all exports?' : 'Are you sure you want to delete selected exports?'}
        onCancel={() => setConfirmDelete('')}
        onConfirm={() => { handleDeleteItem(); }}
        open={Boolean(confirmDelete?.length)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="This option allows for exporting run lists (success, failed, warning) as csv files. Each csv contains a file list which can be used to drive data pipelines. Exports can be controlled to optionally replicate or split enabling jobs to further process these file lists in parallel. This capability pairs with the “csv source” option of supported jobs."
        onCancel={() => setInfoModel(false)}
        onConfirm={() => { setInfoModel(false); }}
        open={infoModel}
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Info"
        variant="info"
      />
    </>
  );
};

export default ExportActivityCSV;
