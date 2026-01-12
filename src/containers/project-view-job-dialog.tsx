import type { FC } from 'react';
import { useContext, useState } from 'react';
import PropTypes from 'prop-types';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import {
  Dialog,
  DialogContent,
  FormControl,
  IconButton,
  OutlinedInput,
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
import { darkPrimary } from 'src/colors';
import { useParams } from 'react-router-dom';
import { Close } from '@material-ui/icons';
import { ProjectContext } from 'src/contexts/project-context';
import CopyToClipBoard from './copy-to-clipboard';

interface ViewJobDialogProps {
  onClose: () => void;
  open: boolean;
  jobData?: any;
  viewInfo?: boolean;
  IsInfoModalOpen?: Boolean;
  showSearch?: boolean;
}

export const ViewJobDialog: FC<ViewJobDialogProps> = (props) => {
  const { open, onClose, jobData, showSearch, IsInfoModalOpen, viewInfo } = props;
  const { project } = useContext(ProjectContext);
  const [searchedValue, setSearchedValue] = useState('');
  const { jobGuid } = useParams();

  const handleSearchChange = (event) => {
    setSearchedValue(event.target.value);
  };

  const BrowseColumns = [
    { header: 'Directory Name', values: jobData?.directoryName },
    { header: 'Directory Path', values: jobData?.directoryPath },
    { header: 'Project Name', values: jobData?.projectName },
    { header: 'Project Version', values: jobData?.projectVersion },
    { header: 'Sub Folders', values: jobData?.numSubFolders },
    { header: 'Number of Files', values: jobData?.numFiles },
    ...(jobData?.verifiedFiles ? [{ header: 'Verified Files*', values: jobData?.verifiedFiles }] : []),
    { header: 'Total Size', values: jobData?.totalSize, icon: null },
    ...(jobData?.verifiedSize ? [{ header: 'Verified Size*', values: jobData?.verifiedSize }] : []),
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

  return (
    <Dialog
      onClose={() => {
        onClose();
        setSearchedValue('');
      }}
      open={open}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: '810px',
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
          {
            jobData?.summary?.length && (
              <Table sx={{ maxWidth: '1200px' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={3} sx={{ p: 0, backgroundColor: '#506176' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 17px', }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <HistoryIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                          <Typography variant="h5">Job Details</Typography>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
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
                                border: '1px solid #2A2F3C',
                                boxShadow: '0px 1px 2px rgba(9, 30, 66, 0.08)',
                              }}
                            />
                          </FormControl>
                          <div><IconButton onClick={onClose}><Close /></IconButton></div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">Summary Entries</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {jobData?.summary?.map((data) => (
                    <TableRow
                      key={data.value}
                      hover
                      selected={searchedValue?.length > 0 && ((data?.value !== null && data?.value?.toLowerCase().includes(searchedValue?.toLowerCase())) || data?.header?.toLowerCase().includes(searchedValue?.toLowerCase()))}
                    >
                      <TableCell sx={{ py: '8px', px: '16px' }}>
                        {data?.header}
                      </TableCell>
                      <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                        {
                          data?.header === 'Source directories: ' ? data?.value?.length && data?.value.split(',').map((path) => (
                            <>
                              <div key={path}>{path}</div>
                              <br />
                            </>
                          )) : data.value
                        }
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          }
          {
            jobData?.logData?.length && (
              <Table sx={{ maxWidth: '1200px' }}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#506176' }}>
                    <TableCell colSpan={6} sx={{ p: 0, backgroundColor: '#506176' }}>
                      <div style={{ padding: '12px 17px', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <HistoryIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                        <Typography variant="h5">Severity Log</Typography>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableHead>
                  <TableRow sx={{ py: '16px', px: '16px', backgroundColor: darkPrimary.dark }}>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Severity
                    </TableCell>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Topic
                    </TableCell>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Header
                    </TableCell>
                    <TableCell sx={{ py: '8px', px: '16px' }}>
                      Entry
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {jobData?.logData?.map((data) => (
                    <TableRow
                      key={data?.header}
                      hover
                    >
                      <TableCell>
                        <Typography color="#00BF67" variant="body2">{data?.severity}</Typography>
                      </TableCell>
                      <TableCell>
                        {data?.topic}
                      </TableCell>
                      <TableCell>
                        {data?.header}
                      </TableCell>
                      <TableCell>
                        {data?.entry}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          }
          {
            viewInfo && jobData && Object.keys(jobData).length && !jobData?.logData && !jobData?.summary && (
              <Table sx={{ maxWidth: '1200px' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={3} sx={{ p: 0, backgroundColor: '#506176' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 17px', }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <HistoryIcon sx={{ color: 'text.secondary' }} fontSize="large" />
                          <Typography variant="h5">Project Statistics</Typography>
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
                      </div>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={3} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                      <Typography variant="subtitle2">General</Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projectColumns?.map((data) => (
                    <TableRow
                      key={data?.values}
                      hover
                      selected={searchedValue?.length > 0 && ((data?.values !== null && String(data?.values).toLowerCase().includes(searchedValue.toLowerCase())) || String(data?.header).toLowerCase().includes(searchedValue.toLowerCase()))}
                    >
                      <TableCell sx={{ py: '8px', px: '16px' }}>
                        {data?.header}
                      </TableCell>
                      <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                        {data?.values}
                      </TableCell>
                      <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                        {data?.icon}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          }
          {
            IsInfoModalOpen && jobData && Object.keys(jobData).length && !jobData?.logData && !jobData?.summary && (
              <Table sx={{ maxWidth: '1200px' }}>
                <TableHead>
                  <TableRow>
                    <TableCell colSpan={3} sx={{ p: 0, backgroundColor: '#506176' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 17px', }}>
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
                      <TableCell sx={{ py: '8px', px: '16px' }}>
                        {data?.header}
                      </TableCell>
                      <TableCell sx={{ py: '8px', px: '16px', lineHeight: 1 }}>
                        {data?.values}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(jobData?.verifiedFiles?.toString()?.length > 0 && jobData?.verifiedSize?.toString()?.length > 0) && (
                    <TableRow>
                      <TableCell align="right" colSpan={2} sx={{ py: '10.5px', px: '16px', color: '#D9822B' }}>
                        *Calculation of verification statistics requires this project to be reindexed AFTER all tapes have been verified
                      </TableCell>
                    </TableRow>
                  )}
                  {
                    (Array.isArray(jobData?.targets) ? jobData?.targets?.filter((e) => e)?.length : jobData?.targets)
                      ? (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                            <Typography variant="subtitle2">Targets Used</Typography>
                          </TableCell>
                        </TableRow>
                      )
                      : ''
                  }
                  {
                    Array.isArray(jobData?.targets) ? jobData?.targets?.filter((e) => e)?.map((target) => (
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
                  }
                  {
                    jobData?.historyDetails?.filter((e) => e)?.length
                      ? (
                        <TableRow>
                          <TableCell colSpan={2} sx={{ py: '10.5px', px: '16px', backgroundColor: darkPrimary.dark }}>
                            <Typography variant="subtitle2">Run History</Typography>
                          </TableCell>
                        </TableRow>
                      )
                      : ''
                  }
                  {
                    jobData?.historyDetails?.filter((e) => e)?.map((runs) => (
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
                  }
                </TableBody>
              </Table>
            )
          }
        </DialogContent>
      </div>
    </Dialog>
  );
};

ViewJobDialog.defaultProps = {
  open: false
};

ViewJobDialog.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
  jobData: PropTypes.any,
  showSearch: PropTypes.bool,
  IsInfoModalOpen: PropTypes.bool,
  viewInfo: PropTypes.bool
};
