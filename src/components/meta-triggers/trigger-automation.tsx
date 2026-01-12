/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, FormControl, FormControlLabel, IconButton, MenuItem, TextField, Tooltip, Typography } from '@material-ui/core';
import React, { useEffect, useRef, useState } from 'react';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPagination, GridRowClassNameParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { darkPrimary } from 'src/colors';
import { Close, DeleteOutlined, Edit, Search } from '@material-ui/icons';
import useToast from 'src/hooks/use-toast';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import AddCircleOutline from '@mui/icons-material/AddCircleOutline';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import debounce from 'src/shared/utils/debounce';
import { GetJsonIcon } from 'src/icons/get-json';
import { ConfirmationDialog } from '../confirmation-dialog';
import { TriggerAutomationDialog } from './trigger-automation-dialog';

const Types = [
  {
    label: 'Export CSV',
    value: 'CSV_EXPORT'
  },
  {
    label: 'Add tag',
    value: 'addTag'
  },
  {
    label: 'Remove tag',
    value: 'removeTag'
  },
];

const Tags = [
  {
    label: 'Testing',
    value: 'testing'
  },
  {
    label: 'New tag',
    value: 'newtag'
  },
];

const blankTypeTagList = { type: '', tag: '' };
export const TriggerAutomation = ({ highlightRecord, setHighlightRecord, setTab }) => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [loading, setLoading] = useState(false);
  const [newActionName, setNewActionName] = useState('');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [multipleFields, setMultipleFields] = useState([{ type: '', tag: '' }]);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [selectedField, setSelectedField] = useState<Record<string, any>>({});
  const [actionsList, setActionsList] = useState([]);
  const [deleteAction, setDeleteAction] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [automationData, setAutomationData] = useState({});
  // const [searchedValue, setSearchedValue] = useState('');
  const [automationDialog, setAutomationDialog] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [totalCount, setTotalCount] = useState(0);
  const clickCountRef = useRef(0);

  const getAutomationsData = async () => {
    setLoading(true);
    try {
      const res = await projectApi.getAutomationList(paginationModel?.page * paginationModel?.pageSize, paginationModel?.pageSize, '');
      setActionsList(res?.result);
      setTotalCount(res?.totalCount);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await projectApi.deleteAutomation(id);
      handleToastOpen({
        message: res?.message,
        status: true
      });
      getAutomationsData();
    } catch (error) {
      console.error(error);
    }
  };

  const getPayload = () => ({
    actionName: newActionName,
    description: newActionDesc,
    actions: multipleFields
  });

  const refreshAutomationList = () => {
    getAutomationsData();
  };

  useEffect(() => {
    getAutomationsData();
  }, [paginationModel]);

  const handleEditData = (row) => {
    setAutomationDialog(true);
    setIsEditMode(true);
    setAutomationData(row);
  };
  // const handleSearchedClientMachine = (search) => {
  //   setSearchedValue(search);
  //   debounce(() => {
  //     getAutomationsData(search);
  //   }, 1000);
  // };
  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Automation Name',
      // width: 120,
      flex: 2,
      sortable: true,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { name } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{name}</Typography>;
      },
    },
    {
      field: 'actionName',
      headerName: 'Automation Action',
      // width: 120,
      flex: 2,
      sortable: true,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { actionName } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{actionName}</Typography>;
      },
    },
    {
      field: 'type',
      headerName: 'Type',
      flex: 2,
      sortable: true,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { type, csvExportPath } } = params;
        return (
          <>
            {csvExportPath ? (
              <Tooltip title={csvExportPath}>
                <Typography fontSize="14px" fontWeight={300}>{type}</Typography>
              </Tooltip>
            ) : (<Typography fontSize="14px" fontWeight={300}>{type}</Typography>)}
          </>
        );
      }
    },
    {
      field: 'action',
      headerName: 'Controls',
      // width: 100,
      flex: 1,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { _id } = row;
        return (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton onClick={(e) => { e.stopPropagation(); handleEditData(row); }} data-testid={`edit-${_id}`} size="small" color="success">
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton onClick={(e) => { e.stopPropagation(); setDeleteAction(row?._id); }} data-testid={`delete-${_id}`} size="small" color="error">
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  const getRowClassName = (params: any) => {
    if (highlightRecord?.automation.length > 0 && params?.row?._id === highlightRecord?.automation) {
      return 'blink';
    }
    return 'selectedRow';
  };

  const handleRowClick = (params) => {
    clickCountRef.current += 1;

    setTimeout(() => {
      if (clickCountRef?.current === 1) {
        if (highlightRecord?.automation.length > 0) { setHighlightRecord({ runs: '', automation: '' }); }
      }
      clickCountRef.current = 0;
    }, 300);
  };

  return (
    <>
      <Toast />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          overflow: 'auto',
          height: '100%'
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          sx={{
            position: 'sticky',
            top: 0,
            background: 'black',
            zIndex: '1',
            p: '24px 24px 0px 24px',
          }}
        >

          <Typography variant="h4" component="span">Trigger Automation</Typography>
          <Box sx={{ display: 'flex', gap: '10px' }}>
            {/* <TextField
              placeholder="Search..."
              fullWidth
              size="small"
              variant="outlined"
              value={searchedValue}
              onChange={(event) => handleSearchedClientMachine(event.target.value)}
              InputProps={{
                startAdornment: (
                  <Search fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchedValue && (
                  <IconButton
                    sx={{ p: 0 }}
                    onClick={() => {
                      handleSearchedClientMachine('');
                      // setSearchedValue('');
                    }}
                  >
                    <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                  </IconButton>
                ),
              }}
            /> */}
            <Button sx={{ width: '200px' }} variant="contained" size="small" onClick={() => setAutomationDialog(true)}>
              Add New Automation
            </Button>
          </Box>
        </Box>
        <Box sx={{ height: '100%', margin: '16px 24px 24px' }}>
          <SdTable
            loading={loading}
            rows={actionsList}
            columns={columns}
            autoHeight={false}
            checkboxSelection={false}
            headerColor={darkPrimary.dark}
            rowUniqFieldName="_id"
            getRowId={(row) => row?._id}
            rowCount={totalCount}
            onRowDoubleClick={(params, event) => { if (params?.row?.type === 'schedule') { setHighlightRecord({ ...highlightRecord, runs: params?.row?._id }); setTab('action_queue'); } }}
            getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
            paginationModel={paginationModel}
            paginationMode="server"
            onRowClick={(params) => handleRowClick(params)}
            onPaginationModelChange={(e) => setPaginationModel(e)}
            slots={{
              footer: CustomFooter
            }}
          />
        </Box>
      </Box>
      <ConfirmationDialog
        message="Are you sure you want to delete selected Action?"
        onCancel={() => setDeleteAction('')}
        onConfirm={() => {
          handleDelete(deleteAction);
          setDeleteAction('');
        }}
        open={deleteAction?.length > 0}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
      {showJsonPyload && (
        <SdShowJsonDialog
          open={showJsonPyload}
          handleClose={() => setShowJsonPayload(false)}
          data={[{ url: '/automation/list' }]}
          handleToastOpen={handleToastOpen}
        />
      )}
      {automationDialog && (
        <TriggerAutomationDialog
          open={automationDialog}
          handleClose={() => setAutomationDialog(false)}
          handleToastOpen={handleToastOpen}
          refreshAutomationList={refreshAutomationList}
          isEditMode={isEditMode}
          automationData={automationData}
          setIsEditMode={setIsEditMode}
          // setAutomationData{setAutomationData}
        />
      )}
    </>
  );
};
