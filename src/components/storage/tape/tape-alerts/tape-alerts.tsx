/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Tooltip, Typography } from '@material-ui/core';
import { GridColDef, GridFooterContainer, GridRowClassNameParams, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useState, useEffect } from 'react';
import { darkDisabled, darkPrimary, darkSecondary, darkWarning } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import CachedIcon from '@mui/icons-material/Cached';
import useToast from 'src/hooks/use-toast';
import { Delete, Warning } from '@mui/icons-material';
import { SdSelect } from 'src/shared/components/sd-select';
import { MenuItem } from '@mui/material';
import { MarkReadIcon } from 'src/icons/mark-read-icon';
import { MarkUnreadIcon } from 'src/icons/mark-unread-icon';
import { StorageService } from 'src/api/storage-service';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { CriticalIcon } from 'src/icons/critical-icon';
import { AnalysisInfoIcon } from 'src/icons/analysis-info-icon';
import { BoxStyle, BoxStyleSecond } from '../tape-styles';
import { FilterTapeAlerts } from './tape-filter-alerts';

const pageSizeOption = [
  { label: 'All', value: -1 },
  { label: '50', value: 50 },
  { label: '100', value: 100 },
  { label: '200', value: 200 },
  { label: '250', value: 250 },
  { label: '500', value: 500 },
];

const refreshTimerList = [
  { label: 'None', value: 0 },
  { label: '3 minutes', value: 180000 },
  { label: '5 minutes', value: 300000 },
  { label: '10 minutes', value: 600000 },
];

