/* eslint-disable no-prototype-builtins */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-globals */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import {
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  Typography
} from '@material-ui/core';
import React, { useContext, useEffect, useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { StorageService } from 'src/api/storage-service';
import { ProjectContext } from 'src/contexts/project-context';
import { projectApi } from 'src/api/project';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { X as XIcon } from '../../icons/x';
import { FolderSelectSingle } from '../misc/folder-select-single';

// JSON Schema-like definition (unchanged)
const schema = {
  Source_path: {
    type: 'string',
    isBrowseField: true,
    description: 'Path of the source folder or file to process.',
    value: '/mnt'
  },
  Target_path: {
    type: 'string',
    isBrowseField: true,
    description: 'Destination path where output will be saved.',
  },
  Source_type: {
    type: 'string',
    enum: ['folder', 'csv'],
    default: 'folder',
    description: 'Indicates if the source is a folder or csv file.',
  },
  Transcode_output: {
    type: 'string',
    enum: ['video', 'audio', 'thumbnail', 'image', 'sprite', 'scene', 'face'],
    default: 'video',
    description: 'Type of output to generate.',
  },
  Transcode_app: {
    type: 'string',
    enum: ['ffmpeg'],
    default: 'ffmpeg',
    description: 'Application used for transcoding.',
  },
  Output_res: {
    type: 'integer',
    default: 1080,
    description: 'Output resolution for video transcode.',
  },
  Sprite_time: {
    type: 'integer',
    default: 10,
    description: 'Interval in seconds for generating video sprites.',
  },
  'Frame_Grab(%)': {
    type: 'integer',
    default: 50,
    min: 0,
    max: 100,
    description: 'Percentage of frames to grab for processing.',
  },
  Watermark: {
    type: 'integer',
    enum: [0, 1],
    default: 0,
    description: 'Flag to indicate whether to add watermark (0=no, 1=yes).',
  },
  Watermark_image: {
    type: 'string',
    description: 'Path to watermark image if Watermark=1.',
    isBrowseField: true,
  },
  Include: {
    type: 'string',
    description: 'Comma-separated list of file extensions to include.',
  },
  Exclude: {
    type: 'string',
    description: 'Comma-separated list of file extensions to exclude.',
  },
  Output_mode: {
    type: 'string',
    enum: ['delete', 'move'],
    default: 'delete',
    description: 'Action to perform on original files after processing.',
  },
  Threads: {
    type: 'integer',
    default: 4,
    description: 'Number of concurrent threads for processing.',
  },
  'Monitoring-GUID': {
    type: 'string',
    description: 'Unique identifier for monitoring this process.',
  },
  'Monitoring-Name': {
    type: 'string',
    description: 'Human-readable name for monitoring purposes.',
  },
  Log_Level: {
    type: 'integer',
    enum: [0, 1],
    default: 1,
    description: 'Logging level (0=none, 1=verbose).',
  }
};

// Formatting function for labels

const ProcessConfigDialog = (props) => {
  const { open, handleClose, processDetails, processSchema, handleToastOpen, isSchemaLoaded } = props;

  const initializeFormData = () => Object.fromEntries(
    Object.entries(processSchema || {})?.map(([key, meta]) => {
      const typeMeta: any = meta;
      const hasDefault = 'default' in typeMeta;
      const hasValue = 'value' in typeMeta && (() => {
        const val = typeMeta?.value;

        if (val === undefined || val === null) return false;

        if (Array.isArray(val)) return val?.length > 0;

        if (typeof val === 'string') return val?.length > 0;

        return Boolean(val);
      })();

      return [key, { ...typeMeta, value: hasValue ? typeMeta?.value : hasDefault ? typeMeta?.default : '', }];
    })
  );
  const [formData, setFormData] = useState(initializeFormData);
  const [selectedDataManager, setSelectedDataManager] = useState('');
  const [openBrowsePath, setOpenBrowsePath] = useState(false);
  const [browseKey, setBrowseKey] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const toLabel = (key) => key?.replace(/_/g, ' ')?.replace(/\(.*\)/, '')?.replace(/([a-z])([A-Z])/g, '$1 $2')?.replace(/\b\w/g, (char) => char?.toUpperCase())
    ?.trim();

  const getClientMachine = async () => {
    try {
      const result = await StorageService.getClientMachine();
      if (result && result?.length > 0) {
        setSelectedDataManager(result[0]?.clientguid);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getClientMachine();
  }, []);

  useEffect(() => {
    if (open && Object.keys(processSchema || {})?.length > 0) {
      setFormData(initializeFormData());
    }
  }, [open, processSchema]);

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: { ...prev[key], value, } }));
  };

  const mergeSchemaWithValues = (schemaVal, payload) => Object.fromEntries(
    Object.entries(schemaVal)?.map(([key, meta]) => {
      const typeMeta: any = meta;
      const value = payload?.hasOwnProperty(key) ? payload[key] : ('default' in typeMeta ? typeMeta?.default : '');

      return [key, { ...typeMeta, value }];
    })
  );

  const isNonEmpty = (val) => {
    if (val === undefined || val === null) return false;

    if (Array.isArray(val)) return val?.length > 0;

    if (typeof val === 'string') return val?.trim()?.length > 0;

    return true;
  };

  const getInputValue = (key) => {
    const currentValue = formData[key]?.value;
    if (isNonEmpty(currentValue)) {
      return currentValue;
    }

    const schemaItem = (processSchema || {})[key];
    if (schemaItem && isNonEmpty(schemaItem?.value)) {
      return schemaItem?.value;
    }

    if (schemaItem && isNonEmpty(schemaItem?.default)) {
      return schemaItem?.default;
    }

    return '';
  };

  const handleSubmit = async () => {
    const payloadConfig = Object.fromEntries(
      Object.entries(formData)?.map(([key, meta]) => [key, meta?.value])
    );

    const mergedConfig = mergeSchemaWithValues(processSchema || {}, payloadConfig);

    const payload = {
      processGuid: processDetails?.processGuid,
      processName: processDetails?.processName,
      processType: processDetails?.processType,
      config: mergedConfig,
    };

    try {
      const result = await projectApi.processConfigUpdate(payload);
      handleToastOpen({
        status: true,
        message: result?.message
      });
      handleClose();
    } catch (error) {
      console.error('Failed to update process config', error);
    }
  };

  const getPayload = () => {
    const payloadConfig = Object.fromEntries(
      Object.entries(formData)?.map(([key, meta]) => [key, meta?.value])
    );

    const mergedConfig = mergeSchemaWithValues(processSchema || {}, payloadConfig);
    const payload = {
      processGuid: processDetails?.processGuid,
      processName: processDetails?.processName,
      processType: processDetails?.processType,
      config: mergedConfig,
    };
    return payload;
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth PaperProps={{ sx: { height: '800px' } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography fontSize="24px" fontWeight="600">Process Config Params</Typography>
          <IconButton onClick={handleClose} size="small">
            <XIcon fontSize="small" sx={{ color: 'text.primary' }} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ padding: '0px 27px 24px 27px' }}>
          {isSchemaLoaded ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '18px',
                fontWeight: '500',
                color: 'text.secondary',
              }}
            >
              <CircularProgress />
            </Box>
          ) : !processSchema || Object.keys(processSchema)?.length === 0 ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '18px',
                fontWeight: '500',
                color: 'text.secondary',
              }}
            >
              No data available
            </Box>
          ) : (
            <Box display="flex" flexDirection="column" gap={2}>
              {Object.entries(processSchema || {})?.map(([key, meta]) => {
                const typeMeta: any = meta;
                const label = toLabel(key);
                const isBrowseField = typeMeta?.isBrowseField === true;
                const isInteger = typeMeta?.type === 'integer';
                const hasEnum = Array.isArray(typeMeta?.enum);

                if (typeMeta?.type === 'array' && typeMeta?.items?.enum) {
                  const selected = formData?.[key]?.value ?? [];

                  const toggleValue = (val) => {
                    const updated = selected?.includes(val) ? selected?.filter((v) => v !== val) : [...selected, val];
                    handleChange(key, updated);
                  };

                  return (
                    <Box key={key}>
                      <Box mb={1}>
                        <Typography fontWeight="bold">{label}</Typography>
                        {typeMeta?.description && (
                        <Typography variant="body2" color="textSecondary">
                          {typeMeta?.description}
                        </Typography>
                        )}
                      </Box>
                      <FormGroup row>
                        {typeMeta?.items?.enum?.map((opt) => (
                          <FormControlLabel
                            key={opt}
                            control={(
                              <Checkbox
                                checked={selected?.includes(opt)}
                                onChange={() => toggleValue(opt)}
                                color="primary"
                              />
                          )}
                            label={toLabel(opt)}
                          />
                        ))}
                      </FormGroup>
                    </Box>
                  );
                }

                // Browse Field input + Browse button
                if (isBrowseField) {
                  return (
                    <Box key={key} display="flex" alignItems="center" gap={1}>
                      <Box flexGrow={1}>
                        <Box mb={1}>
                          <Typography fontWeight="bold">{label}</Typography>
                          {typeMeta?.description && (
                          <Typography variant="body2" color="textSecondary">
                            {typeMeta?.description}
                          </Typography>
                          )}
                        </Box>
                        <SdInput
                          variant="outlined"
                          size="small"
                          value={getInputValue(key)}
                          onChange={(e) => handleChange(key, e?.target?.value)}
                          sx={{ width: '100%', height: 40 }}
                        />
                      </Box>

                      <Button
                        onClick={() => {
                          setOpenBrowsePath(true);
                          setBrowseKey(key);
                        }}
                        variant="outlined"
                        sx={{ height: 40, marginTop: '52px' }}
                      >
                        Browse
                      </Button>
                    </Box>
                  );
                }

                // Enum dropdown select
                if (hasEnum) {
                  return (
                    <FormControl fullWidth key={key}>
                      <Box mb={1}>
                        <Typography fontWeight="bold">{label}</Typography>
                        {typeMeta?.description && (
                        <Typography variant="body2" color="textSecondary">
                          {typeMeta?.description}
                        </Typography>
                        )}
                      </Box>
                      <Select
                        value={getInputValue(key)}
                        onChange={(e) => handleChange(key, e?.target?.value)}
                      >
                        {typeMeta?.enum.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option.toString()}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  );
                }

                // Integer input
                if (isInteger) {
                  return (
                    <Box key={key}>
                      <Box mb={1}>
                        <Typography fontWeight="bold">{label}</Typography>
                        {typeMeta?.description && (
                        <Typography variant="body2" color="textSecondary">
                          {typeMeta?.description}
                        </Typography>
                        )}
                      </Box>
                      <TextField
                        type="number"
                        fullWidth
                        value={getInputValue(key)}
                        inputProps={{
                          step: 0.01,
                          min: typeMeta?.min,
                          max: typeMeta?.max
                        }}
                        onChange={(e) => {
                          const intValue = parseInt(e?.target?.value, 10);
                          if (!isNaN(intValue)) {
                            handleChange(key, intValue);
                          } else if (e.target.value === '') {
                            handleChange(key, '');
                          }
                        }}
                      />
                    </Box>
                  );
                }

                // Default string input
                return (
                  <Box key={key}>
                    <Box mb={1}>
                      <Typography fontWeight="bold">{label}</Typography>
                      {typeMeta?.description && (
                      <Typography variant="body2" color="textSecondary">
                        {typeMeta?.description}
                      </Typography>
                      )}
                    </Box>
                    <TextField
                      fullWidth
                      value={getInputValue(key)}
                      onChange={(e) => handleChange(key, e?.target?.value)}
                    />
                  </Box>
                );
              })}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ gap: '12px' }}>
          <Button onClick={handleClose} color="secondary">
            Cancel
          </Button>
          <SdButtonGroup
            color="primary"
            onClick={handleSubmit}
            variant="contained"
            label="submit"
            handleJsonClick={() => setShowJsonPayload(true)}
          />

          {/* <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit
          </Button> */}
        </DialogActions>
      </Dialog>

      {openBrowsePath && (
        <FolderSelectSingle
          targetValue=""
          pathParts={[]}
          clientMachine={selectedDataManager}
          isShowTargetLocation
          onSubmit={(newFolder) => {
            handleChange(browseKey, newFolder);
            setOpenBrowsePath(false);
            setBrowseKey('');
          }}
          open={openBrowsePath}
          onClose={() => setOpenBrowsePath(false)}
        />
      )}
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ url: '/processCentral/config/save', jsonData: getPayload() }]}
        handleToastOpen={handleToastOpen}
      />
      )}

    </>
  );
};

export default ProcessConfigDialog;
