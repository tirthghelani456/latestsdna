/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import { useCallback, useContext, useEffect, useState } from 'react';
import { Button, Box, Tooltip, Typography, Dialog, IconButton, DialogContent, LinearProgress } from '@material-ui/core';
import { RemoveCircleOutline, Clear, ListAlt, Refresh } from '@material-ui/icons';
import {
  GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams
} from '@mui/x-data-grid-pro';
import { useParams } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import { darkNeutral, darkPrimary } from 'src/colors';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import useToast from 'src/hooks/use-toast';
import { useDialog } from 'src/hooks/use-dialog';
import { useAuth } from 'src/hooks/use-auth';
import { useMounted } from 'src/hooks/use-mounted';
import { ProjectContext } from 'src/contexts/project-context';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import { SdInput } from 'src/shared/components/sd-input';
import { Resizable } from 're-resizable';
import CloseIcon from '@mui/icons-material/Close';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import TablePaginationActions from '@mui/material/TablePagination/TablePaginationActions';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { ViewFileListingDialog } from './view-file-listing-dialog';
import Gear from '../icons/gear-icon.gif';
import { AddTicketDialog } from './add-ticket';

let apiCall;

export const ProjectTickets = () => {
  const { jobGuid } = useParams();
  const mounted = useMounted();
  const { logout } = useAuth();
  const [ClearAllDialogOpen, handleOpenClearAllDialog, handleCloseClearAllDialog] = useDialog();
  const [RemoveDialogOpen, handleOpenRemoveDialog, handleCloseRemoveDialog] = useDialog();

  const [ticketsRecords, setTicketsRecords] = useState([]);
  const [selectedTicketFileNames, setSelectedTicketFileNames] = useState([]);
  const [selectedTicketFileNamesForList, setSelectedTicketFileNamesForList] = useState('');
  const [isOpenViewFileListingDialog, setIsOpenViewFileListingDialog] = useState(false);
  const [isDataFetched, setIsDataFetched] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const { project } = useContext(ProjectContext);
  const [isAddTicket, setIsAddTicket] = useState(false);
  const [isALETicketAdded, setIsALETicketAdded] = useState<any>({});
  const [isALEStart, setIsALEStart] = useState(false);
  // const [width, setWidth] = useState(1050);
  // const [height, setHeight] = useState(625);
  const [openEditTargetFolder, setOpenEditTargetFolder] = useState<boolean>(false);
  const [targetLocation, setTargetLocation] = useState<String>(project?.targetFolder);
  const [isProcessing, setIsProcessing] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  // const handleResize = (e, { size }) => {
  //   setWidth(size.width);
  //   setHeight(size.height);
  // };

  // api
  const postRefreshTickets = async () => {
    const refreshTicketsPayload = {
      repoGuid: project?.repoGuid,
      jobGuid,
      jobType: project?.jobType,
    };

    try {
      const res = await projectApi.postRefreshTickets(refreshTicketsPayload);
      return res;
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.response?.data?.message
      });
      if (err?.response?.status === 401) { await logout(); }
      return null;
    }
  };

  const getTickets = async (isItemLocked) => {
    setIsDataFetched(true);
    try {
      const result = await projectApi.getAllTickets(jobGuid, project?.repoGuid, project?.jobType);
      if (mounted.current) {
        setTicketsRecords(result?.tickets);
        // if (isItemLocked === 'false') {
        setIsDataFetched(false);
        // }
      }
    } catch (err) {
      console.error(err);
      setIsDataFetched(false);
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  useEffect(() => {
    let timeout;
    if (isDataFetched) {
      setIsLoading(true);
    } else {
      timeout = setTimeout(() => {
        setIsLoading(false);
      }, 3000);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isDataFetched]);

  // api
  const postCheckTicketLock = async (result) => {
    setIsALEStart(false);

    const checkTicketLockPayload = {
      repoGuid: project?.repoGuid,
      jobGuid,
      jobType: project?.jobType,
      processId: result?.processId,
      ticketType: isALEStart ? 'other' : 'web',
      ticketId: ''
    };

    try {
      const res = await projectApi.postCheckTicketLock(checkTicketLockPayload);
      await getTickets(res?.itemLocked);
      setIsProcessing(res?.itemLocked);
      if (res?.itemLocked === 'true' && res?.success === '1') {
        apiCall = setTimeout(async () => {
          // const results = await postRefreshTickets();
          if (result?.success === '1' && result?.processId) {
            await postCheckTicketLock(result);
          } else {
            clearTimeout(apiCall);
            handleToastOpen({
              status: true,
              message: result?.message
            });
          }
          // await postRefreshTickets()
          // if()
          //   postCheckTicketLock({ data: results });
        }, 10000);
      }
      if (res?.itemLocked === 'false') {
        clearTimeout(apiCall);
        // await getTickets();
        setIsALETicketAdded({});
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.response?.data?.message
      });
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  // lifecycle hooks
  useEffect(() => {
    (async () => {
      try {
        const res = await postRefreshTickets();
        if (res?.success === '1' && res?.processId) {
          postCheckTicketLock(res);
        } else {
          clearTimeout(apiCall);
          handleToastOpen({
            status: true,
            message: res?.message
          });
        }
      } catch (err) {
        console.error(err);
      }
    })();

    // postRefreshTickets().then((result) => {
    //   postCheckTicketLock({ data: result });
    // }).catch(console.error);

    return () => {
      clearTimeout(apiCall);
    };
  }, []);

  useEffect(() => {
    (async () => {
      if (isALEStart) {
        try {
          // const res = await postRefreshTickets();
          if (isALETicketAdded?.success === '1' && isALETicketAdded?.processId) {
            postCheckTicketLock(isALETicketAdded);
          } else {
            clearTimeout(apiCall);
            handleToastOpen({
              status: true,
              message: isALETicketAdded?.message
            });
          }
        } catch (err) {
          console.error(err);
        }

        // postRefreshTickets().then((result) => {
        //   postCheckTicketLock({ data: result });
        // }).catch(console.error);
      }
    })();

    return () => {
      clearTimeout(apiCall);
    };
  }, [isALEStart, isALETicketAdded]);

  const handleRefreshTicket = async () => {
    try {
      const res = await postRefreshTickets();
      if (res?.success === '1' && res?.processId) {
        postCheckTicketLock(res);
      } else {
        clearTimeout(apiCall);
        handleToastOpen({
          status: true,
          message: res?.message
        });
      }
    } catch (err) {
      console.error(err);
    }

    // postRefreshTickets().then((result) => {
    //   postCheckTicketLock({ data: result });
    // }).catch(console.error);
  };

  const columns: GridColDef[] = [
    {
      field: 'ticketName',
      headerName: 'Ticket Name',
      width: 450,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { ticketName } = row;

        return (
          <Tooltip title={ticketName || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {ticketName}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'count',
      headerName: 'Item Count',
      flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fileCount } = row;

        return (
          <Tooltip title={fileCount || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {fileCount}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'size',
      headerName: 'Size',
      flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { estSize } = row;

        return (
          <Tooltip title={estSize || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {estSize}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { status } = row;

        return (
          <Tooltip title={status || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formatStatus(status)}
            </Typography>
          </Tooltip>
        );
      },
    },
    ...([47, 48]?.includes(project?.projectTypeId) ? [{
      field: 'tapesused',
      headerName: 'Tapes Used',
      width: 250,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { tapesused } = row;

        return (
          <Box
            dangerouslySetInnerHTML={{ __html: tapesused }}
          />
        );
      },
    }] : []),
  ];

  const handleClearAllTickets = (): void => {
    // api
    const response = {
      repoGuid: project?.repoGuid,
      jobGuid,
      jobType: project?.jobType,
      ticketType: ticketsRecords[0]?.folder
    };

    const postClearAllTickets = async () => {
      try {
        const res = await projectApi.postClearAllTicket(response);
        handleToastOpen({
          status: true,
          message: res?.message
        });
        handleRefreshTicket();
      } catch (err) {
        console.error(err);
        handleToastOpen({
          status: false,
          message: err?.response?.data?.message
        });
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    postClearAllTickets().catch(console.error);
    handleCloseClearAllDialog();
  };

  const handleRemoveTickets = (): void => {
    // api
    const response = {
      repoGuid: project?.repoGuid,
      jobGuid,
      jobType: project?.jobType,
      ticketType: ticketsRecords[0].folder,
      ticketFileNames: selectedTicketFileNames
    };

    const postRemoveTickets = async () => {
      try {
        const res = await projectApi.postRemoveTickets(response);
        res?.error
          ? handleToastOpen({
            status: false,
            message: res?.message
          })
          : handleToastOpen({
            status: true,
            message: res?.message
          });
        handleRefreshTicket();
        setSelectedTicketFileNames([]);
      } catch (err) {
        console.error(err);
        if (err?.response?.status === 401) { await logout(); }
      }
    };

    postRemoveTickets().catch(console.error);
    handleCloseRemoveDialog();
  };

  const handleClose = useCallback(async (res?: any) => {
    setIsOpenViewFileListingDialog(() => false);
    if (res) {
      handleRefreshTicket();
    }
  }, []);

  const handleSelectedModalChange = (items) => {
    setSelectedTicketFileNames(items);
    setSelectedTicketFileNamesForList(items[items.length - 1]);
  };

  const handleDoubleClickModelChange = (items) => {
    setSelectedTicketFileNames(items);
    setSelectedTicketFileNamesForList(items?.row?.ticketfilename);
    setIsOpenViewFileListingDialog(true);
  };

  useEffect(() => {
    let interval;
    if (project?.isApiProject === true && isProcessing === 'false') {
      interval = setInterval(() => {
        getTickets('false');
      }, 30000);
    }

    return (() => {
      clearInterval(interval);
    });
  }, [project, isProcessing]);

  // const customLicenseOverlay = () => (
  //   <Box display="flex" justifyContent="center" alignItems="center" height="100%">
  //     {
  //             isLoading ? (
  //               <img src={Gear} alt="my-gif" height="110" width="110" />
  //             ) : 'No rows'
  //           }
  //   </Box>
  // );

  function CustomFooter(): JSX.Element {
    return (
      <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
          {(isProcessing === 'true' || isLoading === true) && (
            <Box sx={{ display: 'flex', ml: '10px' }}>
              {isProcessing === 'true' ? <Typography variant="subtitle1" color="primary">Processing</Typography>
                : <Typography variant="subtitle1" color="primary">Waiting for tickets</Typography>}
              {/* <LinearProgress sx={{ color: '#7B61FF', height: '8px', borderRadius: '6px' }} /> */}
              <Typography
                color="#7B61FF"
                variant="h6"
                className="dot-pulse"
                sx={{ ml: '25px', mt: '10px' }}
              />
            </Box>
          )}
        </Box>
        <Box sx={{ minWidth: 'fit-content', display: 'flex', justifyContent: 'flex-end' }}>
          <GridPagination
            sx={{
              backgroundColor: darkNeutral[200],
              minHeight: '40px'
            }}
            ActionsComponent={TablePaginationActions}
          />
        </Box>

      </GridFooterContainer>
    );
  }

  return (
    <>
      <Toast />
      <SdPageContainer>
        <>
          <Box sx={{ height: '100%', width: '100%' }}>
            <SdTable
              // loading={isLoading}
              columns={columns}
              rows={ticketsRecords}
              checkboxSelection
              headerColor={darkPrimary.dark}
              rowUniqFieldName="name"
              density="compact"
              getRowId={(params) => params?.ticketfilename}
              onRowSelectionModelChange={(items) => handleSelectedModalChange(items)}
              onRowDoubleClick={(items) => handleDoubleClickModelChange(items)}
              autoHeight={false}
              slots={{
                // noRowsOverlay: customLicenseOverlay,
                footer: CustomFooter
              }}
            />
          </Box>
          <Box display="flex" justifyContent="space-between" flexWrap="wrap">
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                my: '26px'
              }}
            >
              {
              !project?.isApiProject && (
              <Button
                startIcon={<PlaylistAddIcon />}
                variant="outlined"
                size="small"
                onClick={() => setIsAddTicket(true)}
              >
                Add Ticket
              </Button>
              )
              }
              <Button
                startIcon={<RemoveCircleOutline />}
                variant="outlined"
                size="small"
                onClick={handleOpenRemoveDialog}
                disabled={selectedTicketFileNames?.length <= 0}
              >
                Remove
              </Button>
              <Button
                startIcon={<Clear />}
                variant="outlined"
                size="small"
                disabled={ticketsRecords?.length <= 0}
                onClick={handleOpenClearAllDialog}
              >
                Clear All
              </Button>
              <Button
                startIcon={<ListAlt />}
                variant="outlined"
                size="small"
                onClick={() => setIsOpenViewFileListingDialog(true)}
                disabled={selectedTicketFileNames?.length !== 1}
              >
                View File Listing
              </Button>
              <Button
                startIcon={<Refresh />}
                variant="outlined"
                size="small"
                onClick={handleRefreshTicket}
              >
                Refresh
              </Button>
            </Box>
            {
              [2, 13]?.includes(project?.projectTypeId) && ['ARCHIVETICKET']?.includes(project?.jobType) && (
              <Box display="flex" gap={2} my="26px">
                <Typography variant="subtitle2" alignSelf="center">Target Location:</Typography>
                <SdInput
                  variant="outlined"
                  placeholder="Select a target location"
                  value={targetLocation}
                  onChange={(e) => setTargetLocation(e.target.value)}
                  size="small"
                  InputProps={{
                    readOnly: !![13]?.includes(project?.projectTypeId)
                  }}
                />
                {/* {
                 [2]?.includes(project?.projectTypeId) && (
                 <Button
                   variant="outlined"
                   size="medium"
                   onClick={() => setOpenEditTargetFolder(true)}
                 >
                   Browse
                 </Button>
                 )
                } */}
              </Box>
              )
            }
          </Box>
          {
            isAddTicket && (
              <AddTicketDialog
                onClose={() => setIsAddTicket(false)}
                open={isAddTicket}
                setIsALETicketAdded={setIsALETicketAdded}
                setIsALEStart={setIsALEStart}
              />
            )
          }
          <ConfirmationDialog
            message="Please confirm if you want to clear all tickets from the tickets list."
            onCancel={handleCloseClearAllDialog}
            onConfirm={handleClearAllTickets}
            open={ClearAllDialogOpen}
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
            message="Please confirm if you want to remove the selected tickets from the tickets list."
            onCancel={handleCloseRemoveDialog}
            onConfirm={handleRemoveTickets}
            open={RemoveDialogOpen}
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

        {/* TARGET FOLDERS */}
        {openEditTargetFolder && (
        <FolderSelectSingle
          targetValue=""
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              setTargetLocation(newFolder);
            }
            setOpenEditTargetFolder(() => false);
          }}
          pathParts={[]}
          clientMachine={project?.clientmachineId}
          open={openEditTargetFolder}
          onClose={() => setOpenEditTargetFolder(() => false)}
        />
        )}

      </SdPageContainer>
      <ViewFileListingDialog
        editData={selectedTicketFileNamesForList}
        ticketData={ticketsRecords}
        isOpen={isOpenViewFileListingDialog}
        handleClose={handleClose}
        handleToastOpen={handleToastOpen}
      />

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          queryParams: {
            jobGuid: project?.jobGuid,
            repoGuid: project?.repoGuid,
            jobType: project?.jobType
          },
          url: '/wildfly/ticket/fetchAllTickets',
          swaggerLink: '/wildfly/getWildflyTicketFetchalltickets'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
