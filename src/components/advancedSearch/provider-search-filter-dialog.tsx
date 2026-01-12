/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable no-restricted-syntax */
import React, { useContext, useEffect, useState } from 'react';
import { Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormGroup, FormHelperText, IconButton, MenuItem, Radio, Select, Slider, TextField, Typography } from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { ProjectContext } from 'src/contexts/project-context';
import { projectApi } from 'src/api/project';
import { SdSelect } from 'src/shared/components/sd-select';
import { ArrowDropDown } from '@material-ui/icons';
import { X as XIcon } from '../../icons/x';
import { FolderSelectSingle } from '../misc/folder-select-single';

interface Property {
  default?: any;
  [key: string]: any;
}

export const ProviderSearchFilterDialog = (props) => {
  const { open, handleClose, storeDynamicSchema, handleToastOpen, setProviderDynamicSchema, aiLinkConfigProvider, aiLinkBucketName, providerDynamicSchema, searchedDataByUSer, getSearchedValue } = props;
  const { project } = useContext(ProjectContext);

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [selectTargetPath, setSelectTargetPath] = useState('');
  const [openBrowsePath, setOpenBrowsePath] = useState(false);
  const [bucketList, setBucketList] = useState(null);

  const selectedBucketId = aiLinkBucketName?.includes(':') ? aiLinkBucketName?.split(':')[0] : '';
  const selectAILinkBucket = aiLinkBucketName?.includes(':') ? aiLinkBucketName?.split(':')[1] : aiLinkBucketName;

  const requiredFields = storeDynamicSchema?.required ?? [];
  const anyOfConditions = storeDynamicSchema?.anyOf ?? [];

  function toLabel(key) { return key?.split('_').map((word) => word?.charAt(0)?.toUpperCase() + word?.slice(1))?.join(' '); }

  const getRenderPriority = (key: string, prop: any) => {
    if (prop?.enum && !prop?.isBucketField) return 4;
    if (prop?.isBucketField) return 1;
    if (prop?.isBrowseField) return 2;
    if (key === 'adjust_confidence_level') return 7;
    if (prop?.type === 'string' || prop?.type === 'number') return 3;
    if (prop?.type === 'boolean') return 5;
    if (prop?.type === 'array' && prop?.items?.enum) return 6;
    if (prop?.type === 'binary') return 8;
    return 999;
  };

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };
  const data = {
    order_by: 'updated_at',
    asset_tree: true,
    folder: '/Video'
  };
  const checkAnyOfValid = () => {
    if (anyOfConditions.length === 0) return true;
    return anyOfConditions.some((group) => group.required.every((field) => {
      const val = formData?.[field] !== undefined
        ? formData[field]
        : storeDynamicSchema?.properties?.[field]?.default;
      return !!val;
    }),);
  };

  useEffect(() => {
    if (Object.keys(providerDynamicSchema)?.length > 0) {
      setFormData(providerDynamicSchema);
    }
  }, [providerDynamicSchema]);

  useEffect(() => {
    if (Object.keys(storeDynamicSchema?.properties?.index_id || {})?.length > 0) {
      (async () => {
        setBucketList(null);
        try {
          const res = await projectApi.getCloudBuckets(project?.clientmachineId, aiLinkConfigProvider);
          setBucketList(res?.map((e) => e) || []);
          if (Object.keys(storeDynamicSchema?.properties?.index_id || {})?.length > 0) {
            const defaultBucket = res?.find((item) => (item?.id === (providerDynamicSchema?.index_id?.length > 0 ? providerDynamicSchema?.index_id : (aiLinkBucketName?.includes(':') ? aiLinkBucketName?.split(':')[0] : aiLinkBucketName))));
            handleChange('index_id', defaultBucket?.id);
          }
        } catch (err) {
          console.error('error : ', err);
          setBucketList([]);
        }
      })();
    }
  }, [storeDynamicSchema]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    for (const field of requiredFields) {
      const val = formData?.[field] !== undefined ? formData[field] : storeDynamicSchema?.properties?.[field]?.default;

      if (val === undefined || val === '' || (Array.isArray(val) && val.length === 0)) {
        newErrors[field] = 'This field is required';
      }
    }

    const file = formData?.query_media_file;
    const type = formData?.query_media_type;

    if (file && (!type || type === '')) {
      newErrors.query_media_type = 'This field is required when a media file is provided';
    }

    if (type && (!file || file === '')) {
      newErrors.query_media_file = 'This field is required when media type is selected';
    }

    if (!checkAnyOfValid()) {
      anyOfConditions.forEach((group) => {
        const isGroupValid = group.required.every((field) => {
          const val = formData?.[field] !== undefined ? formData[field] : storeDynamicSchema?.properties?.[field]?.default;
          return !!val;
        });

        if (!isGroupValid) {
          group?.required?.forEach((field) => {
            const val = formData?.[field] !== undefined ? formData[field] : storeDynamicSchema?.properties?.[field]?.default;
            if (!val) {
              newErrors[field] = 'Required as part of conditional group';
            }
          });
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const getProviderSearchParams = localStorage.getItem('ProviderSearchParams') ? JSON.parse(localStorage.getItem('ProviderSearchParams')) || [] : [];

    const mergedData = {
      ...Object.fromEntries(
        Object.entries(storeDynamicSchema?.properties ?? {}).map(([key, prop]) => {
          const property = prop as Property;
          return [key, property?.default];
        }),
      ),
      ...formData,
    };

    const newData = { [project?.jobGuid]: { ...mergedData } };
    getProviderSearchParams.push(newData);
    localStorage.setItem('ProviderSearchParams', JSON.stringify(getProviderSearchParams));
    setProviderDynamicSchema(mergedData);
    if (searchedDataByUSer?.length > 0) {
      getSearchedValue(searchedDataByUSer, mergedData);
    }
    handleClose();
  };

  const renderInput = (key: string, property: any) => {
    const value = formData?.[key] ?? property?.default ?? '';
    const isRequired = requiredFields?.includes(key);
    const error = Boolean(errors?.[key]);
    const helperText = errors?.[key];

    if (property.isBrowseField === true) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
          }}
        >
          <FormControl sx={{ width: '100%' }}>
            <SdInput
              variant="outlined"
              disabled={(aiLinkConfigProvider === 'frameio') === !!selectAILinkBucket?.length}
              value={(selectedBucketId?.length > 0 && selectTargetPath?.includes(':') ? selectTargetPath?.split(':')[1] : selectTargetPath) || value?.toString()?.includes(':') ? value?.split(':')[1] : value}
              onChange={(e) => { setSelectTargetPath(e?.target?.value); handleChange(key, e?.target?.value); }}
              spellCheck={false}
              size="small"
              placeholder="Select a target path"
              FormHelperTextProps={{ style: { fontSize: '13px', fontWeight: 200 } }}
            />
          </FormControl>
          <Button
            variant="outlined"
            disabled={(['filecatalyst', 'frameio', 'atempo', 'sdna-rest-api'].includes(aiLinkConfigProvider)) === !!selectAILinkBucket?.length}
            onClick={() => setOpenBrowsePath(true)}
          >
            Browse
          </Button>
        </Box>
      );
    }

    if (property.isBucketField === true) {
      return (
        <FormControl fullWidth required={isRequired} error={error}>
          <SdSelect
            size="small"
            displayEmpty
            defaultValue=""
            value={value}
            // placeholder="Select remote bucket "
            onChange={(e) => handleChange(key, e?.target?.value)}
            sx={{ width: '100%' }}
            MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
            // error={error && bucketList !== null && selectAILinkConfig !== 'sdna-azure-video-indexer' && !bucketList?.map((i) => i?.name)?.includes(selectAILinkBucket)}
            IconComponent={(iconProps) => (bucketList === null ? (<CircularProgress size={20} color="primary" {...iconProps} />) : (<ArrowDropDown {...iconProps} />))}
          >
            { bucketList?.map((item) => (<MenuItem value={item?.id}>{item?.name}</MenuItem>))}
          </SdSelect>
          {error && (<FormHelperText>This field is required</FormHelperText>)}
        </FormControl>
      );
    }

    if (property?.type === 'boolean') {
      return (
        <FormControl component="fieldset" required={isRequired} error={error}>
          <FormGroup row>
            <FormControlLabel
              control={(
                <Radio
                  checked={value === true}
                  onChange={() => handleChange(key, true)}
                  color="primary"
                />
              )}
              label="Yes"
            />
            <FormControlLabel
              control={(
                <Radio
                  checked={value === false}
                  onChange={() => handleChange(key, false)}
                  color="primary"
                />
              )}
              label="No"
            />
          </FormGroup>
          {helperText && (<FormHelperText>{helperText}</FormHelperText>)}
        </FormControl>
      );
    }

    // if (property?.enum) {
    //   return (
    //     <FormControl fullWidth required={isRequired} error={error}>
    //       <Select value={value} onChange={(e) => handleChange(key, e?.target?.value)}>
    //         {property?.enum?.map((opt) => (
    //           <MenuItem key={opt} value={opt}>
    //             {opt}
    //           </MenuItem>
    //         ))}
    //       </Select>
    //       {error && (<Typography variant="caption" color="error">{helperText}</Typography>)}
    //     </FormControl>
    //   );
    // }

    if (property?.enum) {
      return (
        <FormControl component="fieldset" required={isRequired} error={error}>
          <FormGroup row>
            {property?.enum?.map((opt) => (
              <FormControlLabel
                key={opt}
                control={(
                  <Radio
                    checked={value === opt}
                    onChange={() => handleChange(key, opt)}
                    color="primary"
                  />
            )}
                label={toLabel(opt)}
              />
            ))}
          </FormGroup>
          {error && <FormHelperText>{helperText}</FormHelperText>}
        </FormControl>
      );
    }

    if (property?.type === 'binary') {
      return (
        <>
          <Button variant="outlined" component="label" color={error ? 'error' : 'primary'}>
            Upload File
            <input
              type="file"
              hidden
              accept=".jpg, .jpeg, .png"
              onChange={(e) => {
                const file = e?.target?.files?.[0];
                if (file && !file.type.startsWith('image/')) {
                  handleToastOpen?.({
                    status: false,
                    message: 'Please select an image file.',
                  });
                  e.target.value = '';
                } else if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file?.type)) {
                  handleToastOpen?.({
                    status: false,
                    message: 'Only JPEG, JPG, and PNG files are allowed!',
                  });
                  e.target.value = '';
                } else if (e?.target?.files?.length !== 0) {
                  handleChange(key, e?.target?.files?.[0]);
                }
              }}
            />
          </Button>
          {error && (<Typography variant="caption" color="error">{helperText}</Typography>)}
        </>
      );
    }

    if (key === 'adjust_confidence_level' && property?.type === 'number') {
      return (
        <FormControlLabel
          label="Confidence Level"
          labelPlacement="start"
          style={{
            margin: 0,
            whiteSpace: 'nowrap',
            width: '100%',
            justifyContent: 'space-between',
          }}
          control={(
            <Box sx={{ width: '100%', pl: '28px' }}>
              <Slider
                valueLabelDisplay="auto"
                sx={{ mr: 1 }}
                size="small"
                marks
                step={0.1}
                min={property?.minimum ?? 0}
                max={property?.maximum ?? 1}
                value={value}
                onChange={(_, value) => handleChange(key, Number(value))}
              />
            </Box>
          )}
        />
      );
    }

    if (property?.type === 'number') {
      return (
        <TextField
          type="number"
          fullWidth
          required={isRequired}
          value={value}
          error={error}
          helperText={helperText}
          inputProps={{
            min: property?.minimum,
            max: property?.maximum,
            step: 0.01,
          }}
          onChange={(e) => handleChange(key, parseFloat(e?.target?.value))}
        />
      );
    }

    if (property?.type === 'array' && property?.items?.enum) {
      const selected = formData?.[key] ?? [];

      const toggleValue = (val) => {
        const updated = selected?.includes(val) ? selected?.filter((v) => v !== val) : [...selected, val];
        handleChange(key, updated);
      };

      return (
        <>
          <FormGroup row>
            {property?.items?.enum?.map((opt) => (
              <FormControlLabel
                key={opt}
                control={(
                  <Checkbox
                    checked={selected.includes(opt)}
                    onChange={() => toggleValue(opt)}
                    color={error ? 'error' : 'primary'}
                  />
                )}
                label={toLabel(opt)}
              />
            ))}
          </FormGroup>
          {error && (<Typography variant="caption" color="error">{helperText}</Typography>
          )}
        </>
      );
    }

    return (
      <TextField
        fullWidth
        required={isRequired}
        value={value}
        error={error}
        helperText={helperText}
        onChange={(e) => handleChange(key, e?.target?.value)}
      />
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { height: '600px' } }}
      >
        <DialogTitle sx={{ alignItems: 'center', justifyContent: 'space-between', display: 'flex' }}>
          <Typography sx={{ display: 'flex', fontSize: '24px', fontWeight: '600' }}>Provider Search Filter</Typography>
          <Box display="flex">
            <IconButton onClick={handleClose} size="small">
              <XIcon fontSize="small" sx={{ color: 'text.primary' }} />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {!Object.keys(storeDynamicSchema || {})?.length ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              height="100%"
              minHeight="400px"
            >
              <CircularProgress />
            </Box>
          ) : (
            Object.entries(storeDynamicSchema?.properties ?? {})
              .sort(([keyA, propA], [keyB, propB]) => getRenderPriority(keyA, propA) - getRenderPriority(keyB, propB))
              .map(([key, property]) => {
                const prop = property as any;
                return (
                  <Box key={key} mb={3}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {toLabel(key)}
                      {requiredFields?.includes(key) ? <span style={{ color: 'red' }}> *</span> : ''}
                    </Typography>

                    {prop?.description && (<Typography variant="body2" color="text.secondary" mb={1}>{prop?.description}</Typography>)}
                    {renderInput(key, prop)}
                  </Box>
                );
              })
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit
          </Button>
        </DialogActions>
      </Dialog>
      {openBrowsePath && (
        <FolderSelectSingle
          targetValue=""
          jobOwner={project?.jobOwner}
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              const updatedPath = newFolder?.replace(`${aiLinkConfigProvider}:${selectedBucketId ? `${selectedBucketId}:${selectAILinkBucket}` : selectAILinkBucket}`, '');
              setSelectTargetPath(updatedPath);
              handleChange('folder', updatedPath);
            }
            setOpenBrowsePath(false);
          }}
          configType={aiLinkConfigProvider}
          parent="options"
          pathParts={[]}
          foldersPath="/"
          frameIoProjectId=""
          sourceConfig={aiLinkConfigProvider}
          sourceBucket={selectedBucketId?.length > 0 ? `${selectedBucketId}:${selectAILinkBucket}` : selectAILinkBucket}
          clientMachine={project?.clientmachineId}
          open={openBrowsePath}
          onClose={() => setOpenBrowsePath(() => false)}
        />
      )}
    </>
  );
};
