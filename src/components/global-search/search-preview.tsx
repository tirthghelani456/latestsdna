/* eslint-disable @typescript-eslint/no-unused-vars */
import { Accordion, AccordionDetails, AccordionSummary, Box, IconButton, Popper, Typography, Divider, CircularProgress } from '@material-ui/core';
import { Close, InfoOutlined } from '@material-ui/icons';
import { darkNeutral } from 'src/colors';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { formateSize } from 'src/shared/utils/commonFunctions';
import { Link } from '@mui/material';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';

interface SearchPreviewProps {
  open: boolean;
  onClose: () => void;
  target: any;
  catalogPath?: any
}

export const SearchPreview = (props: SearchPreviewProps) => {
  const { open, onClose, target, catalogPath } = props;
  const [expanded, setExpanded] = useState<string | false>(false);
  const [catalogDetail, setCatalogDetail]: any = useState({});
  const [isLoading, setLoading] = useState(false);

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };
  useEffect(() => {
    (async () => {
      const payload = {
        fileName: catalogPath
      };
      setLoading(true);
      try {
        const result = await projectApi.getGlobalPreviewData(payload);
        if (result) { setCatalogDetail(result); }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [catalogPath]);

  const renderProjectFields = (fileName = '', fullPaths = [], storeJobGuid = '') => (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'start',
    }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', padding: '0px 16px' }}>
        <Tooltip
          slotProps={{
            popper: {
              sx: {
                [`&.${tooltipClasses.popper}[data-popper-placement*="bottom"] .${tooltipClasses.tooltip}`]:
              {
                marginTop: '0px',
              },
                [`&.${tooltipClasses.popper}[data-popper-placement*="top"] .${tooltipClasses.tooltip}`]:
              {
                marginBottom: '0px',
              },
                [`&.${tooltipClasses.popper}[data-popper-placement*="right"] .${tooltipClasses.tooltip}`]:
              {
                marginLeft: '0px',
              },
                [`&.${tooltipClasses.popper}[data-popper-placement*="left"] .${tooltipClasses.tooltip}`]:
              {
                marginRight: '0px',
              },
              },
            },
          }} title={fileName?.length > 32 ? fileName : ''}
        >
          <Box maxWidth="50%">
            <Typography
              sx={{ fontWeight: 400, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', height: '30px', pt: '4px' }}
            >
              {fileName}
            </Typography>
          </Box>
        </Tooltip>
        <Box minWidth="50%" width="100%">
          <Divider sx={{ width: '100%', borderTop: '1px solid #7E7F86', height: 0, minWidth: '200px' }} />
        </Box>
      </Box>
      <Box width="100%">
        {
        fullPaths?.map((path) => (
          <Box sx={{ display: 'flex', alignItems: 'center', height: '30px', borderBottom: '1px solid #7E7F86' }}>
            {/* <Typography sx={{
              fontWeight: 400,
              fontSize: '13px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              margin: '0px 24px'
            }}
            >
              {path || '-'}
            </Typography> */}
            {path ? (
              <Tooltip title={`Navigate: ${path}`}>
                <Link
                  href={`/dashboard/projects/${storeJobGuid}/browse&searchMetadata?path=${path.substring(0, path.lastIndexOf('/'))}&filename=${path.substring(path.lastIndexOf('/') + 1, path.length)}`}
                  underline="none"
                  sx={{ color: '#FFFFFF',
                    fontWeight: 400,
                    fontSize: '13px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    margin: '0px 24px',
                    '&:hover': {
                      borderBottom: 'none',
                      color: '#1B90FF'
                    }
                  }}
                  target="_blank"
                >
                  {path}
                </Link>
              </Tooltip>
            ) : <p>-</p>}
          </Box>
        ))
      }
      </Box>
    </Box>
  );

  return (
    <>
      <Popper
        anchorEl={target} open={open} placement="bottom-end"
      >
        <Box
          sx={{
            backgroundColor: darkNeutral[100],
            width: '550px',
            height: 'calc(100vh - 400px)',
            borderRadius: '6px',
            boxShadow: '0px 0px 0px 1px #65676E',
            '&::-webkit-scrollbar': {
              width: 0
            },
            // overflow: 'hidden auto'
            overflow: 'hidden'
          }}
        >
          <Box sx={{ position: 'sticky', top: 0, zIndex: 1, backgroundColor: '#2A2F3C', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2">Detailed Results</Typography>
            <IconButton size="small" onClick={onClose}><Close /></IconButton>
          </Box>
          {isLoading ? <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100% - 80px)', width: '100%' }}><CircularProgress /></Box>
            : (
              <Box sx={{ p: 2 }}>
                <Box>
                  <Box sx={{ backgroundColor: '#363089', padding: '2px 8px 2px 8px', height: '36px', borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }} display="flex" alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle2">{`Projects | Total Files: ${catalogDetail?.overAllStats?.totalFiles} | Total Size: ${formateSize(catalogDetail?.overAllStats?.totalSize)}`}</Typography>
                    {/* <IconButton size="small" sx={{ p: 0 }}><InfoOutlined /></IconButton> */}
                  </Box>
                  <Box sx={{ padding: '6px',
                    border: '2px solid #363089',
                    borderBottomLeftRadius: '7px',
                    borderBottomRightRadius: '7px',
                    overflow: 'auto',
                    height: '100%',
                    maxHeight: 'calc(100vh - 525px)'
                  }}
                  >
                    {catalogDetail?.repoWiseData?.length > 0 && catalogDetail?.repoWiseData.map(({ repoDisplayName, fileName, catalogs, totalFiles, totalSize, storeJobGuid }) => (
                      <Accordion
                        key={repoDisplayName}
                        sx={{
                          '&.Mui-expanded': { marginTop: '0px' }
                        }} style={{ marginBottom: '5px' }} expanded={expanded === repoDisplayName} onChange={handleChange(repoDisplayName)}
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
                          <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="subtitle2">
                              {`${repoDisplayName} |  Total Files: ${totalFiles} |  Total Size: ${formateSize(totalSize)}`}
                            </Typography>
                          </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: '8px 0px 16px' }}>
                          <Box>
                            {renderProjectFields(fileName, catalogs, storeJobGuid)}
                          </Box>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                </Box>
              </Box>
            )}
        </Box>
      </Popper>
    </>
  );
};
