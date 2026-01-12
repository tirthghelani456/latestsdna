/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useContext } from 'react';
import { Box, Dialog, FormControl, FormGroup, IconButton, InputAdornment, Tooltip, Typography } from '@material-ui/core';
import { darkPrimary, lightNeutral } from 'src/colors';
import ListIcon from '@mui/icons-material/List';
import { FileCopyRounded } from '@mui/icons-material';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { projectApi } from 'src/api/project';
import { useParams } from 'react-router-dom';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { GridColDef, GridFooterContainer, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { ProjectContext } from 'src/contexts/project-context';
import { SdInput } from 'src/shared/components/sd-input';
import { Close, Search } from '@material-ui/icons';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import { Resizable } from 're-resizable';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';

interface IViewFileListingDialog {
  editData?: any,
  ticketData?: any,
  isOpen: boolean,
  handleClose?: (result?: any) => void;
  handleToastOpen?: (result?: any) => void;
}

export const ViewFileListingDialog = (props: IViewFileListingDialog) => {
  const settings: any = JSON.parse(localStorage.getItem('settings'));
  const { jobGuid } = useParams();
  const mounted = useMounted();
  const { logout } = useAuth();
  const { ticketData, editData, isOpen, handleClose, handleToastOpen } = props;
  const { project } = useContext(ProjectContext);
  const [ticketsFileListing, setTicketsFileListing] = useState([]);
  const [filteredTicketData, setFilteredTicketData] = useState([]);
  const [searchedData, setSearchedData] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [width, setWidth] = useState(930);
  const [height, setHeight] = useState(650);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: settings.pageSize || 25,
  });
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const getTicketFileList = async (startIndex = paginationModel?.page * paginationModel?.pageSize, pageSize = paginationModel?.pageSize) => {
    setTicketsFileListing([]);
    setIsLoading(true);
    try {
      const result = await projectApi.getTicketFileList(jobGuid, project?.repoGuid, project?.jobType, ticketData[0]?.folder, editData, startIndex, pageSize);

      if (mounted.current) {
        const data = result?.map((item, index) => ({ ...item, id: index }));
        setTicketsFileListing(data);
        setIsLoading(false);
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setTicketsFileListing([]);
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (searchedData?.length > 0) {
      const filteredData = ticketsFileListing?.filter((data) => data?.filename?.toLowerCase()?.includes(searchedData.toLowerCase()));
      setFilteredTicketData(filteredData);
    } else {
      setFilteredTicketData(ticketsFileListing);
    }
  }, [searchedData, ticketsFileListing]);

  useEffect(() => {
    if (isOpen) {
      getTicketFileList().catch(console.error);
      setSearchedData('');
    }
  }, [isOpen]);

  const columns: GridColDef[] = [
    {
      field: 'icon',
      headerName: '',
      width: 24,
      sortable: false,
      disableColumnMenu: true,
      renderCell: () => (
        <IconButton size="small">
          <FileCopyRounded fontSize="small" sx={{ color: lightNeutral[600] }} viewBox="0 0 20 20" />
        </IconButton>
      )
    },
    {
      field: 'filename',
      headerName: 'Source File Name',
      width: columnWidth?.ticketFileListing?.['Source File Name'] || 350,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { filename } = row;

        return (
          <Tooltip title={filename || ''} arrow>
            <Typography variant="subtitle2" fontWeight={400} noWrap>
              {filename}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'status',
      headerName: 'Status',
      width: columnWidth?.ticketFileListing?.Status || 90,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { status } = row;

        return (
          <Tooltip title={status || ''} arrow>
            <Typography component="span" variant="subtitle2" fontWeight={400} noWrap>
              {formatStatus(status)}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'runfolder',
      headerName: 'Last Run',
      width: columnWidth?.ticketFileListing?.['Last Run'] || 165,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { runfolder } = row;

        return (
          <Tooltip title={runfolder || ''} arrow>
            <Typography variant="subtitle2" fontWeight={400} noWrap>
              {runfolder}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'source',
      headerName: 'Source Folder',
      width: columnWidth?.ticketFileListing?.['Source Folder'] || 400,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { source } = row;

        return (
          <Tooltip title={source || ''} arrow>
            <Typography variant="subtitle2" fontWeight={400} noWrap>
              {source}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'target',
      headerName: 'Target',
      width: columnWidth?.ticketFileListing?.Target || 400,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { target } = row;

        return (
          <Tooltip title={target || ''} arrow>
            <Typography variant="subtitle2" fontWeight={400} noWrap>
              {target}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      ticketFileListing: {
        ...existingData?.ticketFileListing,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const handleResize = (e, direction, ref, size) => {
    setWidth(width + size?.width);
    setHeight(height + size?.height);
  };

  const handlePaginationModelChange = (e) => {
    setPaginationModel({ page: e?.page, pageSize: e?.pageSize });
    getTicketFileList(e?.page * e?.pageSize, e?.pageSize);
  };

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
        {CustomPagination()}
      </Box>
    </GridFooterContainer>
  );

  return (
    <>
      <Dialog
        PaperProps={{ sx: { margin: '0px', padding: ' 0px', overflow: 'hidden' } }}
        PaperComponent={DraggableBrowser}
        maxWidth={false} open={isOpen} onClose={handleClose}
      >
        {/* <SdPageContainer> */}
        <Resizable
          style={{ width: width || 930, height: height || 650, margin: 0, padding: 0 }}
          minHeight={650}
          minWidth={930}
          maxWidth={1540}
          maxHeight={900}
          defaultSize={{ width: 930, height: 650 }}
          enable={{ bottomRight: true, bottomLeft: true, topLeft: true }}
          onResizeStop={handleResize}
          bounds="window"
        >
          <Box padding="24px" style={{ height: '100%', minHeight: '620px' }}>
            <Box
              id="draggableDialog"
              sx={{
                cursor: 'move',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#434980',
                p: '13px 20px',
                borderRadius: '4px',
                justifyContent: 'space-between'
              }}
            >
              <Box sx={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
              }}
              >
                <ListIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                <Typography variant="h5">File Listing</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <FormGroup>
                  <FormControl fullWidth variant="outlined" />
                  <SdInput
                    variant="outlined"
                    autoFocus={false}
                    value={searchedData || ''}
                    onChange={(e) => setSearchedData(e?.target?.value)}
                    size="small"
                    InputProps={{
                      sx: {
                        height: '36px',
                        '& input::placeholder': {
                          fontSize: '16px',
                          fontWeight: '400',
                        },
                        paddingRight: '0px'
                      },
                      endAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                  />
                </FormGroup>
                <Box><IconButton onClick={handleClose}><Close /></IconButton></Box>
              </Box>
            </Box>

            <Box sx={{ height: 'calc(100% - 70px)', width: '100%' }}>
              <SdTable
                columns={columns}
                rows={filteredTicketData}
                headerColor={darkPrimary.dark}
                rowUniqFieldName="filename"
                density="compact"
                // hideFooter
                // pagination={false}
                getRowId={(row) => row?.filename}
                paginationMode="server"
                rowCount={ticketData?.find((e) => e?.ticketfilename === editData)?.fileCount}
                checkboxSelection={false}
                autoHeight={false}
                loading={isLoading}
                onColumnResize={(newColumns) => handleColumnResize(newColumns)}
                paginationModel={paginationModel}
                onPaginationModelChange={(e) => handlePaginationModelChange(e)}
                slots={{
                  footer: CustomFooter
                }}
              />
            </Box>
          </Box>
          {/* </SdPageContainer> */}
        </Resizable>
      </Dialog>

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          queryParams: {
            jobGuid,
            repoGuid: project?.repoGuid,
            jobType: project?.jobType,
            ticketType: ticketData[0]?.folder,
            ticketFileName: editData,
            startIndex: paginationModel?.page * paginationModel?.pageSize,
            pageSize: paginationModel?.pageSize
          },
          url: '/wildfly/ticket/getTicketFileList',
          swaggerLink: '/wildfly/getWildflyTicketGetticketfilelist'
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
