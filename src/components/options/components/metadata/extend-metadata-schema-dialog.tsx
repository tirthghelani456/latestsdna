/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import styled from '@emotion/styled';
import { Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, IconButton, MenuItem, Popper, Radio, RadioGroup, TextField, Tooltip, Typography, Zoom } from '@material-ui/core';
import { ArrowDropDown, Close } from '@material-ui/icons';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { projectApi } from 'src/api/project';
import { darkPrimary, darkSecondary } from 'src/colors';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { ProjectContext } from 'src/contexts/project-context';
import useToast from 'src/hooks/use-toast';
import { SdInput } from 'src/shared/components/sd-input';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { colorArray } from 'src/shared/utils/filter-operators';

function TransitionZoomCenter(props) {
  return <Zoom style={{ transformOrigin: 'center' }} timeout="1" {...props} />;
}
export const ExtendMetadataSchemaDialog = (props) => {
  const { project } = useContext(ProjectContext);
  const { open, handleClose, showdata, isEditSchema = false, schemaData = {}, handleRefresh = () => {}, handleToastOpen, getExtendData } = props;
  const [colorLabelList, setColorLabelList] = useState(null);
  const [selectedColorLabelId, setSelectedColorLabelId] = useState([]);
  const [groupselection, setGroupSelection] = useState('new');
  const [newColorTags, setNewColorTags] = useState({ label: '', color: '#A9B4BE' });
  const [defaultColorPicker, setDefaultColorPicker] = useState<string>(newColorTags?.color || '#A9B4BE');
  const [colorPicker, setColorPicker] = useState(false);
  const [schemaSelection, setSchemaSelection] = useState('new_schema');
  const [schemaName, setSchemaName] = useState('');
  const [typeName, setTypeName] = useState('');
  const [getSchemaId, setSchemaId] = useState<any>({});
  const [getSectionValue, setSectionValue] = useState([]);
  const [defaultColorLabel, setDefaultColorLabel] = useState<string>(newColorTags?.label || '');
  const [isSaveClicked, setSaveClicked] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [existingSchemaList, setExistingSchemaList] = useState([]);
  const [getGroupingList, setGroupingList] = useState([]);
  const [selectedMetadata, setSelectedMetadata] = useState([]);
  const [selectedProviderData, setSelectedProviderData] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isProviderDropDownOpen, setISProviderDropDownOpen] = useState(false);
  const [isFileFormatDropDownOpen, setIsFileFormatDropDownOpen] = useState(false);
  const [isChecked, setIsChecked] = useState([]);
  const [getProviderValue, setProviderValue] = useState([]);
  const [getAIEnrichedProviderValue, setAIEnrichedProviderValue] = useState([]);
  const [providerGroupList, setProviderGroupList] = useState([]);
  const [aiEnrichedProviderGroupList, setAiEnrichedProviderGroupList] = useState([]);
  const [formatGroupList, setFormatGroupList] = useState([]);
  const [selectedFormatData, setSelectedFormatData] = useState([]);
  const [getEditDataAIEnrichedProviderValue, setEditDataAIEnrichedProviderValue] = useState([]);
  const [isAIEnrichedProviderDropDownOpen, setISAIEnrichedProviderDropDownOpen] = useState(false);

  const metadataTypeList = [
    { label: 'Select All', value: 'all' },
    { label: 'Native', value: 'native' },
    { label: 'Inherited', value: 'inherited' },
    { label: 'Application', value: 'application' },
    { label: 'User Defined', value: 'user' },
    { label: 'Extended', value: 'extended' },
    { label: 'AI Enriched', value: 'aiEnriched' },
  ];
  const typeList = ['Default', 'AI Sage'];

  const getMetaDataSchemaList = async () => {
    try {
      const res = await projectApi.getMetaDataSchemaList(0, 25);
      setExistingSchemaList([...res?.result]);
    } catch (error) {
      console.log(error);
    }
  };

  const StyledBadge = styled(Box)(
    () => ({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '10px',
      color: darkSecondary.contrast,
      height: '24px',
      width: '24px',
      borderRadius: '50%',
      backgroundColor: darkSecondary.main,
    })
  );

  const getMetadataValues = (
    list: any[] = [],
    type: 'metadata' | 'provider' | 'aienriched' | 'format' = 'metadata'
  ) => {
    const labelCounts = list.reduce((acc, item) => {
      acc[item?.label] = (acc[item?.label] || 0) + 1;
      return acc;
    }, {});

    const uniqueLabels = Object.keys(labelCounts);
    const totalCount: any = Object.values(labelCounts).reduce((a: number, b: number) => a + b, 0);
    const duplicates = totalCount - uniqueLabels.length;

    const capitalize = (str: string) => (str ? str === 'aiEnriched' ? 'AI Enriched' : str.charAt(0).toUpperCase() + str.slice(1) : '');

    const labelString = uniqueLabels.map(capitalize).join(', ');
    const duplicateCount = duplicates > 0 ? duplicates : 0;

    if (type === 'provider') {
      return {
        providerValueA: labelString,
        providerValueB: duplicateCount,
      };
    } if (type === 'format') {
      return {
        formatValueA: labelString,
        formatValueB: duplicateCount,
      };
    } if (type === 'aienriched') {
      return {
        aiENrichedValueA: labelString,
        aiENrichedValueB: duplicateCount,
      };
    }

    return {
      valueA: labelString,
      valueB: duplicateCount,
    };
  };
  const { valueA, valueB } = getMetadataValues(selectedMetadata, 'metadata');
  const { providerValueA, providerValueB } = getMetadataValues(selectedProviderData, 'provider');
  const { formatValueA, formatValueB } = getMetadataValues(selectedFormatData, 'format');
  const { aiENrichedValueA, aiENrichedValueB } = getMetadataValues(getEditDataAIEnrichedProviderValue, 'aienriched');

  const handleLabelChange = (newLabel) => {
    setDefaultColorLabel(newLabel);
  };

  const handleColorChange = (newColorCode) => {
    setDefaultColorPicker(newColorCode);
  };

  const getColorLabelList = async () => {
    try {
      setColorLabelList(null);
      const res = await projectApi.getColorLabelsList('metadata_schema');
      setColorLabelList([...res?.result]);
    } catch (err) {
      setColorLabelList([]);
      console.error(err);
    }
  };

  const StyledPopper = (propsD) => (
    <Popper
      {...propsD}
      modifiers={[
        { name: 'flip', enabled: false },
        { name: 'preventOverflow', enabled: true, options: { altBoundary: true } },
      ]}
      placement="bottom-start"
    />
  );

  const capitalizeWords = (str: string) => {
    if (!str) return '';
    if (str === 'aiEnriched') return 'AI Enriched';
    return str?.replace(/\b\w/g, (char) => char?.toUpperCase());
  };

  const handleMetaSchema = (projects: any[]) => {
    const metadataGrouped: Record<string, any[]> = {};
    const providerGrouped: Record<string, any[]> = {};
    const aiEnrichedGrouped: Record<string, any[]> = {};
    const formatGrouped: Record<string, any[]> = {}; // <--- NEW

    const metadataEntries = Object.entries(
      schemaData?.metadataSchema as Record<
      string,
      {
        [key: string]: boolean | any;
        listOfProvider?: string[];
        extendedMetadataFileFormat?: string;
        listOfAiEnrichedProvider?: string[];
      }
      > || {}
    );

    metadataEntries.forEach(([repoGuid, metaObj]) => {
      // const metadataTypes = Object.keys(metaObj || {}).filter(
      //   (key) => key !== 'listOfProvider'
      //   && key !== 'extendedMetadataFileFormat'
      //   && metaObj?.[key] === true
      // );
      const metadataTypes = ['user', 'native', 'inherited', 'application', 'extended', 'aiEnriched'];
      const providerList = metaObj?.listOfProvider || [];
      const aiEnrichedProviderList = metaObj?.listOfAiEnrichedProvider || [];
      const formats = ['raw', 'normalized'];
      const matchingProjects = projects?.filter((job) => job?.repoGuid === repoGuid) || [];

      matchingProjects.forEach((proj) => {
        const projectName = proj?.projectName;
        if (!metadataGrouped[projectName]) metadataGrouped[projectName] = [];
        if (!providerGrouped[projectName]) providerGrouped[projectName] = [];
        if (!aiEnrichedGrouped[projectName]) aiEnrichedGrouped[projectName] = [];
        if (!formatGrouped[projectName]) formatGrouped[projectName] = []; // NEW

        metadataTypes.forEach((metadataType) => {
          metadataGrouped[projectName].push({
            label: metadataType,
            value: `${repoGuid}.${metadataType}`,
            group: projectName,
          });
        });

        providerList.forEach((provider) => {
          providerGrouped[projectName].push({
            label: provider,
            value: `${repoGuid}.${provider}`,
            group: projectName,
          });
        });

        aiEnrichedProviderList.forEach((provider) => {
          aiEnrichedGrouped[projectName].push({
            label: provider,
            value: `${repoGuid}.${provider}`,
            group: projectName,
          });
        });

        formats.forEach((fmt) => {
          formatGrouped[projectName].push({
            label: fmt,
            value: `${repoGuid}.${fmt}`,
            group: projectName,
          });
        });
      });
    });

    const metadataList = Object.keys(metadataGrouped)?.map((projectName) => ({
      label: projectName,
      options: metadataGrouped[projectName],
      group: projectName,
    }));

    setGroupingList(metadataList);
    const providerList = Object.keys(providerGrouped)?.map((projectName) => ({
      label: projectName,
      options: providerGrouped[projectName],
      group: projectName,
    }));
    setProviderGroupList(providerList);

    const aiEnrichedproviderList = Object.keys(aiEnrichedGrouped)?.map((projectName) => ({
      label: projectName,
      options: aiEnrichedGrouped[projectName],
      group: projectName,
    }));

    setAiEnrichedProviderGroupList(aiEnrichedproviderList);

    const formatList = Object.keys(formatGrouped).map((projectName) => ({
      label: projectName,
      options: formatGrouped[projectName],
      group: projectName,
    }));
    setFormatGroupList(formatList);

    const allMetadata: any[] = [];
    const allProvider: any[] = [];
    const allFormats: any[] = [];
    const aiEnrichedAllProvider: any[] = [];
    metadataList.forEach((item) => item?.options?.forEach((val) => allMetadata.push(val)));
    providerList.forEach((item) => item?.options?.forEach((val) => allProvider.push(val)));
    aiEnrichedproviderList.forEach((item) => item?.options?.forEach((val) => aiEnrichedAllProvider.push(val)));
    formatList.forEach((item) => item?.options?.forEach((val) => allFormats.push(val)));
    const selectedMetadata1: any[] = [];

    metadataList?.forEach((item) => {
      item?.options?.forEach((metadataOption) => {
        const [repoGuid, key] = metadataOption?.value?.split('.');
        const schema = schemaData?.metadataSchema?.[repoGuid];

        if (!schema) return;

        if (schema[key] === true) {
          selectedMetadata1.push(metadataOption);
        }
      });
    });

    const selectedFormats: any[] = [];
    formatList?.forEach((item) => {
      item?.options?.forEach((formatOption) => {
        const [repoGuid, format] = formatOption?.value?.split('.');
        const schemaFormat = schemaData?.metadataSchema?.[repoGuid]?.extendedMetadataFileFormat;

        if (!schemaFormat) return;
        if (schemaFormat === 'all') {
          selectedFormats.push(formatOption);
          return;
        }
        if (schemaFormat === format) {
          selectedFormats.push(formatOption);
        }
      });
    });

    setSelectedFormatData(selectedFormats);
    setSelectedMetadata(selectedMetadata1);
    setSelectedProviderData(allProvider);
    setEditDataAIEnrichedProviderValue(aiEnrichedAllProvider);
  };

  useEffect(() => {
    if (isEditSchema) {
      (async () => {
        try {
          let projects = await projectApi.getCollectionProject('false');
          projects = projects?.sort((a: any, b: any) => (a?.projectName < b?.projectName ? -1 : 1));
          if (projects?.length > 0) {
            handleMetaSchema(projects);
          }
        } catch (err) {
          console.error(err);
        }
      })();
    }
    getColorLabelList();
    getMetaDataSchemaList();

    if (isEditSchema) {
      setNewColorTags({ label: schemaData?.colorLabels?.label, color: schemaData?.colorLabels?.colorCode });
      setSchemaName(schemaData?.name);
      setTypeName(schemaData?.type);
    }
  }, []);

  useEffect(() => {
    if (Object.keys(getSchemaId || {})?.length > 0) {
      const schema = getSchemaId?.metadataSchema || {};
      const allRepoGuids = Object.keys(schema);
      const allMetadata = [];

      allRepoGuids?.forEach((repoGuidID) => {
        const result = schema[repoGuidID];
        const metadataType = Object.keys(result)?.filter((key) => result[key] === true);

        if (project?.repoGuid === repoGuidID) {
          allMetadata.push(...metadataType);
          if (result?.extendedMetadataFileFormat?.length > 0) {
            setIsChecked(result?.extendedMetadataFileFormat === 'all' ? ['normalized', 'raw'] : [result?.extendedMetadataFileFormat]);
          }
          const matchedProviders = result?.listOfProvider?.filter((provider) => getExtendData?.some((item) => item?.providerName === provider));
          const matchedaiEnrichedProvides = result?.listOfAiEnrichedProvider?.filter((provider) => getExtendData?.some((item) => item?.providerName === provider));
          setProviderValue([...(matchedProviders || [])]);
          setAIEnrichedProviderValue([...(matchedaiEnrichedProvides || [])]);
        }
      });
      const filteredData = metadataTypeList?.filter((item) => allMetadata?.includes(item?.value));

      setSectionValue(filteredData);
    }
  }, [getSchemaId]);

  const buildMetadataSchema = (selectMetadata, selectProviderData, selectFormatData) => {
    const output = {};

    selectMetadata?.forEach((item) => {
      const [repoGuid, field] = item?.value?.split('.');
      if (!output[repoGuid]) output[repoGuid] = {};
      output[repoGuid][field] = true;
    });

    selectProviderData?.forEach((item) => {
      const [repoGuid, provider] = item?.value?.split('.');
      if (!output[repoGuid]) output[repoGuid] = {};
      if (!output[repoGuid]?.listOfProvider) {
        output[repoGuid].listOfProvider = [];
      }
      output[repoGuid].listOfProvider.push(provider);
    });

    selectFormatData?.forEach((item) => {
      const [repoGuid, format] = item?.value?.split('.');

      if (!output[repoGuid]) output[repoGuid] = {};

      const existing = output[repoGuid]?.extendedMetadataFileFormat;

      if (!existing) {
        output[repoGuid].extendedMetadataFileFormat = format;
      } else if (existing !== format) {
        output[repoGuid].extendedMetadataFileFormat = 'all';
      }
    });

    return output;
  };

  const getPayload = () => {
    const existingschemadata = schemaSelection === 'existing_schema' ? existingSchemaList?.find((item) => item?._id === getSchemaId?._id) : [];
    const data = getSectionValue?.map((item) => `${project.repoGuid}.${item?.value}`);
    const payload = {
      ...(schemaSelection === 'new_schema' ? { name: schemaName } : {}),
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      type: typeName,
      metadataSchema: {
        ...(isEditSchema ? buildMetadataSchema(selectedMetadata, selectedProviderData, selectedFormatData) : existingschemadata?.metadataSchema),

        ...(!isEditSchema ? { [project?.repoGuid]: {
          ...getSectionValue?.reduce((acc, item) => {
            acc[item?.value] = true;
            return acc;
          }, {}),
          ...(getSectionValue?.some((item) => item?.value === 'extended') ? { extendedMetadataFileFormat: isChecked?.length === 2 ? 'all' : isChecked?.[0] } : {}),
          ...(!isEditSchema ? getSectionValue?.some((item) => item?.value === 'extended') ? { listOfProvider: getProviderValue } : {} : { listOfProvider: getProviderValue }),
          ...(!isEditSchema ? getSectionValue?.some((item) => item?.value === 'aiEnriched') ? { listOfAiEnrichedProvider: getAIEnrichedProviderValue } : {} : { listOfAiEnrichedProvider: getAIEnrichedProviderValue })
        } } : {})
      }
    };

    return payload;
  };

  const handleSubmit = async () => {
    const existingschemadata = schemaSelection === 'existing_schema' ? existingSchemaList?.find((item) => item?._id === getSchemaId?._id) : [];
    const data = getSectionValue?.map((item) => `${project.repoGuid}.${item?.value}`);

    const payload = {
      ...(schemaSelection === 'new_schema' ? { name: schemaName } : {}),
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      type: typeName,
      metadataSchema: {
        ...existingschemadata?.metadataSchema,
        [project?.repoGuid]: {
          ...getSectionValue?.reduce((acc, item) => {
            acc[item?.value] = true;
            return acc;
          }, {}),
          ...(getSectionValue?.some((item) => item?.value === 'extended') ? { extendedMetadataFileFormat: isChecked?.length === 2 ? 'all' : isChecked[0] } : {}),
          ...(!isEditSchema ? getSectionValue?.some((item) => item?.value === 'extended') ? { listOfProvider: getProviderValue } : {} : { listOfProvider: getProviderValue }),
          ...(!isEditSchema ? getSectionValue?.some((item) => item?.value === 'aiEnriched') ? { listOfAiEnrichedProvider: getAIEnrichedProviderValue } : {} : { listOfAiEnrichedProvider: getAIEnrichedProviderValue })
        }
      }
    };

    const EditSchemaPayload = {
      ...(schemaSelection === 'new_schema' ? { name: schemaName } : {}),
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      type: typeName,
      metadataSchema: buildMetadataSchema(selectedMetadata, selectedProviderData, selectedFormatData)
    };

    try {
      const result = await (schemaSelection === 'new_schema' && !isEditSchema ? projectApi.createSchema(payload) : projectApi.updateSchema(isEditSchema ? schemaData?._id : getSchemaId?._id, !isEditSchema ? payload : EditSchemaPayload));
      const responseMessage = result?.message;
      handleToastOpen({
        status: true,
        message: responseMessage
      });
      if (isEditSchema) {
        handleRefresh();
      }
      handleClose();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
      console.error(err);
    }
  };

  const handleChange = (event, newValue) => {
    setSelectedMetadata(newValue);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{ sx: { maxWidth: '700px', width: '100%' } }}
        disableAutoFocus
        disableEnforceFocus
        disableRestoreFocus
      >
        <DialogTitle sx={{ alignItems: 'center', justifyContent: 'space-between', display: 'flex' }}>
          <Typography sx={{ display: 'flex', fontSize: '24px', fontWeight: '600' }}>{isEditSchema ? 'Edit Action Schema' : 'Create Action Schema'}</Typography>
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
        <DialogContent>
          <Box
            id="alert-dialog-slide-title"
            sx={{
              display: 'flex',
              gap: '20px',
              flexDirection: 'column',
              width: '100%',
            }}
          >
            <Box width="100%">
              <Box sx={{ width: '100%', display: 'flex', mb: '10px' }}>
                <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>{!isEditSchema ? 'Name:' : ''}</Typography>
                {!isEditSchema && (
                <Box sx={{ width: '100%', pl: '118px' }}>
                  <RadioGroup
                    name="recordType"
                    sx={{ display: 'flex', flexDirection: 'row' }}
                    value={schemaSelection}
                    onChange={(e) => {
                      setSchemaSelection(e?.target?.value);
                    }}
                  >
                    <FormControlLabel
                      value="new_schema"
                      control={<Radio />}
                      label="Create New"
                    />
                    <FormControlLabel
                      value="existing_schema"
                      control={<Radio />}
                      label="Select Existing"
                    />
                  </RadioGroup>
                </Box>
                )}
              </Box>
              {schemaSelection === 'new_schema' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: !isEditSchema ? '44px' : '22px',
                  width: '100%',
                }}
              >
                <Box
                  component="label"
                  htmlFor="action-desc"
                  sx={{
                    whiteSpace: 'nowrap',
                    fontWeight: 400,
                    color: 'white',
                    margin: 0,
                    fontSize: '14px',
                    letterSpacing: '0.15px',
                    lineHeight: 1.43,
                    fontFamily: 'Inter, sans-serif',
                    marginRight: isEditSchema ? '95px' : '116px',
                  }}
                >
                  {isEditSchema ? 'Name:' : ''}
                </Box>
                <Box sx={{ width: '100%' }}>
                  <SdInput
                    id="action-desc"
                    variant="outlined"
                    placeholder="Enter a new schema"
                    onChange={(event) => setSchemaName(event?.target?.value)}
                    value={schemaName}
                    size="small"
                    autoFocus={isEditSchema}
                    sx={{ '& .MuiBox-root': { width: '100%' } }}
                    error={isSaveClicked && !schemaName?.length}
                    helperText={isSaveClicked && (!schemaName?.length && 'Schema name is required')}
                  />
                </Box>
              </Box>
              )}

              {schemaSelection === 'existing_schema' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label=""
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '160px' }}>
                      <AutocompleteField
                        id="schemaId"
                        size="small"
                        name="schemaId"
                        data-testid="create-schema"
                        placeholder="Select existing schema"
                        options={existingSchemaList?.length > 0 ? [...existingSchemaList] : []}
                        getOptionLabel={(option: any) => option?.name || ''}
                        isOptionEqualToValue={(option: any, val: any) => option?.name === val?.name}
                        value={getSchemaId}
                        onChange={(event: any, newValue: any[]) => {
                          setSchemaId(newValue === null ? {} : newValue);
                        }}
                        error={isSaveClicked && !Object.keys(getSchemaId || {})?.length}
                        helperText={isSaveClicked && !Object.keys(getSchemaId || {})?.length && 'Please select Schema'}
                        MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                        renderOption={(propsData, option: any, { selected }) => (
                          <li {...propsData} style={{ display: 'flex' }}>
                            {option?.name}
                          </li>
                        )}
                      />
                    </Box>
                  )}
                />
              </Box>
              )}

            </Box>

            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Type:"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '124px' }}>
                    <SdSelect
                      id="type"
                      name="type"
                      placeholder="Select type"
                      value={typeName}
                      onChange={(e: any) => {
                        setTypeName(e?.target?.value);
                      }}
                      IconComponent={(iconProps) => (
                        <ArrowDropDown {...iconProps} />
                      )}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                      error={isSaveClicked && !typeName?.length}
                      helperText={isSaveClicked && (!typeName?.length && 'Please select type')}
                    >
                      {
                        typeList?.map((item) => (
                          <MenuItem key={item} value={item}>{item}</MenuItem>
                        ))
                      }
                    </SdSelect>
                  </Box>
                )}
              />
            </Box>

            {/* {typeName === 'AI Flow' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label="Prompt Name"
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '68px' }}>
                      <SdInput
                        variant="outlined"
                        name="prompt"
                        fullWidth
                        sx={{
                          width: '100%',
                          '.MuiSelect-select': {
                            display: 'block',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }
                        }}
                        placeholder="Enter prompt name"
                        value={aiFlowPrompt}
                        onChange={(event) => {
                          setAIFlowPrompt(event?.target?.value);
                        }}
                        error={isSaveClicked && !aiFlowPrompt?.length}
                        helperText={isSaveClicked && (!aiFlowPrompt?.length && 'Prompt name is required')}
                      />
                    </Box>
            )}
                />
              </Box>
            )} */}

            {!isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="metadata"
                label="Metadata:"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '93px' }}>
                    <AutocompleteField
                      id="metadata"
                      multiple
                      size="small"
                      name="metadata"
                      disableCloseOnSelect
                      placeholder={!getSectionValue?.length ? 'Select one or more metadata category' : ''}
                      renderTags={() => null}
                      options={metadataTypeList}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                      value={getSectionValue}
                      onChange={(event: any, newValue: any) => {
                        const isSelectAll = newValue.some((item) => item.value === 'all');
                        if (isSelectAll && getSectionValue?.length !== (metadataTypeList?.length - 1)) {
                          setSectionValue(metadataTypeList.filter((i) => i.value !== 'all'));
                        } else if (isSelectAll && getSectionValue?.length === (metadataTypeList?.length - 1)) {
                          setSectionValue([]);
                        } else {
                          setSectionValue(newValue);
                        }
                      }}
                      error={isSaveClicked && !getSectionValue?.length}
                      helperText={isSaveClicked && (!getSectionValue?.length && 'Please select metadata')}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox
                            checked={getSectionValue?.length === (metadataTypeList?.length - 1) ? true : selected}
                            sx={{ padding: '4px 9px' }}
                          />
                          {option?.label}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!getSectionValue?.length ? 'Select one or more section' : ''}
                          error={isSaveClicked && !getSectionValue?.length}
                          InputProps={{
                            ...params.InputProps,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                            startAdornment: (
                              <Typography
                                sx={{
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'auto',
                                  width: '400px',
                                  maxWidth: 'fit-content',
                                  '&::-webkit-scrollbar': { height: 0 },
                                }}
                              >
                                {getSectionValue?.map((item) => item.label).join(', ')}
                              </Typography>
                            ),
                          }}
                        />
                      )}
                    />
                  </Box>

                  )}
              />
            </Box>
            )}

            {isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="test-data"
                label="Metadata:"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '93px' }}>
                    <AutocompleteField
                      multiple
                      disablePortal={false}
                      size="small"
                      name="metadata"
                      key="metadata-autocomplete"
                      data-testid="metadata"
                      disableCloseOnSelect
                      open={isDropdownOpen}
                      onOpen={() => setIsDropdownOpen(true)}
                      onClose={() => setIsDropdownOpen(false)}
                      placeholder={!selectedMetadata?.length ? 'Select one or more metadata category' : ''}
                      renderTags={() => null}
                      groupBy={(option: any) => option?.group}
                      options={getGroupingList?.flatMap((item) => item?.options)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                      value={selectedMetadata}
                      onChange={handleChange}
                      PopperComponent={StyledPopper}
                      error={isSaveClicked && isEditSchema && !selectedMetadata?.length}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                      // helperText={isSaveClicked && isEditSchema && !selectedMetadata?.length && 'Please select metadata'}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox checked={selected} sx={{ padding: '4px 9px' }} />
                          {capitalizeWords(option?.label)}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!selectedMetadata?.length ? 'Select one or more metadata category' : ''}
                          error={isSaveClicked && !selectedMetadata?.length}
                          // helperText={isSaveClicked && !selectedMetadata?.length && 'Please select section'}
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis', width: '100%', readOnly: true },
                            startAdornment: (
                              <Typography
                                onClick={(e) => {
                                  setIsDropdownOpen(!isDropdownOpen);
                                  e.stopPropagation();
                                  const input = params.inputProps?.ref?.current || params.InputProps?.inputRef?.current;
                                  if (input) {
                                    input.focus();
                                    input.click();
                                  }
                                }}
                                sx={{
                                  width: selectedMetadata?.length > 0 ? '336px' : 0,
                                  // width: 336px;
                                  display: 'flex',
                                  overflow: 'scroll',
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'scroll',
                                  backgroundColor: 'none',
                                  padding: selectedMetadata?.length > 0 ? 'inherit' : 'initial',
                                  '&::-webkit-scrollbar': { height: 0 },
                                  '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: 'none'

                                  },
                                  '&::-webkit-scrollbar-track': {
                                    background: 'none',
                                  },
                                }}
                              >
                                {valueA}
                                &nbsp;&nbsp;
                                {`${valueB > 0 ? '+' : ''}`}
                                &nbsp;&nbsp;
                                {
                                valueB > 0 && (
                                  <StyledBadge>{valueB}</StyledBadge>
                                )
                                  }

                              </Typography>
                            ),
                            ...(getGroupingList?.length === 0
                              ? {
                                endAdornment: (
                                  <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                ),
                              }
                              : {}),
                          }}
                        />
                      )}
                    />
                    {isSaveClicked && isEditSchema && !selectedMetadata?.length && (<Typography sx={{ display: 'flex', justifyContent: 'end', fontWeight: 200, fontSize: '13px', color: '#F44336' }}>Please select metadata</Typography>)}
                  </Box>
                )}
              />
            </Box>
            )}

            {isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="test-Provider"
                label="Extended Metadata Providers:"
                labelPlacement="start"
                sx={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  '& .MuiFormControlLabel-label': {
                    whiteSpace: 'normal'
                  }
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '8px' }}>
                    <AutocompleteField
                      multiple
                      disablePortal={false}
                      size="small"
                      name="Provider"
                      key="metadata-Provider"
                      data-testid="Provider"
                      disableCloseOnSelect
                      open={isProviderDropDownOpen}
                      onOpen={() => setISProviderDropDownOpen(true)}
                      onClose={() => setISProviderDropDownOpen(false)}
                      placeholder={!selectedProviderData?.length ? 'Select one or more provider category' : ''}
                      renderTags={() => null}
                      groupBy={(option: any) => option?.group}
                      options={providerGroupList?.flatMap((item) => item?.options)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                      value={selectedProviderData}
                      onChange={(event, newValue) => {
                        setSelectedProviderData(newValue);
                      }}
                      PopperComponent={StyledPopper}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox checked={selected} sx={{ padding: '4px 9px' }} />
                          {capitalizeWords(option?.label)}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!selectedProviderData?.length ? 'Select one or more provider category' : ''}
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis', width: '100%', readOnly: true },
                            startAdornment: (
                              <Typography
                                onClick={(e) => {
                                  setISProviderDropDownOpen(!isProviderDropDownOpen);
                                  e.stopPropagation();
                                  const input = params.inputProps?.ref?.current || params.InputProps?.inputRef?.current;
                                  if (input) {
                                    input.focus();
                                    input.click();
                                  }
                                }}
                                sx={{
                                  width: selectedProviderData?.length > 0 ? '336px' : 0,
                                  // width: 336px;
                                  display: 'flex',
                                  overflow: 'scroll',
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'scroll',
                                  backgroundColor: 'none',
                                  padding: selectedProviderData?.length > 0 ? 'inherit' : 'initial',
                                  '&::-webkit-scrollbar': { height: 0 },
                                  '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: 'none'

                                  },
                                  '&::-webkit-scrollbar-track': {
                                    background: 'none',
                                  },
                                }}
                              >
                                {providerValueA}
                                &nbsp;&nbsp;
                                {`${providerValueB > 0 ? '+' : ''}`}
                                &nbsp;&nbsp;
                                {
                                providerValueB > 0 && (
                                  <StyledBadge>{providerValueB}</StyledBadge>
                                )
                                  }

                              </Typography>
                            ),
                            ...(providerGroupList?.length === 0
                              ? {
                                endAdornment: (
                                  <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                ),
                              }
                              : {}),
                          }}
                        />
                      )}
                    />
                    {/* {isSaveClicked && isEditSchema && !selectedProviderData?.length && (<Typography sx={{ display: 'flex', justifyContent: 'end', fontWeight: 200, fontSize: '13px', color: '#F44336' }}>Please select Provider</Typography>)} */}
                  </Box>
                )}
              />
            </Box>
            )}

            {isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="test-Provider"
                label="AI Enriched Metadata Providers:"
                labelPlacement="start"
                sx={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  '& .MuiFormControlLabel-label': {
                    whiteSpace: 'normal'
                  }
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '0px' }}>
                    <AutocompleteField
                      multiple
                      disablePortal={false}
                      size="small"
                      name="Provider"
                      key="metadata-Provider"
                      data-testid="Provider"
                      disableCloseOnSelect
                      open={isAIEnrichedProviderDropDownOpen}
                      onOpen={() => setISAIEnrichedProviderDropDownOpen(true)}
                      onClose={() => setISAIEnrichedProviderDropDownOpen(false)}
                      placeholder={!getEditDataAIEnrichedProviderValue?.length ? 'Select one or more provider category' : ''}
                      renderTags={() => null}
                      groupBy={(option: any) => option?.group}
                      options={aiEnrichedProviderGroupList?.flatMap((item) => item?.options)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                      value={getEditDataAIEnrichedProviderValue}
                      onChange={(event, newValue) => {
                        setEditDataAIEnrichedProviderValue(newValue);
                      }}
                      PopperComponent={StyledPopper}
                      // error={isSaveClicked && isEditSchema && !getEditDataAIEnrichedProviderValue?.length}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                      // helperText={isSaveClicked && isEditSchema && !getEditDataAIEnrichedProviderValue?.length && 'Please select metadata'}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox checked={selected} sx={{ padding: '4px 9px' }} />
                          {capitalizeWords(option?.label)}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!getEditDataAIEnrichedProviderValue?.length ? 'Select one or more provider category' : ''}
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis', width: '100%', readOnly: true },
                            startAdornment: (
                              <Typography
                                onClick={(e) => {
                                  setISAIEnrichedProviderDropDownOpen(!isAIEnrichedProviderDropDownOpen);
                                  e.stopPropagation();
                                  const input = params.inputProps?.ref?.current || params.InputProps?.inputRef?.current;
                                  if (input) {
                                    input.focus();
                                    input.click();
                                  }
                                }}
                                sx={{
                                  width: getEditDataAIEnrichedProviderValue?.length > 0 ? '336px' : 0,
                                  // width: 336px;
                                  display: 'flex',
                                  overflow: 'scroll',
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'scroll',
                                  backgroundColor: 'none',
                                  padding: getEditDataAIEnrichedProviderValue?.length > 0 ? 'inherit' : 'initial',
                                  '&::-webkit-scrollbar': { height: 0 },
                                  '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: 'none'

                                  },
                                  '&::-webkit-scrollbar-track': {
                                    background: 'none',
                                  },
                                }}
                              >
                                {aiENrichedValueA}
                                &nbsp;&nbsp;
                                {`${aiENrichedValueB > 0 ? '+' : ''}`}
                                &nbsp;&nbsp;
                                {
                                aiENrichedValueB > 0 && (
                                  <StyledBadge>{aiENrichedValueB}</StyledBadge>
                                )
                                  }
                                {' '}

                              </Typography>
                            ),
                            ...(aiEnrichedProviderGroupList?.length === 0
                              ? {
                                endAdornment: (
                                  <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                ),
                              }
                              : {}),
                          }}
                        />
                      )}
                    />
                    {/* {isSaveClicked && isEditSchema && !getEditDataAIEnrichedProviderValue?.length && (<Typography sx={{ display: 'flex', justifyContent: 'end', fontWeight: 200, fontSize: '13px', color: '#F44336' }}>Please select Provider</Typography>)} */}
                  </Box>
                )}
              />
            </Box>
            )}

            {isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="test-FileFormat"
                label="Extended Metadata Format:"
                labelPlacement="start"
                sx={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  '& .MuiFormControlLabel-label': {
                    whiteSpace: 'normal'
                  }
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '18px' }}>
                    <AutocompleteField
                      multiple
                      disablePortal={false}
                      size="small"
                      name="fileFormat"
                      key="metadata-fileFormat"
                      data-testid="fileFormat"
                      disableCloseOnSelect
                      open={isFileFormatDropDownOpen}
                      onOpen={() => setIsFileFormatDropDownOpen(true)}
                      onClose={() => setIsFileFormatDropDownOpen(false)}
                      placeholder={!selectedFormatData?.length ? 'Select one or more extended metadata format' : ''}
                      renderTags={() => null}
                      groupBy={(option: any) => option?.group}
                      options={formatGroupList?.flatMap((item) => item?.options)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                      value={selectedFormatData}
                      onChange={(event, newValue) => {
                        setSelectedFormatData(newValue);
                      }}
                      PopperComponent={StyledPopper}
                      error={isSaveClicked && isEditSchema && !selectedFormatData?.length}
                      MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox checked={selected} sx={{ padding: '4px 9px' }} />
                          {capitalizeWords(option?.label)}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!selectedFormatData?.length ? 'Select one or more extended metadata format' : ''}
                          error={isSaveClicked && !selectedFormatData?.length}
                          InputProps={{
                            ...params.InputProps,
                            readOnly: true,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis', width: '100%', readOnly: true },
                            startAdornment: (
                              <Typography
                                onClick={(e) => {
                                  setIsFileFormatDropDownOpen(!isFileFormatDropDownOpen);
                                  e.stopPropagation();
                                  const input = params.inputProps?.ref?.current || params.InputProps?.inputRef?.current;
                                  if (input) {
                                    input.focus();
                                    input.click();
                                  }
                                }}
                                sx={{
                                  width: selectedFormatData?.length > 0 ? '336px' : 0,
                                  // width: 336px;
                                  display: 'flex',
                                  overflow: 'scroll',
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'scroll',
                                  backgroundColor: 'none',
                                  padding: selectedFormatData?.length > 0 ? 'inherit' : 'initial',
                                  '&::-webkit-scrollbar': { height: 0 },
                                  '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: 'none'

                                  },
                                  '&::-webkit-scrollbar-track': {
                                    background: 'none',
                                  },
                                }}
                              >
                                {formatValueA}
                                &nbsp;&nbsp;
                                {`${formatValueB > 0 ? '+' : ''}`}
                                &nbsp;&nbsp;
                                {
                                formatValueB > 0 && (
                                  <StyledBadge>{formatValueB}</StyledBadge>
                                )
                                  }

                              </Typography>
                            ),
                            ...(formatGroupList?.length === 0
                              ? {
                                endAdornment: (
                                  <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                ),
                              }
                              : {}),
                          }}
                        />
                      )}
                    />
                    {isSaveClicked && isEditSchema && !selectedFormatData?.length && (<Typography sx={{ display: 'flex', justifyContent: 'end', fontWeight: 200, fontSize: '13px', color: '#F44336' }}>Please select at least one extended metadata format</Typography>)}
                  </Box>
                )}
              />
            </Box>
            )}

            {(!isEditSchema && getSectionValue?.some((item) => item?.value === 'extended')) && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="provider"
                label="Extended Metadata Providers:"
                labelPlacement="start"
                sx={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  '& .MuiFormControlLabel-label': {
                    whiteSpace: 'normal'
                  }
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '8px' }}>
                    <AutocompleteField
                      id="provider"
                      multiple
                      size="small"
                      name="provider"
                      disableCloseOnSelect
                      placeholder={!getProviderValue?.length ? 'Select one or more provider category' : ''}
                      renderTags={() => null}
                      options={getExtendData?.map((item) => item?.providerName)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option === val}
                      value={getProviderValue}
                      onChange={(event, newValue: any) => {
                        setProviderValue(newValue);
                      }}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox
                            checked={selected}
                            sx={{ padding: '4px 9px' }}
                          />
                          {option}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!getProviderValue?.length ? 'Select one or more provider category' : ''}
                          InputProps={{
                            ...params.InputProps,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                            startAdornment: (
                              <Typography
                                sx={{
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'auto',
                                  '&::-webkit-scrollbar': { height: 0 },
                                }}
                              >
                                {getProviderValue?.map((item) => item).join(', ')}
                              </Typography>
                            ),
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
              />
            </Box>
            )}

            {(!isEditSchema && getSectionValue?.some((item) => item?.value === 'aiEnriched')) && (
            <Box sx={{ width: '100%', display: 'flex', gap: '7px' }}>
              <FormControlLabel
                id="provider"
                label="AI Enriched Metadata Providers:"
                labelPlacement="start"
                sx={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  '& .MuiFormControlLabel-label': {
                    whiteSpace: 'normal'
                  }
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '0px' }}>
                    <AutocompleteField
                      id="provider"
                      multiple
                      size="small"
                      name="provider"
                      disableCloseOnSelect
                      placeholder={!getAIEnrichedProviderValue?.length ? 'Select one or more provider category' : ''}
                      renderTags={() => null}
                      options={getExtendData?.map((item) => item?.providerName)}
                      getOptionLabel={(option: any) => option?.label || ''}
                      isOptionEqualToValue={(option: any, val: any) => option === val}
                      value={getAIEnrichedProviderValue}
                      onChange={(event, newValue: any) => {
                        setAIEnrichedProviderValue(newValue);
                      }}
                      renderOption={(prop, option: any, { selected }) => (
                        <MenuItem {...prop}>
                          <Checkbox
                            checked={selected}
                            sx={{ padding: '4px 9px' }}
                          />
                          {option}
                        </MenuItem>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          placeholder={!getAIEnrichedProviderValue?.length ? 'Select one or more provider category' : ''}
                          InputProps={{
                            ...params.InputProps,
                            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                            startAdornment: (
                              <Typography
                                sx={{
                                  fontSize: 14,
                                  fontWeight: 300,
                                  whiteSpace: 'nowrap',
                                  overflowX: 'auto',
                                  '&::-webkit-scrollbar': { height: 0 },
                                }}
                              >
                                {getAIEnrichedProviderValue?.map((item) => item).join(', ')}
                              </Typography>
                            ),
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
              />
            </Box>
            )}

            {!isEditSchema && (
            <Box sx={{ width: '100%', display: 'flex', alignItems: 'baseline' }}>
              <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'flex-start', whiteSpace: 'normal' }}>Extended Metadata Format:</Typography>
              <Box sx={{ width: '100%', pl: '20px' }}>
                <FormControlLabel
                  label="Raw"
                  control={(
                    <Checkbox
                      data-testid="raw"
                      name="raw"
                      disabled={!getSectionValue?.some((item) => item?.value === 'extended')}
                      checked={isChecked?.includes('raw')}
                      onChange={(e) => { setIsChecked((prev) => { if (e?.target?.checked) { return [...prev, 'raw']; } return prev?.filter((v) => v !== 'raw'); }); }}
                    />
                  )}
                />
                <FormControlLabel
                  label="Normalized"
                  control={(
                    <Checkbox
                      data-testid="Normalized"
                      name="normalized"
                      disabled={!getSectionValue?.some((item) => item?.value === 'extended')}
                      checked={isChecked?.includes('normalized')}
                      onChange={(e) => { setIsChecked((prev) => { if (e?.target?.checked) { return [...prev, 'normalized']; } return prev?.filter((v) => v !== 'normalized'); }); }}

                    />
                  )}
                />
                {(isSaveClicked && !isChecked?.length && getSectionValue?.some((item) => item?.value === 'extended')) && (
                <Typography color="error" sx={{ fontSize: '13px' }}>
                  Please select at least one extended metadata format
                </Typography>
                )}
              </Box>
            </Box>
            )}

            <Box sx={{ width: '100%' }}>
              <Box sx={{ width: '100%', display: 'flex', mb: '10px' }}>
                <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>Group:</Typography>
                <Box sx={{ width: '100%', pl: '118px' }}>
                  <RadioGroup
                    name="recordType"
                    sx={{ display: 'flex', flexDirection: 'row' }}
                    value={groupselection}
                    onChange={(e) => {
                      setGroupSelection(e?.target?.value);
                    }}
                  >
                    <FormControlLabel
                      value="new"
                      control={<Radio />}
                      label="Create New"
                    />
                    <FormControlLabel
                      value="existing"
                      control={<Radio />}
                      label="Select Existing"
                    />
                  </RadioGroup>
                </Box>
              </Box>

              {groupselection === 'new' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  width: '100%',
                  pl: '36px'
                }}
              >
                <Box
                  component="label"
                  htmlFor="action-desc"
                  sx={{
                    whiteSpace: 'nowrap',
                    fontWeight: 400,
                    color: 'white',
                    margin: 0,
                    fontSize: '14px',
                    letterSpacing: '0.15px',
                    lineHeight: 1.43,
                    fontFamily: 'Inter, sans-serif',
                    marginRight: '116px',
                  }}
                />

                <Tooltip title="Change color">
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Change color"
                    onClick={() => {
                      if (selectedColorLabelId?.length === 0) {
                        setColorPicker(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                      }
                    }}
                    style={{
                      width: '25px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: newColorTags?.color,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  />
                </Tooltip>
                <Box sx={{ width: '100%' }}>
                  <SdInput
                    id="action-desc"
                    variant="outlined"
                    placeholder="Enter a color label"
                    onChange={(event) => setNewColorTags((prev) => ({ ...prev, label: event.target.value }))}
                    value={newColorTags?.label}
                    size="small"
                    autoFocus={false}
                    sx={{ '& .MuiBox-root': { width: '100%' } }}
                    error={isSaveClicked && !newColorTags?.label?.length}
                    helperText={isSaveClicked && (!newColorTags?.label?.length && 'group label is required')}
                  />
                </Box>
              </Box>
              )}
              {groupselection === 'existing' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label=""
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '160px' }}>
                      <AutocompleteField
                        multiple
                        size="small"
                        name="color"
                        data-testid="create color"
                        placeholder="Select the Group"
                        options={colorLabelList?.length > 0 ? [...colorLabelList] : []}
                        getOptionLabel={(option: any) => option?.label || ''}
                        isOptionEqualToValue={(option: any, val: any) => option?.label === val?.label}
                        value={selectedColorLabelId}
                        onChange={(event: any, newValue: any[]) => {
                          if (selectedColorLabelId?.length === 1) {
                            const data = newValue?.[newValue.length - 1] || null;
                            if (data === null || data === undefined) {
                              setSelectedColorLabelId([]);
                            } else {
                              setSelectedColorLabelId([data]);
                            }
                          } else {
                            setSelectedColorLabelId(newValue);
                          }
                        }}
                        MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                        renderOption={(propsData, option: any, { selected }) => (
                          <li {...propsData} style={{ display: 'flex' }}>
                            <Box sx={{ pr: '10px', display: 'flex', alignItems: 'center' }}>
                              <div
                                role="button"
                                tabIndex={0}
                                aria-label="Change color"
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  borderRadius: '50%',
                                  backgroundColor: option?.colorCode,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  paddingTop: '5px',
                                }}
                              />
                            </Box>
                            {option?.label}
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            placeholder={selectedColorLabelId?.length === 0 ? 'Select the Group' : ''}
                            error={isSaveClicked && selectedColorLabelId?.length === 0}
                            helperText={(isSaveClicked && selectedColorLabelId?.length === 0) && 'Please select Group'}
                            InputProps={{
                              ...params.InputProps,
                              readOnly: true,
                              style: {
                                whiteSpace: 'nowrap',
                                overflowX: 'auto',
                                textOverflow: 'ellipsis',
                              },
                              startAdornment: (
                                <Typography
                                  sx={{
                                    fontSize: 14,
                                    fontWeight: 300,
                                    whiteSpace: 'nowrap',
                                    overflowX: 'auto',
                                    '&::-webkit-scrollbar': { height: 0 },
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {Array.isArray(selectedColorLabelId)
                          && selectedColorLabelId.length > 0
                          && selectedColorLabelId.length < 18
                          && selectedColorLabelId.map((item, index) => (
                            <Tooltip key={item?.label} title={item?.label || ''}>
                              <Box sx={{ display: 'flex', gap: '5px' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <div
                                    role="button"
                                    tabIndex={0}
                                    aria-label="Change color"
                                    style={{
                                      width: '16px',
                                      height: '16px',
                                      borderRadius: '50%',
                                      backgroundColor: item?.colorCode,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  />
                                </Box>
                                {item?.label}
                              </Box>
                            </Tooltip>
                          ))}
                                  </Box>
                                </Typography>
                              ),
                              ...(colorLabelList === null
                                ? {
                                  endAdornment: (
                                    <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                  ),
                                }
                                : {}),
                            }}
                          />
                        )}
                      />

                    </Box>
                  )}
                />
              </Box>
              )}
            </Box>
          </Box>

          <ConfirmationDialog
            aria-labelledby="alert-dialog-slide-title"
            aria-describedby="alert-dialog-slide-description"
            TransitionComponent={TransitionZoomCenter}
            message=""
            title="Edit a color label"
            open={colorPicker}
            onCancel={() => { setColorPicker(false); setDefaultColorPicker('#A9B4BE'); }}
            onConfirm={() => { setNewColorTags(({ label: defaultColorLabel, color: defaultColorPicker })); setColorPicker(false); }}
            confirmText="Ok"
            cancelText="Cancel"
            cancelVariant="text"
            extensionField={(
              <Box onClick={() => {}}>
                <FormControlLabel
                  label="Name: "
                  labelPlacement="start"
                  sx={{
                    ml: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    cursor: 'default',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    flexDirection: 'row-reverse',
                  }}
                  control={(
                    <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                      <SdInput
                        name="name"
                        value={defaultColorLabel}
                        placeholder="Enter field name"
                        variant="outlined"
                        onChange={(e) => handleLabelChange(e.target.value)}
                        size="small"
                      />
                      <Box marginTop="30px">
                        {colorArray.map((row, rowIndex) => (
                          <div
                            key={row[0]}
                            style={{ display: 'flex' }}
                          >
                            {row.map((cc) => (
                              <Box
                                key={cc}
                                sx={{
                                  width: '30px',
                                  height: '30px',
                                  backgroundColor: cc,
                                  margin: '5px',
                                  padding: '5px',
                                  cursor: 'pointer',
                                  borderRadius: '5px',
                                  border: `2px solid ${defaultColorPicker === cc ? 'white' : 'transparent'}`,
                                  transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(1)',
                                  transition: 'all 0.2s ease-in-out',
                                  '&:hover': {
                                    transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(0.9)',
                                  },
                                }}
                                onClick={() => handleColorChange(cc)}
                              />
                            ))}
                          </div>
                        ))}
                      </Box>
                    </FormControl>
                )}
                />
              </Box>
                )}
          />
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={() => handleClose()}>Cancel</Button>
          <SdButtonGroup
            variant="contained"
            type="submit"
            onClick={() => {
              setSaveClicked(true);
              if ((schemaSelection === 'new_schema' ? schemaName?.length > 0 : Object.keys(getSchemaId)?.length > 0) && (isEditSchema ? selectedMetadata?.length > 0 && (providerGroupList?.every((item) => item?.options?.length > 0) ? selectedProviderData?.length > 0 : true) && selectedFormatData?.length > 0 : getSectionValue?.length > 0 && (!getSectionValue?.some((item) => item?.value === 'extended') || isChecked?.length > 0)) && typeName?.length > 0 && (groupselection === 'new' ? newColorTags?.label?.length > 0 : selectedColorLabelId?.length > 0)) {
                handleSubmit();
              }
            }}
            label="Submit"
            handleJsonClick={() => setShowJsonPayload(true)}

          />
        </DialogActions>
      </Dialog>
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ url: schemaSelection === 'new_schema' && !isEditSchema ? '/metadataSchema/create' : `/metadataSchema/${isEditSchema ? schemaData?._id : getSchemaId?._id}`, jsonData: getPayload() }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
