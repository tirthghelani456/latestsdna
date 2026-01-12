/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-globals */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Accordion, AccordionDetails, AccordionSummary, Box, CircularProgress, Dialog, DialogContent, IconButton, Paper, Popper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkNeutral, lightNeutral } from 'src/colors';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { ProcessHistoryViewDialog } from './process-history-view-dialog';

export const ModuleListDialog = (props) => {
  const { open, handleClose, moduleID, target, moduleName, isProcessHistoryShow, ProcessStatusHistoryData, setDeleteIds, setIsRunsListCall, isRunsListCall } = props;
  const [moduleList, setModuleList] = useState(null);
  const [isOpenHistoryViewDialog, setIsOpenHostoryViewDialog] = useState(false);
  const [historyViewData, setHistoryViewData] = useState({});
  const [expanded, setExpanded] = useState<any>([]);

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded((prevExpanded: string[]) => {
      if (isExpanded) {
        return [...prevExpanded, panel];
      }
      return prevExpanded.filter((p) => p !== panel);
    });
  };

  function getDateOnly(dateString) {
    if (typeof dateString !== 'string') return null;
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().substring(0, 10);
  }

  const getPercentage = (percent, id) => (

    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress key={id} disableShrink size={28} thickness={3} value={percent} variant="determinate" sx={{ animationDuration: '550ms', left: 0, }} />
      <Box key={id} sx={{ top: 0, left: 0, bottom: 0, right: 0, position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
          {percent || '0'}
        </Typography>
      </Box>
    </Box>
  );

  const listData = (data, idx) => {
    if (!data) return null;

    const runsData = [
      { label: 'Run Type', value: data.processType },
      { label: 'Hostname', value: data.hostname },
      { label: 'Status', value: formatStatus(data.status) },
      { label: 'Run GUID', value: data?.runGuid, }
    ];

    const processStatusHistoryData = [
      { label: 'Date', value: data?.date?.replace('T', ' ').substring(0, data?.date?.length - 5) || '' },
      { label: 'Description', value: data?.description },
      { label: 'Percentage', value: `${data?.percentage} %` },
    ];

    const fieldsToDisplay = isProcessHistoryShow ? [...processStatusHistoryData] : [...runsData];

    return (
      <Box>
        {fieldsToDisplay.map((item : any, index) => (
          <>
            <Box
              key={item?._id}
              id={`native${item.label.replace(/\s+/g, '')}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                height: '30px',
                borderBottom: '1px solid #7E7F86',
              }}
            >
              <Typography
                sx={{
                  width: '33%',
                  fontWeight: 400,
                  fontSize: '13px',
                  margin: '0px 12px',
                }}
              >
                {item.label}
              </Typography>
              <Typography
                sx={{
                  fontWeight: 400,
                  fontSize: '13px',
                  width: '70%',
                }}
              >
                {item.value}
              </Typography>
            </Box>
          </>
        ))}
        {!isProcessHistoryShow && (
        <Box>
          <Accordion
            sx={{
              '&.Mui-expanded': { marginTop: '0px' }
            }} style={{ margin: '5px 0px 0px' }} expanded={[`${data?.date}_${idx}`]?.some((item) => expanded?.includes(item))} onChange={handleChange(`${data?.date}_${idx}`)}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              style={{
                backgroundColor: '#7030A0',
                height: '36px',
                minHeight: '36px',
                padding: '0px 10px'
              }}
            >
              Status History
            </AccordionSummary>
            <AccordionDetails sx={{ padding: '8px 0px 0px' }}>
              <Table size="small" aria-label="a dense table">
                <TableHead sx={{ borderBottom: '1px solid #7E7F86' }}>
                  <TableRow sx={{ borderBottom: '1px solid #7E7F86' }}>
                    <TableCell className="custom-cell" sx={{ padding: '6px 6px 6px 12px' }}>Date</TableCell>
                    <TableCell className="custom-cell" sx={{ padding: '6px 6px' }}>Description</TableCell>
                    <TableCell className="custom-cell" sx={{ padding: '6px 6px' }}>Status&nbsp;(%)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody sx={{ borderBottom: '1px solid #7E7F86' }}>
                  {data?.statusHistory?.map((row) => (
                    <TableRow
                      key={row.date}
                      sx={{ '&:last-child td, &:last-child th': { border: 0 }, fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: '13px', padding: '6px 12px', borderBottom: '1px solid #7E7F86' }}
                    >
                      <TableCell sx={{ fontSize: '13px', padding: '6px 6px 6px 12px', borderBottom: '1px solid #7E7F86' }}><Tooltip title={row?.date || ''}><span>{getDateOnly(row?.date)}</span></Tooltip></TableCell>
                      <TableCell sx={{ fontSize: '13px', padding: '6px 6px', borderBottom: '1px solid #7E7F86' }}><Tooltip title={row?.description || ''}><div style={{ width: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row?.description}</div></Tooltip></TableCell>
                      <TableCell sx={{ fontSize: '13px', padding: '6px 6px', borderBottom: '1px solid #7E7F86' }}>
                        <Tooltip title={row?.status || ''}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'space-between' }}>
                            <span>{row?.status}</span>
                            {getPercentage(Math.floor(row?.percentage || 0), row?.date)}
                          </Box>
                        </Tooltip>
                      </TableCell>

                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionDetails>
          </Accordion>
        </Box>
        )}
      </Box>
    );
  };

  const getModuleList = async () => {
    try {
      setModuleList(null);
      const result = await projectApi.getProcessModuleList(moduleID);
      setModuleList([...result?.runHistory]);
      setExpanded([...result?.runHistory?.map((item) => item?._id)]);
    } catch (error) {
      setModuleList([]);
      console.log(error);
    } finally {
      if (isRunsListCall) {
        setIsRunsListCall(false);
      }
    }
  };

  useEffect(() => {
    getModuleList();
  }, []);

  useEffect(() => {
    if (isRunsListCall) {
      getModuleList();
    }
  }, [isRunsListCall]);

  return (
    <>
      <Popper
        anchorEl={target} open={open} placement="bottom-start"
      >
        {!isProcessHistoryShow ? (
          <Box
            sx={{
              mt: '22px',
              mb: 6,
              backgroundColor: darkNeutral[100],
              width: '500px',
              minHeight: '432px',
              height: 'calc(100vh - 356px)',
              borderRadius: '6px',
              boxShadow: '0px 0px 0px 1px #65676E',
              '&::-webkit-scrollbar': {
                width: 0
              },
              overflow: 'auto'
            }}
          >
            <Box sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#1e212a' }}>
              <Box height="50px" sx={{ backgroundColor: lightNeutral[800], p: 2, position: 'sticky', top: 'inherit', zIndex: 1, mb: '10px' }} display="flex" alignItems="center" justifyContent="space-between">
                <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Typography variant="body1">{moduleName}</Typography>
                </Box>
                <Box display="flex" gap={2} alignItems="center" justifyContent="space-between">
                  <IconButton onClick={handleClose} sx={{ p: 0 }}>
                    <CloseIcon />
                  </IconButton>
                </Box>
              </Box>
              {moduleList === null ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 460px)', width: '100%' }}><CircularProgress /></Box> : !moduleList?.length ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 460px)', width: '100%' }}>No rows</Box> : (
                <Box sx={{ p: '0px 15px 12px 15px' }} display="flex" flexDirection="column" gap="10px">
                  <Box>
                    {moduleList?.map((item, idx) => (
                      <>
                        <Accordion
                          sx={{
                            '&.Mui-expanded': { marginTop: '0px' }
                          }} style={{ marginBottom: '5px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} expanded={[`${item?._id}`]?.some((val) => expanded?.includes(val))} onChange={handleChange(`${item?._id}`)}
                        >
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            sx={{ backgroundColor: '#363089', minHeight: '36px !important', padding: '2px 8px 2px 8px', height: '40px', display: 'flex', justifyContent: 'space-between' }}
                          >
                            <Typography sx={{ flexGrow: 1, color: '#fff', marginTop: '6px' }}>
                              {item?.createdAt?.replace('T', ' ').substring(0, item?.createdAt?.length - 5) || ''}
                            </Typography>

                            <Box sx={{ marginRight: '6px', marginTop: '4px' }}>
                              <Tooltip title="Delete">
                                <IconButton size="small" onClick={(e) => { e?.stopPropagation(); setDeleteIds(item?._id); }}>
                                  <DeleteFilterIcon sx={{ height: '24px', width: '24px' }} fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails sx={{ padding: '0px 0px 0px' }}>
                            <Box sx={{ marginBottom: '10px', padding: '6px 0px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                              <Box sx={{ marginBottom: '0px', padding: '0px 10px', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                                {listData(item, idx)}
                              </Box>
                            </Box>
                          </AccordionDetails>
                        </Accordion>
                      </>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              mt: '22px',
              mb: 6,
              backgroundColor: darkNeutral[100],
              width: '500px',
              minHeight: '432px',
              height: 'calc(100vh - 356px)',
              borderRadius: '6px',
              boxShadow: '0px 0px 0px 1px #65676E',
              '&::-webkit-scrollbar': {
                width: 0
              },
              overflow: 'auto'
            }}
          >
            <Box sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#1e212a' }}>
              <Box height="50px" sx={{ backgroundColor: lightNeutral[800], p: 2, position: 'sticky', top: 'inherit', zIndex: 1, mb: '10px' }} display="flex" alignItems="center" justifyContent="space-between">
                <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Typography variant="body1">{moduleName}</Typography>
                </Box>
                <Box display="flex" gap={2} alignItems="center" justifyContent="space-between">
                  <IconButton onClick={handleClose} sx={{ p: 0 }}>
                    <CloseIcon />
                  </IconButton>
                </Box>
              </Box>
              {!ProcessStatusHistoryData?.statusHistory?.length ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 670px)', width: '100%' }}><CircularProgress /></Box> : (
                <Box sx={{ p: '0px 15px 12px 15px' }} display="flex" flexDirection="column" gap="10px">
                  <Box>
                    {ProcessStatusHistoryData?.statusHistory?.map((item, idx) => (
                      <>
                        <Box
                          sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
                          display="flex"
                          alignItems="center"
                          justifyContent="space-between"
                        >

                          <Box display="flex" alignItems="center">
                            <Typography variant="body1">
                              {item?.status}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ marginBottom: '10px', padding: '6px 18px', border: '2px solid #363089', borderBottomLeftRadius: '7px', borderBottomRightRadius: '7px' }}>
                          {listData(item, idx)}
                        </Box>
                      </>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        )}
      </Popper>

      {
        isOpenHistoryViewDialog && (
          <ProcessHistoryViewDialog
            open={isOpenHistoryViewDialog}
            onClose={() => { setIsOpenHostoryViewDialog(false); setHistoryViewData({}); }}
            historyViewData={historyViewData}
          />
        )
      }
    </>
  );
};