export const TapeAlerts = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [initialTapeAlertsList, setInitialTapeAlertsList] = useState([]);
  const [tapeAlertsList, setTapeAlertsList] = useState([]);
  const [filterTapes, setFilterTapes] = useState({
    clientName: [],
    module: [],
    severity: [],
    readStatus: [],
  });
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [selectedPageSizeOption, setSelectedPageSizeOption] = useState(-1);
  const [isReload, setReload] = useState(true);
  const [isDeleteTape, setIsDeleteTape] = useState(false);
  const [markAction, setMarkAction] = useState('');
  const [refreshTimer, setRefreshTimer] = useState(0);

  const getTapeAlertsList = async () => {
    try {
      setIsLoading(true);
      const result = await StorageService.getTapeAlertsList({ hitsPerPage: 500 });
      setTapeAlertsList(() => result?.lists);
      setInitialTapeAlertsList(() => result?.lists);
      setIsLoading(false);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.data?.result,
      });
      setIsLoading(false);
    } finally {
      setReload(false);
    }
  };

  const handleApplyMarkRead = async () => {
    try {
      const response = await StorageService.applyMarkRead({ fileList: rowSelectionModel });
      handleToastOpen({
        status: response?.reasonDesc === 'Success.',
        message: 'Alert(s) marked as read successfully',
      });
      setReload(true);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleApplyMarkUnread = async () => {
    try {
      const response = await StorageService.applyMarkUnread({ fileList: rowSelectionModel });
      handleToastOpen({
        status: response?.reasonDesc === 'Success.',
        message: 'Alert(s) marked as unread successfully',
      });
      setReload(true);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDeleteTapeAlert = async () => {
    try {
      const response = await StorageService.deleteTapeAlert({ fileList: rowSelectionModel });
      handleToastOpen({
        status: response?.reasonDesc === 'Success.',
        message: 'Alert(s) deleted successfully',
      });
      setReload(true);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    if (isReload) {
      getTapeAlertsList();
    }
  }, [isReload]);

  const getIcon = (type, status) => {
    if (type === 'info') {
      return <AnalysisInfoIcon sx={{ 'svg path': { fill: status === 'read' && darkSecondary.main } }} />;
    } if (type === 'warning') {
      return <Warning sx={{ color: status === 'unread' ? darkWarning.main : darkSecondary.main }} />;
    }
    return <CriticalIcon sx={{ 'svg path': { fill: status === 'read' && darkSecondary.main } }} />;
  };

  const columns: GridColDef[] = [
    {
      field: 'eventTime',
      headerName: 'Event Time',
      width: 200,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { timestamp, severity, status } = row;
        return (
          <Box display="flex" alignItems="end" gap="12px">
            {getIcon(severity, status)}
            <Typography sx={{ fontSize: '14px', color: status === 'read' && '#FFFFFFB2', fontWeight: status === 'unread' && 600 }}>
              {timestamp}
            </Typography>
          </Box>
        );
      }
    },
    {
      field: 'module',
      headerName: 'Module',
      minWidth: 50,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { module, status } = row;
        return (
          <span style={{ fontSize: '14px', color: status === 'read' && '#FFFFFFB2', fontWeight: status === 'unread' && 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {module}
          </span>
        );
      }
    },
    {
      field: 'client',
      headerName: 'Data Manager',
      width: 160,
      // flex: 1,
      // width: 180,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { client, status } = row;
        return (
          <span style={{
            color: !client?.length ? 'rgba(126, 127, 134, 0.85)' : (status === 'read' ? '#FFFFFFB2' : '#FFF'),
            fontSize: '14px',
            fontWeight: client?.length && status === 'unread' && 600,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
          >
            {client?.length ? client : 'Not Connected'}
          </span>
        );
      }
    },
    {
      field: 'description',
      headerName: 'Description',
      width: 500,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { description, status } = row;
        return (
          <Tooltip title={description || ''}>
            <span style={{ fontSize: '14px', color: status === 'read' && '#FFFFFFB2', fontWeight: status === 'unread' && 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {description}
            </span>
          </Tooltip>
        );
      }
    }
  ];

  const handleChangePageSizeChange = (val) => {
    setSelectedPageSizeOption(val);
    setReload(true);
  };

  const CustomFooter = () => (
    <GridFooterContainer>
      <Box width="100%" display="flex" alignItems="center" justifyContent="end" padding="6px 12px" gap="8px">
        Show
        <SdSelect width="100px" size="small" value={selectedPageSizeOption} onChange={(e: any) => handleChangePageSizeChange(e?.target?.value)}>
          {pageSizeOption?.map((ele) => <MenuItem key={ele?.value} value={ele?.value}>{ele?.label}</MenuItem>)}
        </SdSelect>
      </Box>
    </GridFooterContainer>
  );

  useEffect(() => {
    const filteredList = initialTapeAlertsList?.filter((alert) => (
      (!filterTapes?.clientName?.length || filterTapes?.clientName?.includes(alert?.client))
      && (!filterTapes?.module?.length || filterTapes?.module?.includes(alert?.module))
      && (!filterTapes?.severity?.length || filterTapes?.severity?.includes(alert?.severity))
      && (!filterTapes?.readStatus?.length || filterTapes?.readStatus?.includes(alert?.status))
    ));
    setTapeAlertsList(filteredList);
  }, [initialTapeAlertsList, filterTapes]);

  useEffect(() => {
    let apiCall;
    if (refreshTimer !== 0) {
      apiCall = setInterval(() => {
        getTapeAlertsList();
      }, refreshTimer);
    }

    return (() => {
      clearInterval(apiCall);
    });
  }, [refreshTimer]);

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
              Tape Alerts
            </Typography>
            <Button variant="outlined" size="medium" disabled={isLoading} startIcon={<CachedIcon />} onClick={() => setReload(true)}>
              Refresh
            </Button>
          </Box>
          <Box sx={{ height: '100%' }}>
            <SdTable
              columns={columns}
              rows={tapeAlertsList}
              getRowClassName={(params: GridRowClassNameParams<any>) => {
                const selectNewData = tapeAlertsList?.filter((e) => e?.status === 'unread')?.map((data) => data?.filename);
                if (selectNewData?.includes(params?.id)) {
                  return 'unread';
                }
                return 'selectedRow';
              }}
              headerColor={darkPrimary.dark}
              loading={isLoading}
              rowUniqFieldName="filename"
              autoHeight={false}
              checkboxSelection
              getRowId={(row) => row?.filename}
              pagination={false}
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(rowSelection) => setRowSelectionModel(rowSelection)}
              disableRowSelectionOnClick
              hideFooterPagination
              // slots={{
              //   footer: () => <CustomFooter />
              // }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <BoxStyleSecond>
              <Button
                variant="outlined" size="medium"
                disabled={!rowSelectionModel?.length}
                startIcon={<MarkReadIcon sx={{ 'svg path': { fill: !rowSelectionModel?.length && darkDisabled?.contrast } }} />}
                onClick={() => setMarkAction('read')}
              >
                Mark Read
              </Button>
              <Button
                variant="outlined" size="medium"
                disabled={!rowSelectionModel?.length}
                startIcon={<MarkUnreadIcon sx={{ 'svg path': { fill: !rowSelectionModel?.length && darkDisabled?.contrast } }} />}
                onClick={() => setMarkAction('unread')}
              >
                Mark Unread
              </Button>
              <Button
                variant="outlined" size="medium"
                disabled={!rowSelectionModel?.length}
                startIcon={<Delete />}
                onClick={() => setIsDeleteTape(true)}
              >
                Delete
              </Button>
            </BoxStyleSecond>

            {/* Auto Refresh Filter */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Typography variant="subtitle2" sx={{ minWidth: '100px', fontWeight: '300', p: '0px 0px 6px 0px', lineHeight: 'normal' }} noWrap>Set Auto Refresh Timer:</Typography>
              <SdSelect
                id="refreshTimer"
                name="refreshTimer"
                variant="outlined"
                size="small"
                placeholder="Auto Refresh Timer"
                value={refreshTimer}
                onChange={(e: any) => {
                  setRefreshTimer(e?.target?.value);
                }}
                width="120px"
              >
                {refreshTimerList.map((element) => (
                  <MenuItem value={element.value}>
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element.label}</Typography>
                  </MenuItem>
                ))}
              </SdSelect>

            </Box>
          </Box>
        </BoxStyle>
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '270px', gap: '5px', height: '100%' }}>
          <FilterTapeAlerts filterTapes={filterTapes} setFilterTapes={setFilterTapes} />
        </Box>
      </Box>

      <ConfirmationDialog
        message={markAction === 'read' ? 'Are you sure you want to mark selected alert(s) as read?' : 'Are you sure you want to mark selected alert(s) as unread?'}
        onCancel={() => {
          setMarkAction('');
        }}
        onConfirm={() => {
          if (markAction === 'read') {
            handleApplyMarkRead();
          } else {
            handleApplyMarkUnread();
          }
          setMarkAction('');
        }}
        open={markAction?.length > 0}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="Are you sure you want to delete selected alert(s) from Tape alerts?"
        onCancel={() => {
          setIsDeleteTape(false);
        }}
        onConfirm={() => {
          handleDeleteTapeAlert();
          setIsDeleteTape(false);
        }}
        open={isDeleteTape}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
