/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, CircularProgress, FormControl, FormControlLabel, IconButton, Typography } from '@material-ui/core';
import { GridColDef, GridFooterContainer, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useState, useEffect } from 'react';
import { darkDisabled, darkPrimary, darkSuccess, darkText } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import EditIcon from '@mui/icons-material/Edit';
import CachedIcon from '@mui/icons-material/Cached';
import ViewColumnRoundedIcon from '@mui/icons-material/ViewColumnRounded';
import { StorageService } from 'src/api/storage-service';
import useToast from 'src/hooks/use-toast';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { SdInput } from 'src/shared/components/sd-input';
import SearchIcon from '@mui/icons-material/Search';
import { InfoOutlined } from '@material-ui/icons';
import { Tooltip } from '@mui/material';
import DiscFullIcon from '@mui/icons-material/DiscFull';
import { FilterTapes } from './filter-tapes';
import { BoxStyle, BoxStyleSecond } from '../tape-styles';
import { TapeInformationDialog } from './tape-information';

export const AllTapes = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const tapeFilterData = JSON.parse(localStorage.getItem('tapeFilters'));
  const [deleteTapeOpen, handleOpenDeleteTape, handleCloseDeleteTape] = useDialog();
  const [searchedTape, setSearchedTape] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tapeList, setTapeList] = useState([]);
  const [defaultTapeList, setDefaultTapeList] = useState([]);
  const [initialTapeList, setInitialTapeList] = useState([]);
  const [isDuplicate, setIsDuplicate] = useState(tapeFilterData?.isDuplicate || 'both');
  const [selectedTag, setSelectedTag] = useState(tapeFilterData?.selectedTag || '');
  const [filterTapes, setFilterTapes] = useState({
    clientNameFilter: '',
    tapeGeneration: '',
    tapeArchiveInput: '',
    tapeFilterType: 'ALL',
    tapeFilterInput: '',
    allTapes: true,
  });
  const [subFilters, setSubFilters] = useState({
    isShowVerifiedTapes: tapeFilterData?.isVerified || '',
    isShowOnlineTapes: tapeFilterData?.isOnline || '',
    isDuplicate: tapeFilterData?.isDuplicate || 'both',
    isShowImportedTapes: tapeFilterData?.isImported || '',
    tapeGeneration: tapeFilterData?.tapeGeneration || '',
    dataManager: tapeFilterData?.dataManager || '',
    tapes: tapeFilterData?.tapes || '',
    projects: {
      repoName: tapeFilterData?.projects?.repoName || '',
      projectName: tapeFilterData?.projects?.projectName || ''
    }
  });
  const [selectedRows, setSelectedRows] = useState([]);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editDialogDetails, setEditDialogDetails] = useState({
    label: '',
    location: '',
    description: ''
  });
  const [activeTape, setActiveTape] = useState(false);
  const [selectedTapeDetails, setSelectedTapeDetails] = useState({});
  const [isTapeInfoLoading, setTapeInfoLoading] = useState(false);
  const [isEditTapeSaved, setEditTapeSaved] = useState(false);
  // const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 100 });

  const getTapeList = async () => {
    try {
      setIsLoading(true);
      const result = await StorageService.getTapeList(filterTapes);
      setTapeList(() => result?.result);
      setDefaultTapeList(() => result?.result);
      setInitialTapeList(() => result?.result);
      setIsLoading(false);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.data?.result,
        duration: 5000
      });
      setIsLoading(false);
    }
  };

  const handleDeleteTapes = async () => {
    const selectedTapeSerials = {
      // allSerials: selectedRows
      allSerials: tapeList?.map((e) => selectedRows?.includes(e?.id) && e?.serial)?.filter((e) => e)
    };
    try {
      const result = await StorageService.deleteSelectedTapes(selectedTapeSerials);
      handleToastOpen({
        status: result?.success === '1',
        message: result?.message,
        duration: 5000
      });
      getTapeList();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditTapes = async (id, tapeIsFull, isMark) => {
    setEditTapeSaved(true);
    const details = tapeList?.find((e) => e?.id === selectedRows[0]);
    const selectedTapeSerials = {
      label: isMark ? details?.label : editDialogDetails?.label,
      location: isMark ? details?.location : editDialogDetails?.location,
      description: isMark ? details?.description : editDialogDetails?.description,
      tapeIsFull: isMark ? tapeIsFull : (details?.full === 'true'),
      scheduledVerify: details?.verifyScheduled === 'true',
      owner: details?.owner
    };
    try {
      const result = await StorageService.editSelectedTapes(id, selectedTapeSerials);
      handleToastOpen({
        status: result?.success === '1',
        message: result?.message,
        duration: 5000
      });
      getTapeList();
      setSelectedRows([]);
    } catch (e) {
      console.error(e);
    } finally {
      setEditTapeSaved(false);
      setOpenEditDialog(false);
      setEditDialogDetails({
        label: '',
        location: '',
        description: ''
      });
    }
  };

  const getSelectedTapeDetails = async (id) => {
    setTapeInfoLoading(true);
    setActiveTape(true);
    try {
      const result = await StorageService.getTapeDetails(id);
      setSelectedTapeDetails(result?.result[0]);
    } catch (e) {
      console.error(e);
      setSelectedTapeDetails({});
    } finally {
      setTapeInfoLoading(false);
    }
  };

  useEffect(() => {
    getTapeList();
  }, [filterTapes]);

  const handleTapeIdColor = (row) => {
    let color = '';
    if (row?.online === 'true') {
      color = '#27AB6E';
    } else if (row?.online === 'false') {
      color = '#C23869';
    }
    return color;
  };

  const handleProgressColor = (row: any) => {
    const usedSpace = 100 - row?.freeSpaceInPercentage;
    if (usedSpace >= 60 && usedSpace < 80) {
      return '#D9822B';
    } if (usedSpace >= 80) {
      return '#BD3D44';
    }
    return 'primary.main';
  };

  const columns: GridColDef[] = [
    { field: 'serial',
      headerName: 'Tape ID',
      width: 80,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { serial } = row;
        return (
          <Box display="flex" alignItems="center">
            {/* <StatusBadge
              color={handleColor(row)}
              sx={{
                mr: 1.5
              }}
            /> */}
            <Tooltip title={row?.online === 'true' ? 'Online' : 'Offline'} arrow>
              <Typography sx={{ fontSize: '14px', fontWeight: 300, color: handleTapeIdColor(row) }}>
                {serial}
              </Typography>
            </Tooltip>
          </Box>
        );
      }
    },
    {
      field: 'id',
      headerName: 'Info',
      width: 60,
      disableColumnMenu: true,
      sortable: false,
      resizable: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Box>
            <IconButton sx={{ p: 0 }} onClick={() => { getSelectedTapeDetails(row?.id); }}>
              <InfoOutlined fontSize="medium" color="disabled" />
            </IconButton>
          </Box>
        );
      }
    },
    {
      field: 'tapeGeneration',
      headerName: 'Gen',
      minWidth: 50,
      renderCell: (params: GridValueGetterParams) => params.row?.tapeGeneration,
    },
    {
      field: 'capacity',
      headerName: 'Capacity',
      width: 150,
      renderCell: (params: GridValueGetterParams) => params.row?.capacity.usedSpace
    },
    {
      field: 'percentageUsed',
      headerName: '% Used',
      width: 70,
      minWidth: 70,
      // width: 87,
      // flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { capacity, full } = row;

        return (
          <Tooltip title={full === 'true' ? 'Tape is marked as full' : ''}>
            <Box sx={{ position: 'relative', display: 'inline-flex', marginLeft: '8px' }}>
              <CircularProgress
                variant="determinate"
                sx={{
                  color: darkDisabled?.dark,
                }}
                size={40}
                thickness={4}
                value={100}
              />
              <CircularProgress
                variant="determinate"
                value={full === 'true' ? 100 : (100 - capacity?.freeSpaceInPercentage)}
                disableShrink
                size={40}
                thickness={4}
                sx={{
                  color: full === 'true' ? 'primary.main' : handleProgressColor(capacity),
                  animationDuration: '550ms',
                  position: 'absolute',
                  left: 0,
                }}
              />
              <Box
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
                  {full === 'true' ? 'Full' : (100 - capacity?.freeSpaceInPercentage)}
                </Typography>
              </Box>
            </Box>
          </Tooltip>
        );
      }
    },
    {
      field: 'clientName',
      headerName: 'Data Manager',
      width: 110,
      // flex: 1,
      // width: 180,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { clientName } = row;
        return (
          <Typography sx={{ color: clientName?.length ? darkSuccess?.dark : darkDisabled?.contrast }} display="flex" alignItems="center">
            {clientName?.length ? clientName : 'OFFLINE'}
          </Typography>
        );
      } },
    {
      field: 'parentSerial',
      headerName: 'Parent Tape ID',
      width: 160,
      // width: 320,
      // flex: 1,
      renderCell: (params: GridValueGetterParams) => ((params.row.isDuplicateTape === 'false' && params.row?.parentSerial === 'PARENTTAPE') ? '---' : params.row?.parentSerial),
    },
    {
      field: 'owner',
      headerName: 'Projects',
      width: 130,
      // width: 320,
      // flex: 1,
      renderCell: (params: GridValueGetterParams) => params.row?.owner,
    },
    {
      field: 'jobTagName',
      headerName: 'Tags',
      width: 130,
      // width: 320,
      // flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        return (
          <Typography variant="body2" sx={{ fontWeight: 300 }}>
            {row?.jobTagName?.map((e) => e?.tag)?.filter((e) => e)?.join(', ')}
          </Typography>
        );
      },
    },
    {
      field: 'label',
      headerName: 'Label',
      width: 100,
      renderCell: (params: GridValueGetterParams) => params.row?.label,
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 100,
      renderCell: (params: GridValueGetterParams) => params.row?.location,
    },
  ];

  const temp = [
    {
      online: 'true',
      isConnected: 'false',
      serial: '100002',
      tapeGeneration: 'L9',
      capacity: {
        usedSpace: '450 MB of 5.21 TB',
        freeSpaceInPercentage: 90,
      },
      clientName: 'dnaServer',
      projects: 'temp',
      label: '-',
      location: '-',
    },
    {
      online: 'false',
      isConnected: 'false',
      serial: '200002',
      tapeGeneration: 'L6',
      capacity: {
        usedSpace: '450 MB of 5.21 TB',
        freeSpaceInPercentage: 30,
      },
      clientName: '',
      projects: 'temp',
      label: '-',
      location: '-',
    },
    {
      online: 'true',
      isConnected: 'true',
      serial: '000002',
      tapeGeneration: 'L5',
      capacity: {
        usedSpace: '450 MB of 5.21 TB',
        freeSpaceInPercentage: 20,
      },
      clientName: 'dnaServer',
      projects: 'temp',
      label: '-',
      location: '-',
    },
    {
      online: 'false',
      isConnected: 'false',
      serial: '210002',
      tapeGeneration: 'L6',
      capacity: {
        usedSpace: '450 MB of 5.21 TB',
        freeSpaceInPercentage: 50,
      },
      clientName: '',
      projects: 'temp',
      label: '-',
      location: '-',
    }
  ];

  useEffect(() => {
    const searchedTapeData = initialTapeList?.filter((item) => item?.serial?.includes(searchedTape));
    if (searchedTape?.length) {
      setTapeList(searchedTapeData);
    } else {
      setTapeList(initialTapeList);
    }
  }, [searchedTape]);

  useEffect(() => {
    let filteredTapes = defaultTapeList;

    if (subFilters?.isShowVerifiedTapes === 'true') {
      filteredTapes = filteredTapes.filter((ele) => ele.lastverifystatus !== '-1');
    } else if (subFilters?.isShowVerifiedTapes === 'false') {
      filteredTapes = filteredTapes.filter((ele) => ele.lastverifystatus === '-1');
    }

    if (subFilters?.isShowOnlineTapes === 'true') {
      filteredTapes = filteredTapes.filter((ele) => ele.online === 'true');
    } else if (subFilters?.isShowOnlineTapes === 'false') {
      filteredTapes = filteredTapes.filter((ele) => ele.online === 'false');
    }

    if (subFilters?.isDuplicate === 'duplicate') {
      filteredTapes = filteredTapes.filter((ele) => ele.parentSerial !== 'PARENTTAPE');
    } else if (subFilters?.isDuplicate === 'parent') {
      filteredTapes = filteredTapes.filter((ele) => ele.parentSerial === 'PARENTTAPE');
    }

    if (subFilters?.isShowImportedTapes === 'true') {
      filteredTapes = filteredTapes.filter((ele) => ele.tapeType === 'IMPORTED');
    } else if (subFilters?.isShowImportedTapes === 'false') {
      filteredTapes = filteredTapes.filter((ele) => ele.tapeType === 'NORMAL');
    }

    if (subFilters?.tapeGeneration?.length > 0) {
      filteredTapes = filteredTapes.filter((ele) => ele?.tapeGeneration === subFilters?.tapeGeneration);
    }

    if (subFilters?.dataManager?.length > 0) {
      filteredTapes = filteredTapes.filter((ele) => ele?.clientName === subFilters?.dataManager);
    }

    if (subFilters?.tapes?.length > 0 && subFilters?.tapes === 'FULL') {
      filteredTapes = filteredTapes.filter((ele) => ele?.full === 'true');
    } else if (subFilters?.tapes?.length > 0 && subFilters?.tapes === 'EMPTY') {
      filteredTapes = filteredTapes?.filter((item) => (item?.totalBytes - item?.availableBytes) === 0);
    } else if (subFilters?.tapes?.length > 0 && subFilters?.tapes === 'UNASSIGNED') {
      filteredTapes = filteredTapes.filter((ele) => !ele?.owner?.length);
    }
    if (subFilters?.projects?.projectName !== '' && subFilters?.projects?.projectName !== 'All Projects') {
      filteredTapes = filteredTapes?.filter((item) => item?.owner?.split(',')?.map((e) => e?.trim())?.includes(subFilters?.projects?.projectName));
    }

    // owner
    if (selectedTag?.length > 0) {
      filteredTapes = filteredTapes.filter((ele) => ele?.jobTagName?.map((e) => e?._id)?.filter(Boolean)?.includes(selectedTag));
    }

    setTapeList(filteredTapes);
    setInitialTapeList(filteredTapes);
  }, [defaultTapeList, subFilters, selectedTag]);

  const CustomFooter = () => (
    <GridFooterContainer>
      <Box width="100%" display="flex" alignItems="end" justifyContent="end" padding="0px 12px">
        {
            tapeList?.length > 0
            && <Typography marginLeft="10px" fontSize="13px">{selectedRows.length > 0 ? `${selectedRows.length} of ${tapeList?.length} selected` : `Total record(s) ${tapeList?.length}`}</Typography>
          }
      </Box>
    </GridFooterContainer>
  );

  // const handlePaginationModelChange = (e) => {
  //   setPaginationModel({ page: e?.page, pageSize: e?.pageSize });
  // };

  return (
    <>
      <Toast />
      <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%' }}>
        <BoxStyle>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            justifyContent: 'space-between'
          }}
          >
            <Typography variant="h4" component="span">
              Tape Details
            </Typography>
            <Box display="flex" justifyContent="end" width="calc(100% - 200px)">
              <SdInput
                variant="outlined"
                value={searchedTape.trim().toUpperCase()}
                placeholder="e.g. AYX402, XYS114, etc."
                InputProps={{
                  startAdornment: (
                    <SearchIcon sx={{ color: darkDisabled.contrast, mr: 1 }} />
                  )
                }}
                width="100%"
                // sx={{ width: '550px' }}
                onChange={(e) => setSearchedTape(e.target.value.toUpperCase().trim())}
              />
            </Box>
          </Box>
          <Box sx={{ height: '100%' }}>
            <SdTable
              columns={columns}
              rows={tapeList}
              headerColor={darkPrimary.dark}
              loading={isLoading}
              rowUniqFieldName="serial"
              autoHeight={false}
              checkboxSelection
              getRowId={(row) => row?.id}
              // hideFooter
              pagination
              // paginationModel={{ pageSize: paginationModel?.pageSize, page: paginationModel?.page }}
              // onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              // paginationMode="server"
              rowSelectionModel={selectedRows}
              onRowSelectionModelChange={(rowSelection) => setSelectedRows(rowSelection)}
              rowHeight={53}
              disableRowSelectionOnClick
              // hideFooterPagination
              // slots={{
              //   footer: () => <CustomFooter />
              // }}
            />
          </Box>
          <BoxStyleSecond marginTop="10px">
            {/* <Button disabled={!selectedRows?.length} variant="outlined" size="small" startIcon={<DeleteIcon />} onClick={handleDeleteTapes}>
              Delete
            </Button> */}
            <Button disabled={!selectedRows?.length} variant="outlined" size="small" startIcon={<RemoveCircleOutlineRoundedIcon />} onClick={handleOpenDeleteTape}>
              Remove
            </Button>
            <Button variant="outlined" size="small" disabled={selectedRows?.length !== 1} startIcon={<EditIcon />} onClick={() => { setEditDialogDetails({ ...editDialogDetails, label: tapeList?.find((e) => e?.id === selectedRows[0])?.label, location: tapeList?.find((e) => e?.id === selectedRows[0])?.location, description: tapeList?.find((e) => e?.id === selectedRows[0])?.desc }); setOpenEditDialog(true); }}>
              Edit
            </Button>
            <Button variant="outlined" size="small" disabled={isLoading} startIcon={<CachedIcon />} onClick={() => getTapeList()}>
              Refresh
            </Button>
            {(selectedRows?.length === 1 && tapeList?.find((e) => e?.id === selectedRows[0])?.full === 'true') ? (
              <Button variant="outlined" size="small" disabled={selectedRows?.length !== 1} startIcon={<DiscFullIcon />} onClick={() => handleEditTapes(selectedRows[0], false, true)}>
                Unmark as Full
              </Button>
            )
              : (
                <Button variant="outlined" size="small" disabled={selectedRows?.length !== 1} startIcon={<DiscFullIcon />} onClick={() => handleEditTapes(selectedRows[0], true, true)}>
                  Mark as Full
                </Button>
              )}
          </BoxStyleSecond>
        </BoxStyle>
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '270px', gap: '5px', height: '100%' }}>
          <FilterTapes filterTapes={filterTapes} setFilterTapes={setFilterTapes} setSubFilters={setSubFilters} subFilters={subFilters} selectedTag={selectedTag} setSelectedTag={setSelectedTag} />
        </Box>
      </Box>
      <ConfirmationDialog
        message="Are you sure you want to delete selected tape from Tape details?"
        onCancel={() => {
          handleCloseDeleteTape();
        }}
        onConfirm={() => {
          handleCloseDeleteTape();
          handleDeleteTapes();
        }}
        open={deleteTapeOpen}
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
        message=""
        onCancel={() => {
          setOpenEditDialog(false);
        }}
        disabled={isEditTapeSaved}
        onConfirm={() => { handleEditTapes(selectedRows[0], false, false); }}
        open={openEditDialog}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Edit Tape Detail"
        extensionField={(
          <Box sx={{
            width: '530px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '22px',
            mt: 2.5
          }}
          >
            <FormControlLabel
              label="Label: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                  <SdInput
                    autoFocus
                    variant="outlined"
                    placeholder="Enter a label"
                    size="small"
                    value={editDialogDetails?.label}
                    onChange={(e) => setEditDialogDetails({ ...editDialogDetails, label: e?.target?.value })}
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Location: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '50px' }} variant="outlined">
                  <SdInput
                    autoFocus={false}
                    variant="outlined"
                    placeholder="Enter a location"
                    size="small"
                    value={editDialogDetails?.location}
                    onChange={(e) => setEditDialogDetails({ ...editDialogDetails, location: e?.target?.value })}
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Description: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '32px' }} variant="outlined">
                  <SdInput
                    autoFocus={false}
                    variant="outlined"
                    placeholder="Add a description here"
                    size="small"
                    value={editDialogDetails?.description}
                    onChange={(e) => setEditDialogDetails({ ...editDialogDetails, description: e?.target?.value })}
                  />
                </FormControl>
              )}
            />
          </Box>
        )}
      />
      {activeTape && (
        <TapeInformationDialog
          open={activeTape}
          onClose={() => setActiveTape(false)}
          tapeData={selectedTapeDetails}
          loading={isTapeInfoLoading}
        />
      )}
    </>
  );
};
