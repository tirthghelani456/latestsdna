/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import { useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FileOpenIcon from '@mui/icons-material/FileOpen';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  IconButton,
  OutlinedInput,
  styled,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@material-ui/core';
import HistoryIcon from '@mui/icons-material/History';
import SearchIcon from '@mui/icons-material/Search';
import { darkPrimary, darkSecondary } from 'src/colors';
import { useParams } from 'react-router-dom';
import { projectApi } from 'src/api/project';
import { ProjectContext } from 'src/contexts/project-context';
import RefreshIcon from '@mui/icons-material/Refresh';
import { SdUtils } from 'src/shared/utils/sd-utils';
import { Close } from '@material-ui/icons';
import useToast from 'src/hooks/use-toast';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { TriggerActionIcons } from 'src/icons/trigger-action-icon';
import LoopIcon from '@mui/icons-material/Loop';
import CopyToClipBoard from './copy-to-clipboard';
import { TaggedByFilesDialog } from './project-tagged-files-dialog';

interface ViewJobDialogAdvanceProps {
  onClose: () => void;
  open: boolean;
  jobData?: any;
  viewInfo?: boolean;
  IsInfoModalOpen?: Boolean;
  showSearch?: boolean;
  getCheckedValueFullPath?: string;
}

export const ViewJobDialogAdvance: FC<ViewJobDialogAdvanceProps> = (props) => {
  const { open, onClose, jobData, showSearch, IsInfoModalOpen, viewInfo, getCheckedValueFullPath } = props;
  const { project } = useContext(ProjectContext);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [searchedValue, setSearchedValue] = useState('');
  const { jobGuid } = useParams();
  const [browseFolderProps, setBrowseFolderProps] = useState<any>({});
  const [status, setStatus] = useState('calculate');
  const [TaggedStatus, setTaggedStatus] = useState('calculate');
  const [getTaggedData, setGetTaggedData] = useState<any>({});
  const [isTaggedDetailExpanded, setISTaggedDetailsExpanded] = useState(true);
  const [isTaggedByFileDialogOpen, setIsTaggedByFileDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [showJsonPyload, setShowJsonPayload] = useState('');

  const handleSearchChange = (event) => {
    setSearchedValue(event.target.value);
  };

  const StyledBadge = styled(Box)(
    () => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '12px',
      color: darkSecondary.contrast,
      height: '32px',
      width: '32px',
      borderRadius: '50%',
      backgroundColor: '#7B61FF',
    })
  );

  const BrowseColumns = [
    { header: 'Directory Name', values: jobData?.directoryName },
    { header: 'Directory Path', values: jobData?.directoryPath },
    { header: 'Project Name', values: jobData?.projectName },
    // { header: 'Project Version', values: jobData?.projectVersion },
    // { header: 'Sub Folders', values: jobData?.numSubFolders },
    { header: 'Number of Files', values: jobData?.numFiles },
    { header: 'Total Size', values: jobData?.totalSize },
    ...([47, 48].includes(project?.projectTypeId)
      ? [
        { header: 'Number of Verified Files', values: jobData?.numVerifiedFiles || '' },
        { header: 'Total Size Verified', values: jobData?.totalSizeVerified || '' },
      ]
      : [])
  ];

  const projectColumns = [
    {
      header: 'jobGuid',
      values: jobGuid,
      icon:
  <IconButton
    sx={{
      cursor: 'pointer',
      p: 0
    }}
  >
    <CopyToClipBoard
      text={jobGuid}
      content={(
        <Tooltip title="Click here to copy jobGuid." arrow>
          <FileCopyIcon sx={{ color: '#506176' }} />
        </Tooltip>
            )}
    />
  </IconButton>
    },
    { header: 'Directory Name', values: jobData?.dirName, icon: null },
    { header: 'Directory Path', values: jobData?.dirPath, icon: null },
    { header: 'Project Name', values: jobData?.archiveName, icon: null },
    { header: 'Project Version', values: jobData?.archiveVersion, icon: null },
    { header: 'Sub Folders', values: jobData?.subDirCount, icon: null },
    { header: 'Number of Files', values: jobData?.fileCount, icon: null },
    { header: 'Total Size', values: jobData?.totalSize, icon: null },
  ];

  const getSizeAndCount = async () => {
    setStatus('calculating');
    try {
      const res = await projectApi.getSizeAndCountOfFolder(project?.repoGuid, jobData?.directoryPath);
      setBrowseFolderProps(res[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setStatus('calculated');
    }
  };

  const getTotalTaggedFilesData = async () => {
    setTaggedStatus('calculating');
    try {
      const payload = {
        repoGuid: project?.repoGuid,
        fullPath: getCheckedValueFullPath
      };
      const res = await projectApi.getTaggedData(payload);
      setGetTaggedData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setTaggedStatus('calculated');
    }
  };

  const getFieldValue = (header) => {
    if (header === 'Number of Files') {
      return browseFolderProps?.filesCount || '-';
    }
    return SdUtils.formatBytesForTransfered(browseFolderProps?.totalSize) || '-';
  };

  return (
    <>
      <Toast />
      <Dialog
        onClose={() => {
          onClose();
          setSearchedValue('');
        }}
        open={open}
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: '800px',
            boxShadow: '0px 0px 0px 1px #65676E',
          }
        }}
      >
        <div
          style={{
            backgroundColor: '#000000',
            borderRadius: '8px',
            padding: '10px'
          }}
        >
          <DialogContent sx={{ p: '10px !important', maxWidth: '800px', borderRadius: '6px' }}>
            <>
              {
            IsInfoModalOpen && jobData && Object.keys(jobData).length && !jobData?.logData && !jobData?.summary && (
              <Table sx={{ maxWidth: '1200px' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={3} sx={{ p: 0, backgroundColor: '#506176', borderTopLeftRadius: '6px', borderTopRightRadius: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 17px', }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <HistoryIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                          <Typography variant="h5">Directory Statistics</Typography>
                        </div>
                        <div>
                          {
                            showSearch && (
                              <FormControl variant="outlined">
                                <OutlinedInput
                                  id="outlined-adornment-weight"
                                  onChange={(e) => handleSearchChange(e)}
                                  endAdornment={<SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
                                  style={{
                                    height: '36px',
                                    width: '265px',
                                    background: 'rgba(30, 33, 52, 0.5)',
                                    borderRadius: '6px',
                                    boxShadow: '0px 1px 2px rgba(9, 30, 66, 0.08)',
                                  }}
                                />
                              </FormControl>
                            )
                          }
                        </div>
                        <div><IconButton onClick={onClose}><Close /></IconButton></div>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">General</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {BrowseColumns?.map((data) => (
                    <TableRow
                      key={data?.values}
                      hover
                      selected={data?.values !== null && searchedValue?.length > 0 && String(data?.values).toLowerCase().includes(searchedValue)}
                    >
                      <TableCell sx={{ py: '8px', px: '16px', borderBottomLeftRadius: ['Total Size']?.includes(data?.header) ? '7px' : '0px' }}>
                        {data?.header}
                      </TableCell>
                      <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1, borderBottomRightRadius: ['Total Size']?.includes(data?.header) ? '7px' : '0px' }}>
                        <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center', width: ['Number of Files', 'Total Size']?.includes(data?.header) ? '125px' : '100%', justifyContent: 'space-between' }}>
                          <p style={{ margin: '0px' }}>
                            {['Number of Files', 'Total Size']?.includes(data?.header) ? (
                              status === 'calculated' ? getFieldValue(data?.header) : (
                                status === 'calculating' ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                  : <Button size="small" variant="text" style={{ padding: 0, minWidth: 'fit-content', minHeight: 'fit-content' }} onClick={() => getSizeAndCount()}>Calculate</Button>)
                            ) : data?.values}

                          </p>
                          {(status === 'calculated' && ['Number of Files', 'Total Size']?.includes(data?.header)) && (
                          <IconButton color="primary" sx={{ p: 0, display: 'flex', justifyContent: 'flex-end' }} onClick={() => getSizeAndCount()}>
                            <RefreshIcon />
                          </IconButton>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* {
                    jobData?.targets
                      ? (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                            <Typography variant="subtitle2">Targets Used</Typography>
                          </TableCell>
                        </TableRow>
                      )
                      : ''
                  } */}
                  {/* {
                    Array.isArray(jobData?.targets) ? jobData?.targets?.map((target) => (
                      <TableRow
                        key={target?.value}
                        hover
                        selected={target?.value !== null && searchedValue?.length > 0 && target?.value.toLowerCase().includes(searchedValue)}
                      >
                        <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px' }}>
                          {target}
                        </TableCell>
                      </TableRow>
                    ))
                      : (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px' }}>
                            {jobData?.targets}
                          </TableCell>
                        </TableRow>
                      )
                  } */}
                  {/* {
                    jobData?.historyDetails?.length
                      ? (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                            <Typography variant="subtitle2">Run History</Typography>
                          </TableCell>
                        </TableRow>
                      )
                      : ''
                  } */}
                  {/* {
                    jobData?.historyDetails?.map((runs) => (
                      <TableRow
                        key={runs}
                        hover
                        selected={runs?.value !== null && searchedValue?.length > 0 && runs?.value.toLowerCase().includes(searchedValue)}
                      >
                        <TableCell sx={{ py: '8px', px: '16px' }} colSpan={2}>
                          {runs}
                        </TableCell>
                      </TableRow>
                    ))
                  } */}
                </TableBody>
              </Table>
            )
          }
              <Box sx={{ marginTop: '24px' }}>
                <Accordion
                  expanded={isTaggedDetailExpanded}
                  // onClick={() => setISTaggedDetailsExpanded(!isTaggedDetailExpanded)}
                  sx={{
                    '&.Mui-expanded': { marginTop: '0px' }
                  }} style={{ marginBottom: '5px' }}
                >
                  <AccordionSummary
                    // expandIcon={<ExpandMoreIcon />}
                    sx={{ backgroundColor: '#506176',
                      border: '1px solid #506176',
                      borderTopLeftRadius: '6px',
                      borderTopRightRadius: '6px',
                      minHeight: '60px !important',
                      padding: '2px 8px 2px 8px',
                      height: '60px',
                      m: 0,
                      display: 'flex',
                      justifyContent: 'space-between',
                      '.MuiAccordionSummary-content': {
                        margin: 0,
                        justifyContent: 'space-between'
                      },
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 17px', }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <TriggerActionIcons sx={{ height: '28px', width: '28px', color: '#fff' }} />
                        <Typography variant="h5">Action Tag Statistics</Typography>
                        {Object.entries(getTaggedData || {})?.length > 0 && (
                          <Box sx={{ display: 'flex' }}>
                            {' '}
                            <Tooltip title="Total Tagged FIle Count">
                              <StyledBadge>{getTaggedData?.taggedFileCount || 0}</StyledBadge>
                            </Tooltip>
                          </Box>
                        )}
                        <Box sx={{ display: 'flex' }}>
                          {TaggedStatus === 'calculating' ? <Box sx={{ display: 'flex', pl: '10px', pr: '10px' }}><CircularProgress sx={{ color: darkPrimary?.main }} size={20} /></Box> : <IconButton size="medium" onClick={() => getTotalTaggedFilesData()}><LoopIcon /></IconButton>}
                        </Box>
                      </div>
                    </div>
                    {Object.entries(getTaggedData || {})?.length > 0 && (
                    <Box sx={{ display: 'flex', ml: '12px', mr: '18px', p: 0, alignItems: 'center' }}>
                      <Tooltip title="Show JSON">
                        <span>
                          <IconButton size="medium" onClick={(event) => { event?.stopPropagation(); setShowJsonPayload('taggedData'); }}>
                            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.contrast } }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                    )}

                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: '0px 0px 0px' }}>
                    {Object.entries(getTaggedData || {})?.length > 0 && (
                    <Table size="small" aria-label="a dense table">
                      <TableHead>
                        <TableRow sx={{ backgroundColor: '#363089' }}>
                          <TableCell sx={{ padding: '6px 6px 6px 16px', fontSize: '14px', fontWeight: 400, width: '48%' }}>
                            Tag
                          </TableCell>
                          <TableCell sx={{ padding: '6px 6px 6px 22px', fontSize: '14px', fontWeight: 400, width: '39%' }}>
                            Number of Files (Tag/Untag/Total)
                          </TableCell>
                          <TableCell sx={{ padding: '6px 6px 6px 22px', fontSize: '14px', fontWeight: 400 }}>
                            View File
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {Object.entries(getTaggedData?.tags || {})?.map(([key, values]) => (
                          <TableRow
                            key={key}
                            sx={{
                              '&:last-child td, &:last-child th': { border: 0 },
                              fontFamily: 'Inter, sans-serif',
                              fontWeight: 400,
                              fontSize: '13px',
                              padding: '6px 12px',
                              // borderBottom: '1px solid #7E7F86',
                            }}
                          >
                            <TableCell sx={{ fontSize: '13px', padding: '6px 6px 6px 16px', borderBottomRightRadius: '6px', borderBottomLeftRadius: '6px' }}>
                              <span>{key}</span>
                            </TableCell>
                            <TableCell sx={{ fontSize: '13px', padding: '6px 6px 6px 22px' }}>
                              <div style={{ width: '200px', paddingLeft: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {values}
                                {' '}
                                /
                                {' '}
                                {getTaggedData?.untaggedFileCount}
                                {' '}
                                /
                                {' '}
                                {getTaggedData?.totalFileCount}
                                {' '}
                              </div>
                            </TableCell>
                            <TableCell sx={{ fontSize: '13px', padding: '6px 6px', pl: '32px', borderBottomRightRadius: '6px', borderBottomLeftRadius: '6px' }}>
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); setIsTaggedByFileDialogOpen(true); setSelectedRow({ key, values }); }}>
                                <Tooltip title={`List of files having "${key}" Tag`}>
                                  <FileOpenIcon sx={{ color: 'grey' }} fontSize="small" />
                                </Tooltip>
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    )}
                  </AccordionDetails>
                </Accordion>
              </Box>
            </>
          </DialogContent>
        </div>
      </Dialog>
      {isTaggedByFileDialogOpen && (
      <TaggedByFilesDialog
        open={isTaggedByFileDialogOpen}
        handleClose={() => setIsTaggedByFileDialogOpen(false)}
        getCheckedValueFullPath={getCheckedValueFullPath}
        repoGuid={project?.repoGuid}
        selectedRow={selectedRow}
        handleToastOpen={handleToastOpen}
      />
      )}
      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => { setShowJsonPayload(''); setSelectedRow({}); }}
        data={[
          ...(showJsonPyload === 'taggedData' ? [{
            jsonData: {
              repoGuid: project?.repoGuid,
              fullPath: getCheckedValueFullPath,
              tag: selectedRow?.key
            },
            url: '/tagged/catalogs',
            response: getTaggedData
          }] : []),
          ...(showJsonPyload === 'taggedFiles' ? [{
            jsonData: {
              repoGuid: project?.repoGuid,
              fullPath: getCheckedValueFullPath
            },
            url: '/tagged/catalogs/files',
          }] : []),

        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};

ViewJobDialogAdvance.defaultProps = {
  open: false
};

ViewJobDialogAdvance.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
  jobData: PropTypes.any,
  showSearch: PropTypes.bool,
  IsInfoModalOpen: PropTypes.bool,
  viewInfo: PropTypes.bool,
  getCheckedValueFullPath: PropTypes.string
};
