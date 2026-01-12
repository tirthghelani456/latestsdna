/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-useless-escape */
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Typography,
} from '@material-ui/core';
import { Resizable } from 're-resizable';
import { useState, useEffect, FC } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import CloseIcon from '@mui/icons-material/Close';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import { darkText } from 'src/colors';

interface CostAnalysisProps {
  isCostAnalysis?: boolean;
  handleCostClose?: () => void;
  projectName? : string;
  path?: string;
  fileCount?: any;
  fileSize?: any; // must be in GB
  isCost?: boolean;
  url?: string;
}

export const SubmitCostAnalysis : FC<CostAnalysisProps> = (props: any) => {
  const { isCostAnalysis = true, handleCostClose, projectName, path, fileCount, fileSize, isCost, url } = props;
  const [width, setWidth] = useState(1000);
  const [height, setHeight] = useState(450);
  const [projectNames, setProjectNames] = useState('');
  const [dir, setDir] = useState('');
  const [fileCounts, setFileCounts] = useState<any>(null);
  const [totalStorage, setTotalStorage] = useState<any>(null);
  const [approxFileSize, setApproxFileSize] = useState<any>(null);
  const [isObjectExtents, setIsObjectExtents] = useState(false);
  const [objectExtents, setObjectExtents] = useState(null);
  const [isWarn, setIsWarn] = useState(false);

  const handleResize = (e, direction, ref, size) => {
    setWidth(width + size?.width);
    setHeight(height + size?.height);
  };

  useEffect(() => {
    setFileCounts(0);
    setTotalStorage(0);
  }, [isCost]);

  // useEffect(() => {
  //   if (approxFileSize > objectExtents) {
  //     approxFileSizeValues = approxFileSize;
  //   }
  // }, [approxFileSize, objectExtents]);

  useEffect(() => {
    if (isObjectExtents) {
      if (approxFileSize > objectExtents) {
        setIsWarn(true);
      } else {
        setIsWarn(false);
      }
    }
  }, [approxFileSize, objectExtents]);

  useEffect(() => {
    if (!isCost) {
      setProjectNames(projectName);
      setDir(path);
      setFileCounts(fileCount);
      setTotalStorage(fileSize);
    }
  }, [projectName, path, fileCount, fileSize]);

  useEffect(() => {
    const data = totalStorage / fileCounts;
    if (Math.sign(totalStorage) && Math.sign(fileCounts)) {
      setApproxFileSize((+data.toFixed(2)));
    } else {
      setApproxFileSize(0);
    }
  }, [fileCounts, totalStorage]);

  useEffect(() => {
    if (isObjectExtents) {
      const data = totalStorage / objectExtents;
      if (Math.sign(totalStorage) && Math.sign(objectExtents)) {
        setFileCounts(data);
      } else {
        setFileCounts(0);
      }
    }
  }, [objectExtents]);

  // const formik = useFormik({
  //   initialValues: {
  //     projectNames,
  //     dir,
  //     fileCounts,
  //     totalStorage,
  //     approxFileSize,
  //     isObjectExtents,
  //     objectExtents: objectExtents || null
  //   },
  //   enableReinitialize: true,
  //   validationSchema: Yup.object().shape({
  //     projectNames: Yup.string().required(),
  //     dir: Yup.string().required(),
  //     fileCounts: Yup.number().positive('Value must be a positive number').required(),
  //     totalStorage: Yup.number().positive('Value must be a positive number').required(),
  //     approxFileSize: Yup.number().positive('Value must be a positive number').required(),
  //     isObjectExtents: Yup.boolean(),
  //     objectExtents: Yup.string()
  //   }),
  //   onSubmit: async (values, helpers) => {

  //   }

  // });

  const params = new URLSearchParams({
    totalStorage: (totalStorage / 1024)?.toString(), // here total storage is in GB and convert it to IB
    fileCount: fileCounts?.toString(),
    projectName: projectNames,
    directory: dir,
    approxFileSize: (approxFileSize / 1024)?.toString(),
  });

  return (
    <>
      <Dialog
        PaperProps={{ sx: { margin: '0px', padding: '0px', overflow: 'hidden' } }}
        PaperComponent={DraggableBrowser}
        maxWidth={false}
        open={isCostAnalysis}
        onClose={handleCostClose}
      >
        <Resizable
          style={{ width, margin: 0, padding: 0 }}
          minHeight={450}
          minWidth={1000}
          defaultSize={{ width: 1000, height: 450 }}
          enable={{ bottomRight: true, bottomLeft: true, topLeft: true }}
          onResizeStop={handleResize}
        >
          <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
            <IconButton
              aria-label="close"
              onClick={handleCostClose}
              sx={{
                position: 'absolute',
                right: 0,
                top: 0,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
          <DialogTitle style={{ paddingTop: '0px', paddingBottom: '0px' }}>
            Submit for Cost Analysis
          </DialogTitle>
          <DialogContent style={{ paddingBottom: '0px' }}>
            <Box>
              <Typography variant="body2" color={darkText.secondary}>Analyze your storage costs across multiple cloud vendors by submitting these data metrics.</Typography>
              <Typography variant="body2" color={darkText.secondary}>Note: A new window will open to a Tableau Dashboard.</Typography>
            </Box>
            <Box sx={{ my: 4 }}>
              <Box>
                <FormControlLabel
                  label="Project Name: "
                  labelPlacement="start"
                  sx={{
                    ml: 0,
                    whiteSpace: 'nowrap',
                  }}
                  control={(
                    <FormControl
                      sx={{ ml: '20px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        value={projectNames}
                        onChange={(e) => setProjectNames(e?.target.value)}
                        size="small"
                        sx={{ width: '500px' }}
                      />
                    </FormControl>
                  )}
                />
                <FormControlLabel
                  label="Directory: "
                  labelPlacement="start"
                  sx={{
                    ml: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    my: '20px'
                  }}
                  control={(
                    <FormControl
                      sx={{ flexGrow: 1, ml: '48px' }}
                      variant="outlined"
                    >
                      <SdInput
                        variant="outlined"
                        value={dir}
                        onChange={(e) => setDir(e.target.value)}
                        size="small"
                      />
                    </FormControl>
                  )}
                />
              </Box>
              <Box display="flex" justifyContent="" gap={5} sx={{ mb: '20px' }}>
                <Box>
                  <FormControlLabel
                    label="File Count: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                    }}
                    control={(
                      <FormControl
                        sx={{ ml: '110px' }}
                        variant="outlined"
                      >
                        <SdInput
                          variant="outlined"
                          sx={{ width: '240px' }}
                          value={fileCounts}
                          onChange={(e) => {
                            if (e.target.value && !!(e.target.value).match(/^[+]?(\d+(\.\d*)?|\.\d+)$/)) {
                              setFileCounts((e.target.value));
                            } else if (!e.target.value) {
                              setFileCounts((e.target.value));
                            }
                          }}
                          size="small"
                        />
                      </FormControl>
                    )}
                  />
                </Box>
                <Box>
                  <FormControlLabel
                    label="Total Storage (in GB): "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                    }}
                    control={(
                      <FormControl
                        sx={{ ml: '20px' }}
                        variant="outlined"
                        fullWidth
                      >
                        <SdInput
                          variant="outlined"
                          value={totalStorage}
                          onChange={(e) => {
                            if (e.target.value && !!((e.target.value).match(/^[+]?(\d+(\.\d*)?|\.\d+)$/))) {
                              setTotalStorage((e.target.value));
                            } else if (!e.target.value) {
                              setTotalStorage((e.target.value));
                            }
                          }}
                          size="small"
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                                GB
                              </InputAdornment>
                            ),
                          }}
                        />
                      </FormControl>
                    )}
                  />
                </Box>
              </Box>
              <Box display="flex" gap={5} sx={{ mb: '20px' }}>
                <Box>
                  <FormControlLabel
                    label="Approx File Size (in GB): "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                    }}
                    control={(
                      <FormControl
                        sx={{ ml: '20px' }}
                        variant="outlined"
                        fullWidth
                      >
                        <SdInput
                          variant="outlined"
                          value={approxFileSize}
                          onChange={(e) => {
                            if (e.target.value && !!((e.target.value).match(/^[+]?(\d+(\.\d*)?|\.\d+)$/))) {
                              setApproxFileSize((e.target.value));
                            } else if (!e.target.value) {
                              setApproxFileSize((e.target.value));
                            }
                          }}
                          size="small"
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                                GB
                              </InputAdornment>
                            ),
                          }}
                        />
                      </FormControl>
                    )}
                  />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                  <Box display="flex" justifyContent="space-between" gap={2}>
                    <FormControlLabel
                      label="Object Extents"
                      control={(
                        <Checkbox
                          checked={isObjectExtents}
                          onChange={(e) => {
                            if (!e?.target.checked) {
                              setFileCounts(fileCounts);
                              setObjectExtents(null);
                            }
                            setIsObjectExtents(e.target.checked);
                          }}
                        />
                      )}
                    />
                    <FormControl>
                      <SdSelect
                        size="small"
                        disabled={!isObjectExtents}
                        onChange={(e) => setObjectExtents(e.target.value)}
                        value={objectExtents}
                        error={isObjectExtents && isWarn}
                        helperText={
                          isObjectExtents && isWarn ? 'Must be greater than approx file size' : ''
                        }
                        sx={{
                          fontSize: '12px',
                          width: '240px',
                          ml: '10px',
                        }}
                      >
                        {[1, 2, 5, 10]?.map((e) => (
                          <MenuItem value={e}>{`${e} GB`}</MenuItem>
                        ))}
                      </SdSelect>
                    </FormControl>
                  </Box>
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button variant="text" size="medium" onClick={handleCostClose}>Cancel</Button>
            <Button
              variant="contained" size="medium" disabled={
                !projectNames?.length
                || !dir?.length
                || fileCounts <= 0
                || approxFileSize < 0
                || (isObjectExtents && isWarn)
                || totalStorage <= 0
              }
              sx={{
                '&: hover': {
                  backgroundColor: '#7B61FF',
                },
              }}
            >
              <Link
                // href={`${url}?Total Storage=${totalStorage / 1024}&File Count=${fileCounts}&Project Name=${`${projectNames}`}&Directory=${`${dir}`}&Approx File Size=${approxFileSize / 1024}`}
                href={`/dashboard/cloud-cost-analysis?${params.toString()}`}
                target="_blank"
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': {
                    backgroundColor: '#7B61FF',
                  },
                }}
                underline="none"
              >
                Submit
              </Link>
            </Button>
          </DialogActions>
        </Resizable>
      </Dialog>

    </>
  );
};
