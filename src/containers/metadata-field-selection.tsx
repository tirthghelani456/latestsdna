/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, FormControlLabel, IconButton, Menu, Tooltip } from '@material-ui/core';
import { Close } from '@material-ui/icons';
import { Button, DialogTitle, Divider, FormControl, MenuItem, Select, Typography } from '@mui/material';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { FieldSelectionIcon } from 'src/icons/fieldSelection';
import { SdInput } from 'src/shared/components/sd-input';
import { Search as SearchIcon } from 'src/icons/search';
import { projectApi } from 'src/api/project';
import { LoadingButton } from '@mui/lab';
import SaveIcon from '@mui/icons-material/Save';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { usePopover } from 'src/hooks/use-popover';
import { ChevronDown } from 'src/icons/chevron-down';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import EditIcon from '@mui/icons-material/Edit';
import { darkDisabled, darkPrimary } from 'src/colors';
import { CheckMark } from 'src/icons/check-mark';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';

export const MetadataFieldSelection = ({
  selectedView = 'Default View',
  setSelectedView = (result?: any) => { },
  appliedFields = [],
  setAppliedFields = (result?: any) => { },
  setNativeFields = (result?: any) => { },
  repoGuid = '',
  handleToastOpen = (result?: any) => { },
  savedViews,
  setSavedViews = (result?: any) => { },
  isFrameIoOptionsEnable,
  allMetaFields = [],
  isMetaFieldsLoading = false,
  setTempLoad,
  isDialogOpen = false,
  handleClose,
  applyFieldsToPath,
  saveColumnView
}) => {
  // const [isPending, startTransition] = useTransition();
  const [searchedText, setSearchedText] = useState('');
  const [selectedFields, setSelectedFields] = useState(appliedFields || []);
  const [saveColumnViewDialog, setSaveColumnViewDialog] = useState(false);
  const [viewDetail, setViewDetail] = useState({
    name: '',
    description: '',
  });
  const [isSavedClicked, setSaveClicked] = useState(false);
  const [searchedData, setSearchedData] = useState([]);
  const [currentHighlighted, setCurrentHighlighted] = useState<any>({});
  const [udFields, setUdFields] = useState([]);
  const [appFields, setAppFields] = useState([]);
  const [activeMetadata, setActiveMetadata] = useState('all');
  const [isEditIcon, setEditIcon] = useState(false);
  const [isEditing, setEditing] = useState(false);
  const [title, setTitle] = useState({ name: '', desc: '' });

  const defaultMetadata = ['Checkbox', 'Type', 'File/Folder Name', 'Info', 'Size', 'Metadata', ...((isFrameIoOptionsEnable === 'true') ? ['frameio-proxy-asset-id'] : [])];
  const nativeMetadata = {
    modTime: 'Modification Time',
    checksum: 'Checksum',
    targetPath: 'Target Path',
  };

  const metadataTypeList = [
    { label: 'All', value: 'all' },
    { label: 'Default', value: 'default' },
    { label: 'Native', value: 'native' },
    { label: 'User defined', value: 'user' },
    { label: 'Application', value: 'application' },
  ];

  // Get Metadata Fields
  useEffect(() => {
    if (!isMetaFieldsLoading && isDialogOpen) {
      setTempLoad(true);
      setUdFields(allMetaFields.reduce((acc, curr) => {
        if (curr.templateType === 'user') {
          (acc[curr.templateName] = acc[curr.templateName] || []).push(curr);
        }
        return acc;
      }, {}));

      setAppFields(allMetaFields.reduce((acc, curr) => {
        if (curr.templateType === 'application') {
          if (curr.name !== 'frameio-proxy-asset-id') {
            acc.push(curr.name);
          }
        }
        return acc;
      }, []));

      // setFields(res);
      setTempLoad(false);
      setSelectedFields(appliedFields);
    }
  }, [isDialogOpen, isMetaFieldsLoading, allMetaFields]);

  // const getRequiredDataFormat = (input, type) => {
  //   const allMetadata = [];
  //   const catalogs = input.reduce((acc, curr, ind, arr) => {
  //     const newMetadata = curr.metadata.map((item) => {
  //       if (['checkBox', 'keyword'].includes(item.dataType)) {
  //         return ({ id: ind, name: item?.name, template: item?.templateName, value: item?.value?.join(', '), fullPath: item?.fullPath, templateType: item?.templateType });
  //       }
  //       return ({ id: ind, name: item.name, template: item.templateName, value: item.value, fullPath: item?.fullPath, templateType: item?.templateType });
  //     });
  //     allMetadata.push(...newMetadata);
  //     acc.push({ ...curr, metadata: newMetadata });
  //     return acc;
  //   }, []);

  //   return type === 'catalogs' ? catalogs : allMetadata;
  // };

  const handleSaveColumnView = async () => {
    saveColumnView(false, selectedFields, viewDetail);
    setSaveColumnViewDialog(false);
    setViewDetail({ name: '', description: '' });
    setSaveClicked(false);
  };

  const updateColumnView = async () => {
    try {
      const payload = {
        repoGuid,
        name: title?.name,
        searchType: 'metadataView',
        searchedData: selectedFields,
        ...(title?.desc?.length && { description: title?.desc })
      };
      const id = savedViews.find((item) => item.name === selectedView)._id;
      const result = await projectApi.updateSearchDetail(id, payload);
      setSavedViews([...savedViews?.filter((e) => e?._id !== id), { _id: result.savedSearch._id, description: payload.description, name: payload.name }]);
      setSelectedView(payload.name);
      setAppliedFields(payload?.searchedData);
      handleToastOpen({
        status: true,
        message: result?.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
  };

  // const handleChange = (e) => {
  //   if (e.target.checked) {
  //     selectedFields.length < 25 && setSelectedFields([...selectedFields, e.target.value]);
  //   } else if (selectedFields.includes(e.target.value)) {
  //     setSelectedFields(selectedFields.filter((item) => item !== e.target.value));
  //   }
  // };

  const handleChange = useMemo(() => (value, checked) => {
    setSelectedFields((prevFields) => {
      if (checked && prevFields.length < 25) {
        return [...prevFields, value];
      }
      return prevFields.filter((item) => item !== value);
    });
  }, []);

  const applyColumnView = (fields, isJson = false) => {
    if (!['Default View', 'Custom View', 'Tag View']?.includes(selectedView)) {
      updateColumnView();
    }
    const nativeData = [];
    const fieldsArray = [];
    fields.forEach((item) => {
      const [templateName, field] = item.split(':');
      if (templateName === 'Native') {
        nativeData.push(`native${field}`);
      } else {
        fieldsArray.push({ templateName, field });
      }
    });
    if (nativeData?.length) {
      setNativeFields(nativeData);
      if (!isJson) { handleClose(); }
    }
    if (isJson ? fields?.length : fieldsArray?.length) {
      applyFieldsToPath(fieldsArray, isJson);
      if (!isJson) { handleClose(); }
    }
    if (selectedView === 'Default View' || selectedView === 'Tag View') { setSelectedView('Custom View'); }
    setAppliedFields(fields);
  };

  const RenderList = useCallback(({ title, fields = [], allDisabled = false, idPrefix = '' }) => (
    <>
      <Typography sx={{ display: 'flex', color: '#FFFFFFB2', alignItems: 'center', justifyContent: 'space-between', padding: '0px 18px' }}>
        {title}
        <Divider sx={{ width: `calc(100% - ${title?.length * 10}px)` }} />
      </Typography>
      <Box display="flex" flexWrap="wrap" gap="10px" padding="14px 30px 25px 30px">
        {
          fields.map((name) => (
            <Tooltip title={name.length > 21 ? name : ''}>
              <FormControlLabel
                id={`${idPrefix}-${name}`}
                className="search"
                sx={{
                  fontWeight: 100,
                  fontSize: '14px',
                  '& .MuiFormControlLabel-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                  width: '200px',
                  marginRight: '14px',
                  color: 'silver',
                  backgroundColor: searchedText && name?.toLowerCase()?.includes(searchedText) && '#323669',
                  border: searchedText && currentHighlighted?.id === `${idPrefix}-${name}` && '2px solid orange'
                }}
                control={(
                  <Checkbox
                    disabled={allDisabled}
                    value={title === 'Native Metadata' ? `Native:${Object.keys(nativeMetadata).find((e) => nativeMetadata[e] === name)}` : name}
                    onChange={(e) => { !allDisabled && handleChange(e?.target?.value, e?.target?.checked); }}
                    checked={allDisabled ? true : selectedFields.includes(title === 'Native Metadata' ? `Native:${Object.keys(nativeMetadata).find((e) => nativeMetadata[e] === name)}` : name)}
                  />
                )}
                label={name}
              />
            </Tooltip>
          ))
        }
      </Box>
    </>
  ), [selectedFields, searchedText, currentHighlighted]);

  const scrollFunc = (id) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const jumpToPrevLabel = () => {
    const currIndex = searchedData?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === 0) {
      setCurrentHighlighted(searchedData[searchedData?.length - 1]);
    } else {
      setCurrentHighlighted(searchedData[currIndex - 1]);
    }
  };

  const jumpToNextLabel = () => {
    const currIndex = searchedData?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === (searchedData?.length - 1)) {
      setCurrentHighlighted(searchedData[0]);
    } else {
      setCurrentHighlighted(searchedData[currIndex + 1]);
    }
  };

  const searchForData = (val) => {
    if (val?.length > 0) {
      const allSearchData = [];

      defaultMetadata?.forEach((e) => {
        e?.toLowerCase()?.includes(val) && allSearchData.push({ id: `dm-${e}`, label: e });
      });

      Object.keys(nativeMetadata)?.forEach((e) => {
        nativeMetadata[e]?.toLowerCase()?.includes(val) && allSearchData.push({ id: `nm-${nativeMetadata[e]}`, label: nativeMetadata[e] });
      });

      Object.keys(udFields)?.forEach((e) => {
        udFields[e]?.forEach((d) => {
          d?.name?.toLowerCase()?.includes(val) && allSearchData.push({ id: `udm-${e}-${d?.name}`, label: d?.name });
        });
      });

      appFields?.forEach((e) => {
        e?.toLowerCase()?.includes(val) && allSearchData.push({ id: `am-${e}`, label: e });
      });

      setSearchedData(allSearchData);
      setCurrentHighlighted(allSearchData[0]);
    } else {
      setSearchedData([]);
    }
  };

  useEffect(() => {
    if (currentHighlighted) {
      scrollFunc(currentHighlighted?.id);
    }
  }, [currentHighlighted]);

  useEffect(() => {
    const selectedViewDetail = savedViews?.find((e) => e?.name === selectedView);
    setTitle({ name: selectedViewDetail?.name, desc: selectedViewDetail?.description });
  }, [selectedView]);
  const handleSearch = (e) => {
    setSearchedText(e.toLowerCase());
    searchForData(e.toLowerCase());
  };

  return (
    <>
      {/* Selection dialog */}
      {isDialogOpen && (
      <Dialog
        open={isDialogOpen}
        onClose={() => { handleClose(); setSearchedText(''); setCurrentHighlighted({}); }}
        maxWidth="lg"
        fullWidth
        PaperProps={{ style: { padding: '16px 32px' } }}
      >
        <DialogTitle style={{ padding: '0px 0px 16px' }}>
          {/* Header */}
          <Box display="flex" gap="5px" alignItems="center" justifyContent="space-between">
            <Box
              sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}
              onMouseEnter={() => !['Default View', 'Custom View', 'Tag View']?.includes(selectedView) && setEditIcon(true)}
              onMouseLeave={() => setEditIcon(false)}
            >
              <Tooltip title={title?.desc?.length ? title?.desc : ''}>
                <Typography variant="h5">{['Default View', 'Custom View', 'Tag View']?.includes(selectedView) ? 'Select metadata fields to show in column' : title?.name}</Typography>
              </Tooltip>
              {!['Default View', 'Custom View', 'Tag View']?.includes(selectedView) && isEditIcon
              && (
              <IconButton
                onClick={() => { setSaveColumnViewDialog(true); setViewDetail({ name: title?.name, description: title?.desc }); setEditing(true); }}
              >
                <EditIcon color="primary" />
              </IconButton>
              )}
            </Box>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap="10px">
              {/* Search bar */}
              <SdInput
                variant="outlined"
                placeholder="Search a metadata"
                size="small"
                autoFocus={false}
                value={searchedText}
                // onChange={(e) =>  setSearchedText(e.target.value.trim().toLowerCase())}
                onChange={(e) => handleSearch(e.target.value)}
                sx={{
                  width: '400px'
                }}
                InputProps={{
                  //   sx: { backgroundColor: '#000000' },
                  startAdornment: (
                    <SearchIcon
                      sx={{
                        color: 'gray',
                        mr: 1,
                        mt: '7px'
                      }}
                    />
                  ),
                  endAdornment: searchedText && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Typography sx={{ fontSize: '12px', padding: '4px 6px 0px 0px', letterSpacing: '1px' }}>
                        {searchedData?.findIndex((d) => d?.id === currentHighlighted?.id) + 1}
                        /
                        {searchedData?.length}
                      </Typography>
                      <hr style={{ height: '18px', width: '0px', border: '0.01px solid rgba(126, 127, 134, 0.85)', margin: '0px 2px' }} />
                      <IconButton sx={{ p: 0 }} onClick={() => jumpToPrevLabel()}>
                        <KeyboardArrowUpRoundedIcon fontSize="small" />
                      </IconButton>
                      <IconButton sx={{ p: 0 }} onClick={() => jumpToNextLabel()}>
                        <KeyboardArrowDownRoundedIcon fontSize="small" />
                      </IconButton>
                      <IconButton sx={{ p: 0 }} onClick={() => { setSearchedText(''); setCurrentHighlighted({}); }}>
                        <Close sx={{ fontSize: '1.1rem' }} />
                      </IconButton>
                    </Box>
                  )
                }}
              />
              <Select sx={{ width: '200px' }} value={activeMetadata} onChange={(e) => setActiveMetadata(e?.target?.value)}>
                {
                  metadataTypeList?.map((e) => (<MenuItem key={e?.value} value={e?.value}>{e?.label}</MenuItem>))
                }
              </Select>
              <IconButton sx={{ cursor: 'pointer' }} onClick={() => { handleClose(); }}>
                <Close />
              </IconButton>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent style={{ padding: 'unset' }}>
          {/* Metadata selection list */}
          {/* {appFields.length > 0 && udFields.length > 0 && ( */}
          <Box bgcolor="#1E212A" paddingTop="10px" sx={{ borderTopLeftRadius: '6px', borderTopRightRadius: '6px' }}>
            {/* Default Metadata */}
            {(activeMetadata === 'default' || activeMetadata === 'all')
              && (
                <RenderList title="Default" idPrefix="dm" fields={defaultMetadata} allDisabled />
              )}

            {/* Native Metadata */}
            {(activeMetadata === 'native' || activeMetadata === 'all')
            && (
              <RenderList title="Native Metadata" idPrefix="nm" fields={Object.values(nativeMetadata)} />
            )}

            {/* User Defined Metadata */}
            {(activeMetadata === 'user' || activeMetadata === 'all')
              && (
                <>
                  <Typography sx={{ display: 'flex', color: '#FFFFFFB2', alignItems: 'center', justifyContent: 'space-between', padding: '0px 18px' }}>
                    User Defined Metadata
                    <Divider sx={{ width: '80%' }} />
                  </Typography>

                  <Box display="flex" flexWrap="wrap" gap="10px" padding="14px 18px 25px 20px">
                    {
                      Object.keys(udFields).map((templateName) => (
                        <Box width="100%" paddingTop="5px">
                          <Typography sx={{ display: 'flex', color: darkPrimary.main, alignItems: 'center', justifyContent: 'space-between' }}>
                            {templateName}
                            <Divider sx={{ width: `calc(100% - ${templateName?.length * 13}px)` }} />
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap="10px" padding="10px 0px 0px 10px" width="100%">
                            {
                              udFields[templateName].map(({ name }) => (
                                <Tooltip title={name.length > 22 ? name : ''}>
                                  <div
                                    id={`udm-${templateName}-${name}`}
                                    className="search"
                                    key={`${templateName}:${name}`}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      marginBottom: '8px',
                                      width: '200px',
                                      backgroundColor: searchedText && name?.toLowerCase()?.includes(searchedText) && '#323669',
                                      border: searchedText && currentHighlighted?.id === `udm-${templateName}-${name}` && '2px solid orange',
                                      margin: '0px 16px 0px -11px',
                                    }}
                                  >
                                    <div
                                      onClick={() => handleChange(`${templateName}:${name}`, !selectedFields.includes(`${templateName}:${name}`))}
                                      style={{
                                        margin: '9px',
                                        width: '14px',
                                        height: '14px',
                                        backgroundColor: selectedFields.includes(`${templateName}:${name}`) ? 'rgb(123, 97, 255)' : '#1E212A',
                                        outline: selectedFields.includes(`${templateName}:${name}`) ? '2.5px solid rgb(123, 97, 255)' : '2.5px solid rgba(255, 255, 255, 0.7)',
                                        borderRadius: '2px',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        cursor: 'pointer',
                                        minWidth: '14px',
                                        minHeight: '14px'
                                      }}
                                    >
                                      {selectedFields.includes(`${templateName}:${name}`) && (
                                      <CheckMark sx={{ fontSize: '18px' }} />
                                      )}
                                    </div>
                                    <div style={{ marginLeft: '5px' }}>
                                      <input
                                        type="checkbox"
                                        id={`${templateName}:${name}`}
                                        style={{ display: 'none' }}
                                      />
                                      <label
                                        htmlFor={`${templateName}:${name}`}
                                        style={{
                                          fontSize: '14px',
                                          fontWeight: 400,
                                          color: 'silver',
                                          cursor: 'pointer',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                        onClick={() => handleChange(`${templateName}:${name}`, !selectedFields.includes(`${templateName}:${name}`))}
                                      >
                                        {name}
                                      </label>
                                    </div>
                                  </div>
                                </Tooltip>
                              ))
                            }
                          </Box>
                        </Box>
                      ))
                    }
                  </Box>
                </>
              )}

            {/* Application Metadata */}
            {(activeMetadata === 'application' || activeMetadata === 'all')
              && (
                <>
                  <Typography sx={{ display: 'flex', color: '#FFFFFFB2', alignItems: 'center', justifyContent: 'space-between', padding: '0px 18px' }}>
                    Application Metadata
                    <Divider sx={{ width: '80%' }} />
                  </Typography>

                  <Box display="flex" flexWrap="wrap" gap="10px" padding="14px 30px 25px 30px">
                    {appFields.map((name) => (
                      <Tooltip title={name.length > 20 ? name : ''}>
                        <div
                          id={`am-${name}`} className="search" key={`am-${name}`}
                          style={{ display: 'flex',
                            alignItems: 'center',
                            width: '200px',
                            backgroundColor: searchedText && name?.toLowerCase()?.includes(searchedText) && '#323669',
                            border: searchedText && currentHighlighted?.id === `am-${name}` && '2px solid orange',
                            margin: '0px 16px 0px -11px',
                          }}
                        >
                          <div
                            onClick={() => handleChange(`application:${name}`, !selectedFields.includes(`application:${name}`))}
                            style={{
                              margin: '9px',
                              width: '14px',
                              height: '14px',
                              backgroundColor: selectedFields.includes(`application:${name}`) ? 'rgb(123, 97, 255)' : '#1E212A',
                              outline: selectedFields.includes(`application:${name}`) ? '2.5px solid rgb(123, 97, 255)' : '2.5px solid rgba(255, 255, 255, 0.7)',
                              borderRadius: '2px',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              cursor: 'pointer',
                              minWidth: '14px',
                              minHeight: '14px'
                            }}
                          >
                            {selectedFields.includes(`application:${name}`) && (
                            <CheckMark sx={{ fontSize: '18px' }} />
                            )}
                          </div>
                          <label onClick={() => handleChange(`application:${name}`, !selectedFields.includes(`application:${name}`))} htmlFor={`application:${name}`} style={{ fontSize: '14px', fontWeight: 400, color: 'silver', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', }}>
                            {name}
                          </label>
                        </div>
                      </Tooltip>
                    ))}
                  </Box>
                </>
              )}
          </Box>
        </DialogContent>
        <DialogActions style={{ padding: '0px 0px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Counter */}
          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              fontFamily: 'Inter',
              fontSize: '13px',
              fontWeight: 400,
              lineHeight: '19px',
              letterSpacing: '0.15px',
              textAlign: 'left',
              borderBottomLeftRadius: '6px',
              borderBottomRightRadius: '6px',
              width: '100%'
            }} bgcolor="#2A2F3C" padding="10px"
          >
            {`Selected ${selectedFields.length + 5} of 30`}
          </Typography>
          <Box width="100%" display="flex" justifyContent="space-between" alignItems="center" padding="0px 30px">
            <Button
              size="small"
              startIcon={<SaveIcon sx={{ color: !selectedFields?.length ? darkDisabled?.contrast : '#7B61FF' }} />}
              variant="outlined"
              onClick={() => { setSaveColumnViewDialog(true); setEditing(false); }}
              disabled={!selectedFields?.length}
            >
              Save As New View
            </Button>
            <Box display="flex" gap="10px">
              <Button variant="text" onClick={() => { handleClose(); }}>Cancel</Button>
              <SdButtonGroup
                color="primary"
                disabled={!selectedFields?.length}
                onClick={() => { applyColumnView(selectedFields); }}
                variant="contained"
                label={!['Default View', 'Custom View', 'Tag View']?.includes(selectedView) ? 'Save & Apply' : 'Apply'}
                handleJsonClick={() => applyColumnView(selectedFields, true)}
              />
            </Box>
          </Box>
        </DialogActions>
      </Dialog>
      )}

      {/* Save View Dialog */}
      <ConfirmationDialog
        message="Save currently active columns"
        onCancel={() => {
          setSaveColumnViewDialog(false);
          setViewDetail({
            name: '',
            description: '',
          });
          setSaveClicked(false);
        }}
        disabled={false}
        onConfirm={() => {
          setSaveClicked(true);
          if (isEditing && !(savedViews?.filter((e) => e?.name !== selectedView)?.some((e) => e?.name === viewDetail?.name))) {
            setTitle({ name: viewDetail?.name, desc: viewDetail?.description });
            setSaveColumnViewDialog(false);
            setViewDetail({ name: '', description: '' });
            setSaveClicked(false);
          } else if (viewDetail?.name?.length && !(savedViews?.some((e) => e?.name === viewDetail?.name)) && !isEditing) {
            // saveColumnView(saveColumnViewDialog?.isCustom);
            handleSaveColumnView();
          }
        }}
        open={saveColumnViewDialog}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title={isEditing ? 'Edit Column View' : 'Save Column View'}
        extensionField={(
          <Box sx={{
            width: '530px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '22px',
            mt: 2.5
          }}
          >
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '70px' }} variant="outlined">
                  <SdInput
                    autoFocus
                    variant="outlined"
                    placeholder="Enter a unique column view name"
                    value={viewDetail?.name}
                    onChange={(e) => setViewDetail({ ...viewDetail, name: e.target.value })}
                    size="small"
                    error={isSavedClicked && (!viewDetail?.name?.length || (isEditing ? savedViews?.filter((e) => e?.name !== selectedView)?.some((e) => e?.name === viewDetail?.name) : (savedViews?.some((e) => e?.name === viewDetail?.name))))}
                    helperText={isSavedClicked && ((!viewDetail?.name?.length && 'This field is required')
                    || ((isEditing ? savedViews?.filter((e) => e?.name !== selectedView)?.some((e) => e?.name === viewDetail?.name) : savedViews?.some((e) => e?.name === viewDetail?.name)) && 'Name already exist')
                    )}
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Description: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '32px' }} variant="outlined">
                  <SdInput
                    autoFocus={false}
                    variant="outlined"
                    placeholder="Add a description here"
                    value={viewDetail?.description}
                    onChange={(e) => setViewDetail({ ...viewDetail, description: e.target.value })}
                    size="small"
                    // error={isSavedClicked && !viewDetail?.description?.length}
                    // helperText={isSavedClicked && !viewDetail?.description?.length && 'This field is required'}
                  />
                </FormControl>
              )}
            />
          </Box>
        )}
      />
    </>
  );
};
