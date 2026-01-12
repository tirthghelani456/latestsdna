/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { Box, Button, IconButton, InputAdornment, Tooltip, Typography } from '@material-ui/core';
import { Close, FolderRounded, InsertDriveFileRounded, Search } from '@material-ui/icons';
import { useContext, useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { ProjectContext } from 'src/contexts/project-context';
import { useMounted } from 'src/hooks/use-mounted';
import useToast from 'src/hooks/use-toast';
import { Retrieve } from 'src/icons/retrieve';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import debounce from 'src/shared/utils/debounce';
import { SdTable } from 'src/shared/components/sd-table';
import { darkNeutral, darkPrimary, darkWarning, lightNeutral } from 'src/colors';
import TablePaginationActions from '@mui/material/TablePagination/TablePaginationActions';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import axios from 'axios';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { RetrieveFileDialog } from './retrieve-file-dialog';
import { SearchClipsMetadataViewDialog } from './project-search-clips-metadata-dialog';

export const ProjectSearchClips = () => {
  const mounted = useMounted();
  const { project, searchedDataByUSer, setSearchedDataByUser } = useContext(ProjectContext);
  const settings = JSON.parse(localStorage.getItem('settings'));
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const [searchClipState, setSearchClipState] = useState({
    data: [],
    totalRecords: 0,
    isLoading: false,
    message: ''
  });
  const [checkedValue, setCheckedValue] = useState([]);
  const [rowSelectionModal, setRowSelectionModal] = useState([]);
  const [isRetrieveFileDialogOpen, setisRetrieveFileDialogOpen] = useState(false);
  const [retrieveWarningDialog, setRetrieveWarningDialog] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [reqBody, setReqBody] = useState<any>({
    field: 'clipName',
    sort: 'asc',
    page: 0,
    pageSize: settings?.pageSize
  });
  const [cancelToken, setCancelToken] = useState(null);
  const [activeRowData, setActiveRowData] = useState(null);

  const filteredSelectedRows = rowSelectionModal.filter((e) => e);

  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const columns: GridColDef[] = [
    {
      field: 'fileIcon',
      headerName: '',
      width: 30,
      sortable: false,
      resizable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { isDir } = row;
        return (
          <IconButton size="small" disabled={row?.primary === 'false'} sx={{ p: 0 }}>
            {
              isDir === 'true' ? (
                <FolderRounded fontSize="small" sx={{ color: darkWarning.main }} />
              ) : (
                <InsertDriveFileRounded fontSize="small" sx={{ color: lightNeutral[600] }} />
              )
            }
          </IconButton>
        );
      },
    },
    {
      field: 'clipName',
      headerName: 'Clip Name',
      width: columnWidth?.searchClips?.['Clip Name'] || 350,
      sortable: true,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { clipName } = row;
        return (
          <div>
            {clipName}
          </div>
        );
      },
    },
    {
      field: 'type',
      headerName: 'Type',
      width: columnWidth?.searchClips?.Type || 180,
      sortable: false,
      resizable: true,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { type } = row;
        return (
          <div>{type}</div>
        );
      },
    },
    {
      field: 'path',
      headerName: 'Media Path',
      width: columnWidth?.searchClips?.['Media Path'] || 270,
      sortable: false,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { path } = row;

        return (
          <div>{path}</div>
        );
      },
    },
    // {
    //   field: 'tapeId',
    //   headerName: 'Tape ID',
    //   width: columnWidth?.searchClips?.['Tape ID'] || 165,
    //   sortable: true,
    //   disableColumnMenu: false,
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row } = params;
    //     const { tapeId } = row;

    //     return (
    //       <div>{tapeId}</div>
    //     );
    //   },
    // },
    {
      field: 'lastModified',
      headerName: 'Date Added',
      width: columnWidth?.searchClips?.['Date Added'] || 200,
      sortable: false,
      disableColumnMenu: false,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { lastModified } = row;

        return (
          <div>{lastModified}</div>
        );
      },
    }
  ];

  const getSearchedFolders = async (searchvalue = searchedDataByUSer) => {
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    setSearchClipState((prev) => ({ ...prev, isLoading: true }));

    const payload = {
      // sortfield: reqBody?.field?.length > 0 ? reqBody?.field : '',
      // sortdirection: reqBody?.field?.length > 0 ? (reqBody?.sort === 'desc' ? 'descending' : 'ascending') : '',
      searchTerms: searchvalue,
      repoGuid: project.repoGuid,
      hitsPerPage: reqBody.pageSize,
      currentPage: reqBody.page + 1
    };

    try {
      if (searchvalue) {
        const result = await projectApi.getSearchClips(payload, { cancelToken: newCancelToken.token });

        if (mounted.current) {
          setSearchClipState((prev) => ({ ...prev, data: result?.clipsList, totalRecords: result?.totalCount, message: result?.message }));
        }
      }
    } catch (err) {
      console.error(err?.message);
      if (mounted.current) {
        setSearchClipState((prev) => ({ ...prev, data: [] }));
      }
    } finally {
      setSearchClipState((prev) => ({ ...prev, isLoading: false }));
      localStorage.removeItem('clipSearchText');
    }
  };

  const handleSearchedFolders = (value) => {
    debounce(() => getSearchedFolders(value), 2000);
  };

  const handleSearchedData = (value) => {
    setSearchedDataByUser(value);
    if (value) handleSearchedFolders(value);
  };

  const handleCloseSearchBtn = () => {
    setSearchedDataByUser('*');
    handleSearchedFolders('*');
    if (cancelToken) cancelToken.cancel();
  };

  const handlePaginationModelChange = (e) => {
    setReqBody({ ...reqBody, page: e.page, pageSize: e.pageSize });
  };

  const handleSortModelChange = (e) => {
    setReqBody({ ...reqBody, field: e[0]?.field, sort: e[0]?.sort });
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      searchClips: {
        ...existingData?.searchClips,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  // const customLicenseOverlay = () => (
  //   <Box display="flex" justifyContent="center" alignItems="center" height="100%">
  //     {
  //       ((!searchClipState?.data?.length && searchClipState?.message === 'Success.')) ? (
  //         <Box>
  //           <Typography variant="body1" textAlign="center">No rows</Typography>
  //         </Box>
  //       ) : (
  //         <Box>
  //           <Typography variant="body1" textAlign="center">{searchClipState?.message}</Typography>
  //         </Box>
  //       )
  //     }
  //   </Box>
  // );

  function CustomFooter(): JSX.Element {
    return (
      <GridFooterContainer>
        <Tooltip title="Show JSON">
          <span>
            <IconButton size="medium" sx={{ ml: '12px' }}>
              <GetJsonIcon onClick={() => setShowJsonPayload('all')} sx={{ 'svg path': { fill: darkPrimary.main } }} />
            </IconButton>
          </span>
        </Tooltip>
        <Box sx={{ minWidth: 'fit-content' }}>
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

  useEffect(() => {
    if (searchedDataByUSer?.length > 0) {
      getSearchedFolders();
    }
  }, [reqBody]);

  useEffect(() => {
    if (!searchedDataByUSer?.length) {
      if (cancelToken) cancelToken.cancel();
      setSearchClipState((prev) => ({ ...prev, data: [], totalRecords: 0, message: '' }));
    }
  }, [searchedDataByUSer]);

  return (
    <>
      <Toast />
      <SdPageContainer>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '20px', mb: '20px' }}>
          <Box sx={{ width: '100%' }}>
            <SdInput
              fullWidth
              placeholder="Search for clips..."
              variant="outlined"
              value={searchedDataByUSer}
              onChange={(e) => {
                handleSearchedData(e?.target?.value);
              }}
              onBlur={(e) => {
                if (searchedDataByUSer?.trim() === '') {
                  handleSearchedData('*');
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    <IconButton sx={{ p: 0 }} onClick={handleCloseSearchBtn}>
                      <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                    </IconButton>
                  </>
                )
              }}
              sx={{ width: '100%' }}
            />
          </Box>
          <Box>
            {/* {
              !['Remote Target to FS']?.includes(project?.projectFlowDescription) && ( */}
            <Button
              startIcon={<Retrieve viewBox="0 0 19 19" sx={{ height: '24px', width: '24px', ...(checkedValue?.length === 0 && { 'svg path': { fill: 'rgba(126, 127, 134, 0.85)' } }) }} />}
              size="medium"
              onClick={() => {
                if (checkedValue?.some((e) => e?.isDir === 'true') && checkedValue?.some((e) => e?.isDir === 'false')) {
                  setRetrieveWarningDialog(true);
                } else {
                  setisRetrieveFileDialogOpen(true);
                }
              }}
              disabled={checkedValue?.length === 0}
            >
              Retrieve
            </Button>
            {/* )
            } */}
          </Box>
        </Box>

        <Box sx={{ height: '100%', width: '100%' }}>
          <SdTable
            loading={searchClipState?.isLoading}
            columns={columns}
            rows={searchClipState?.data}
            checkboxSelection
            headerColor={darkPrimary.dark}
            rowUniqFieldName="globalId"
            density="compact"
            getRowId={(params) => params?.globalId}
            // disableRowSelectionOnClick
            autoHeight={false}
            onRowSelectionModelChange={(ids) => {
              setRowSelectionModal(ids);
              const selectedRows = searchClipState?.data?.filter((row) => ids.includes(row.globalId));
              setCheckedValue(selectedRows);
            }}
            onRowDoubleClick={(params: any) => setActiveRowData(params?.row)}
            rowCount={searchClipState?.totalRecords}
            rowSelectionModel={rowSelectionModal}
            paginationMode="server"
            paginationModel={{ page: reqBody?.page, pageSize: reqBody?.pageSize }}
            onPaginationModelChange={(e) => handlePaginationModelChange(e)}
            sortingMode="server"
            // sortModel={[{ field: reqBody?.field, sort: reqBody?.sort }]}
            // onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
            onColumnResize={(newColumns) => handleColumnResize(newColumns)}
            slots={{
              // noRowsOverlay: customLicenseOverlay,
              footer: CustomFooter
            }}
          />
        </Box>

        {
          isRetrieveFileDialogOpen ? (
            <RetrieveFileDialog
              onClose={() => setisRetrieveFileDialogOpen(false)}
              open={isRetrieveFileDialogOpen}
              data={checkedValue}
              // path={displayedPath}
              searchedData={searchClipState?.data}
              checkedValue={checkedValue}
              parent="searchClips"
            />
          ) : ''
        }
        <ConfirmationDialog
          title="Warning"
          variant="warning"
        // message="Currently, we don't support submitting files and folders in the same request. You must either select folders or files."
          message="Please ensure that either files or folders are selected for retrieve, not both."
          open={retrieveWarningDialog}
          onConfirm={() => setRetrieveWarningDialog(false)}
          onCancel={() => setRetrieveWarningDialog(false)}
          confirmText="Ok"
          confirmBtncolor="primary"
          confirmVariant="contained"
        />

        {!!activeRowData && (
          <SearchClipsMetadataViewDialog
            open={!!activeRowData}
            handleClose={() => setActiveRowData(null)}
            repoGuid={project?.repoGuid}
            id={activeRowData?.globalId}
            title={activeRowData?.clipName}
            searchedClipText={searchedDataByUSer !== '*' && searchedDataByUSer}
          />
        )}

        {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[
            ...(showJsonPyload === 'all' ? [{
              jsonData: {
                searchTerms: searchedDataByUSer,
                repoGuid: project.repoGuid,
                hitsPerPage: reqBody.pageSize,
                currentPage: reqBody.page + 1
              },
              url: '/wildfly/searchClips',
            }] : []),
          ]}
          handleToastOpen={handleToastOpen}
        />
        )}

      </SdPageContainer>
    </>
  );
};
