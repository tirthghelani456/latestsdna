/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Dialog, DialogContent, DialogTitle, IconButton, styled, Tooltip, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkPrimary, darkSecondary, darkText } from 'src/colors';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { SdTable } from 'src/shared/components/sd-table';
import { Close } from '@material-ui/icons';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';

export const TaggedByFilesDialog = (props) => {
  const { open, handleClose, repoGuid, getCheckedValueFullPath, selectedRow, handleToastOpen } = props;
  const [getTaggedFileList, setTaggedFileList] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [totalRecord, setTotalRecord] = useState('');
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const StyledBadge = styled(Box)(
    () => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '12px',
      color: darkSecondary.contrast,
      height: '30px',
      width: '30px',
      borderRadius: '50%',
      backgroundColor: 'grey',
    })
  );

  const Columns: GridColDef[] = [
    {
      field: 'fileName',
      headerName: 'File Name',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fileName } = row;

        return (
          <Tooltip title={fileName || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {fileName}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'fullPath',
      headerName: 'Full Path',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { fullPath } = row;

        return (
          <Tooltip title={fullPath || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {fullPath}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const getFileList = async () => {
    try {
      const payload = {
        repoGuid,
        fullPath: getCheckedValueFullPath,
        tag: selectedRow?.key,
        pageStartFrom: paginationModel?.page * paginationModel?.pageSize,
        perPageRecord: paginationModel?.pageSize

      };
      const result = await projectApi.getTaggedByFiles(payload);
      setTotalRecord(result?.totalFiles);
      setTaggedFileList([...result?.files]);
    //   setModuleList([...result?.runHistory]);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getFileList();
  }, [paginationModel]);

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" sx={{ ml: '12px' }} onClick={() => setShowJsonPayload(true)}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );

  return (
    <>
      <Dialog
        open={open}
        onClose={() => {
          handleClose();
        }}
        PaperProps={{ sx: { maxWidth: '950px', width: '850px', height: '600px' } }}
      >
        <DialogTitle style={{ padding: '14px 16px 0px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex' }}>
            <Typography variant="inherit" color={darkText.secondary}>{selectedRow?.key}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', ml: '10px' }}>
              {' '}
              <Tooltip title={`Number of Files having ${selectedRow?.key} tag`}>
                <StyledBadge>{totalRecord || 0}</StyledBadge>
              </Tooltip>
            </Box>
          </Box>
          {/* <Close sx={{ color: darkText.secondary }} /> */}
        </DialogTitle>
        <IconButton
          onClick={handleClose} sx={{
            position: 'absolute',
            right: 0,
            top: 0,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <Close />
        </IconButton>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Box sx={{ height: '100%', width: '100%', mt: '10px' }}>
            <SdTable
            // loading={isLoading}
              columns={Columns}
              rows={getTaggedFileList}
              headerColor={darkPrimary.dark}
              rowUniqFieldName="_id"
              checkboxSelection={false}
              autoHeight={false}
              density="compact"
            // hideFooter
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => setPaginationModel(e)}
              slots={{
                footer: () => <CustomFooter />
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => { setShowJsonPayload(false); }}
        data={[{
          jsonData: {
            repoGuid,
            fullPath: getCheckedValueFullPath,
            tag: selectedRow?.key
          },
          url: '/tagged/catalogs/files',
          response: getTaggedFileList
        },
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
