/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Dialog, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, Radio, RadioGroup, Button, DialogActions, Checkbox, Typography, ListItemText, FormHelperText, Tooltip, Chip, TextField } from '@material-ui/core';
import { Close, Delete } from '@material-ui/icons';
import { useFormik } from 'formik';
import React, { useEffect, useMemo, useState } from 'react';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import { darkPrimary, lightNeutral } from 'src/colors';
import styled from '@emotion/styled';
import * as Yup from 'yup';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { CheckMark } from 'src/icons/check-mark';
import { SdAnalysisDashboardFilterDialog } from 'src/shared/components/sd-analysis-dashboard-filter-dialog';
import { Filter } from 'src/icons/filter';
import { operatorsKey } from 'src/shared/utils/analysis-data';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { StorageService } from 'src/api/storage-service';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { AutocompleteField } from '../autocomplete-field';

const runTimes = ['12', '24'];

const catalogProperties = [
  {
    label: 'Created At',
    name: 'createdAt',
    type: 'date'
  },
  {
    label: 'Run Time',
    name: 'runTime',
    type: 'date'
  },
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'File Size',
    name: 'size',
    type: 'number'
  },
  {
    label: 'Path',
    name: 'relativePath',
    type: 'string'
  }
];

const runProperties = [
  {
    label: 'Start Date',
    name: 'startDate',
    type: 'date'
  },
];

const directoryProperties = [
  {
    label: 'Depth',
    name: 'sdnaSourceDepth',
    type: 'number'
  },
  {
    label: 'File Count',
    name: 'filesCount',
    type: 'number'
  },
  {
    label: 'File Size',
    name: 'filesSize',
    type: 'number'
  },
  {
    label: 'Source Path',
    name: 'sdnaSourcePath',
    type: 'string'
  },
  {
    label: 'Catalog Path',
    name: 'catalogPath',
    type: 'string'
  }
];

const properties = (type) => {
  if (type === 'run') {
    return runProperties;
  }
  if (type === 'directory') {
    return directoryProperties;
  }
  return catalogProperties;
};

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

const handleSortData = (project: any) => {
  project.sort((a, b) => {
    const temp1 = a?.projectName?.toLowerCase();
    const temp2 = b?.projectName?.toLowerCase();

    if (temp1 < temp2) {
      return -1;
    } if (temp1 > temp2) {
      return 1;
    }
    return 0;
  });
};

const filterPayloadData = (filtersData) => {
  const payload = filtersData?.reduce((acc, itm) => {
    if (!['clientMachine', 'jobOwner']?.includes(itm?.property?.name)) {
      acc[itm?.property?.name] = { [`${operatorsKey[itm?.operator?.value]}`]: itm?.property?.type === 'number'
        ? +itm?.value
        : (itm?.property?.type === 'date' ? new Date(itm?.value) : itm?.value) };
    } else {
      acc[itm?.property?.name] = itm?.value;
    }
    return acc;
  }, {});
  return payload;
};

const ImageLogo = styled('img')({
  height: '100px',
  width: '180px',
  borderRadius: '8px',
  position: 'relative',
  objectFit: 'contain',
});

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

export const ReportDialog = (props) => {
  const { open, handleClose, type, handleToastOpen, handleReloadList, existingNames } = props;
  const [isDeleteVisible, setIsDeleteVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({ filters: [], condition: 'and' });
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [isEditFilterView, setIsEditFilterView] = useState(false);
  const [propertyList, setPropertyList] = useState([]);
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  useEffect(() => {
    (async () => {
      if (type === 'run') {
        try {
          const usersList = await projectApi.getUserList();
          const dataManagers = await StorageService.getClientMachine();
          setPropertyList([...properties(type), {
            label: 'Data Manager',
            name: 'clientMachine',
            type: 'string',
            choice: dataManagers?.map((e) => e?.clientdesc)
          },
          {
            label: 'User',
            name: 'jobOwner',
            type: 'string',
            choice: usersList?.map((e) => e?.username)
          }]);
        } catch (err) {
          console.error('Error:', err);
        }
      } else {
        setPropertyList([...properties(type)]);
      }
    })();
  }, []);

  const [projects, setProjects] = useState([]);
  const [defaultProjects, setDefaultProjects] = useState([]);
  const [tapeList, setTapeList] = useState([]);
  const [defaultTapeList, setDefaultTapeList] = useState([]);
  const [depthOperation, setDepthOperation] = useState('none');
  const formik = useFormik({
    initialValues: {
      reportName: '',
      selectedProject: [],
      selectedTapes: [],
      searchTerms: '',
      isIncludeRetrieveJobs: false,
      filters: [],
      email: '',
      scheduling: type === 'run' ? 'interval' : 'now',
      pathDepth: null,
      targetType: '',
      reportRunTime: '12',
      exportType: 'CSV',
      recordType: 'file',
      logo: []
    },
    validationSchema: Yup.object().shape({
      reportName: CustomYup.stringReq.lowercase().notOneOf([...existingNames], 'Name already exist'),
      targetType: type === 'catalog' ? CustomYup.stringReq.nullable() : CustomYup.string,
      selectedProject: CustomYup.array.when('selectedTapes', {
        is: (value) => !value?.length,
        then: CustomYup.arrayReq,
        otherwise: CustomYup.array.nullable()
      }),
      pathDepth: (type === 'catalog' && depthOperation !== 'none') ? CustomYup.number.when('recordType', {
        is: (value) => value === 'directory',
        then: CustomYup.numberReq.nullable(),
        otherwise: CustomYup.number.nullable()
      }) : CustomYup.number.nullable(),
      // logo: CustomYup.array.when('exportType', {
      //   is: (value) => value !== 'CSV',
      //   then: CustomYup.arrayReq.nullable(),
      //   otherwise: CustomYup.array.nullable()
      // })
    }),
    onSubmit: async (values) => {
      const filterPayload = {
        condition: appliedFilters?.condition,
        ...(filterPayloadData(appliedFilters?.filters))
      };

      const runReportFilterPayload = {
        ...(filterPayloadData(appliedFilters?.filters))
      };

      const formData = new FormData();
      formData.append('reportName', values?.reportName);
      if (values?.selectedProject?.length > 0 || type === 'run' || type === 'directory') {
        formData.append('repoGuid', values?.selectedProject?.join(', '));
      }
      formData.append('reportType', type === 'run' ? 'Run_Report' : type === 'directory' ? 'Directory_Report' : 'Catalog_Report');
      formData.append('reportFormat', values?.exportType);
      formData.append('scheduleType', values?.scheduling === 'now' ? 'manual' : 'automatic');
      if (values?.scheduling === 'interval') {
        formData.append('scheduleTime', values?.reportRunTime);
      }
      if (values?.exportType !== 'CSV' && values?.logo?.length > 0) {
        formData.append('file', values?.logo[0]);
      }
      if (values?.email?.length > 0) {
        formData.append('email', values?.email);
      }
      if (type === 'catalog') {
        formData.append('targetType', values?.targetType);
        formData.append('recordType', values?.recordType);
        formData.append('filterPayload', JSON.stringify(filterPayload));
        if (values?.selectedTapes?.length > 0) {
          formData.append('tapeIds', values?.selectedTapes?.join(', '));
        }
        if (values?.searchTerms?.length > 0) {
          formData.append('searchTerms', values?.searchTerms);
        }
        if (values?.recordType === 'directory' && depthOperation !== 'none') {
          formData.append('pathDepth', JSON.stringify({ [depthOperation]: +values?.pathDepth }));
        }
      }
      if (type === 'run') {
        formData.append('jobType', values?.isIncludeRetrieveJobs ? 'ARCHIVERESTORE' : 'NORMAL');
        Object.entries(runReportFilterPayload).forEach(([key, value]) => {
          formData.append(key, typeof value === 'string' ? value : JSON.stringify(value));
        });
      }

      try {
        const response = await projectApi.generateReport(formData);
        handleToastOpen({
          message: response?.message,
          status: true
        });
        handleClose();
        handleReloadList(true);
      } catch (error) {
        console.error(error);
      }
    }
  });

  useEffect(() => {
    (async () => {
      try {
        const result = await projectApi.getCollectionProject('false');
        const availableProjectName = result?.filter((e) => e?.projectName?.length);
        // const noProjectName = result?.filter((e) => !e?.projectName);
        // const totalProjects = [...availableProjectName, ...noProjectName];
        handleSortData(availableProjectName);
        setDefaultProjects(availableProjectName);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getTapeList({
          clientNameFilter: '',
          tapeGeneration: '',
          tapeArchiveInput: '',
          tapeFilterType: 'ALL',
          isShowVerifiedTapes: '',
          tapeFilterInput: '',
          isShowOnlineTapes: '',
          isShowImportedTapes: ''
        });
        setTapeList(() => result?.result);
        setDefaultTapeList(() => result?.result);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  const applyFilter = (filters, condition) => {
    setAppliedFilters({ filters, condition });
    setOpenFilterDialog(false); setIsEditFilterView(false);
  };

  const handleDeleteChip = (index) => {
    const temp = appliedFilters?.filters?.filter((e, i) => i !== index);
    setAppliedFilters({ ...appliedFilters, filters: temp });
  };

  const getPayload = () => {
    const filterPayload = {
      condition: appliedFilters?.condition,
      ...(filterPayloadData(appliedFilters?.filters))
    };

    const runReportFilterPayload = {
      ...(filterPayloadData(appliedFilters?.filters))
    };

    const payload = {
      reportName: formik?.values?.reportName,
      ...((formik?.values?.selectedProject?.length > 0 || type === 'run' || type === 'directory') && { repoGuid: formik?.values?.selectedProject?.join(', ') }),
      reportType: type === 'run' ? 'Run_Report' : type === 'directory' ? 'Directory_Report' : 'Catalog_Report',
      reportFormat: formik?.values?.exportType,
      scheduleType: formik?.values?.scheduling === 'now' ? 'manual' : 'automatic',
      ...(formik?.values?.scheduling === 'interval' && { scheduleTime: formik?.values?.reportRunTime }),
      ...(formik?.values?.email?.length > 0 && { email: formik?.values?.email }),
      ...(formik?.values?.exportType !== 'CSV' && formik?.values?.logo?.length > 0 && { file: {
        name: formik?.values?.logo[0]?.name,
        size: formik?.values?.logo[0]?.size,
        type: formik?.values?.logo[0]?.type,
        lastModified: formik?.values?.logo[0]?.lastModified
      } }),
      ...((type === 'catalog') && { filterPayload,
        recordType: formik?.values?.recordType,
        ...(formik?.values?.selectedTapes?.length > 0 && { tapeIds: formik?.values?.selectedTapes?.join(', ') }),
        ...(formik?.values?.searchTerms?.length > 0 && { searchTerms: formik?.values?.searchTerms }),
        ...((formik?.values?.recordType === 'directory' && depthOperation !== 'none') && { pathDepth: { [depthOperation]: +formik?.values?.pathDepth } }),
        targetType: formik?.values?.targetType,
      }),
      ...(type === 'run' && { jobType: formik?.values?.isIncludeRetrieveJobs ? 'ARCHIVERESTORE' : 'NORMAL',
        ...runReportFilterPayload
      }),
    };

    return payload;
  };

  useEffect(() => {
    if (formik?.values?.selectedProject?.length > 0) {
      const selectedProjects = projects?.map((e) => formik?.values?.selectedProject?.includes(e?.repoGuid) && e?.projectName)?.filter((e) => e);
      const filteredTapes = defaultTapeList?.reduce((acc, ele) => {
        selectedProjects?.forEach((itm) => {
          if (ele.owner?.split(', ').includes(itm) && !acc.some((item) => item.id === ele.id)) {
            acc.push(ele);
          }
        });
        return acc;
      }, []);

      setTapeList(filteredTapes);
      formik.setFieldValue('selectedTapes', filteredTapes?.map((ele) => formik?.values?.selectedTapes?.includes(ele?.serial) && ele?.serial)?.filter((ele) => ele) || []);
    } else {
      setTapeList(defaultTapeList);
    }
  }, [formik?.values?.selectedProject, defaultTapeList]);

  useEffect(() => {
    if (type === 'catalog') {
      const filteredProjects = defaultProjects?.filter((ele) => ele?.targetType === formik?.values?.targetType);
      setProjects(filteredProjects);
    } else {
      setProjects(defaultProjects);
    }
  }, [defaultProjects, formik?.values?.targetType, type]);

  const MemoizedAutocompleteField = useMemo(() => (
    <AutocompleteField
      multiple
      size="small"
      name="selectedProject"
      disableCloseOnSelect
      placeholder="Select one or more projects"
      renderTags={() => null}
      options={projects?.length > 0 ? ['All', ...projects] : []}
      getOptionLabel={(option: any) => option?.projectName || option}
      isOptionEqualToValue={(option, val) => option === val}
      value={projects?.filter((p) => formik?.values?.selectedProject?.includes(p?.repoGuid))}
      onChange={(event, newValue: any) => {
        if (newValue?.includes('All')) {
          formik.setFieldValue(
            'selectedProject',
            !formik?.values?.selectedProject?.length ? projects?.map((p) => p?.repoGuid) : []
          );
        } else {
          formik.setFieldValue('selectedProject', newValue?.map((p) => p?.repoGuid)?.filter((p) => p));
        }
      }}
      error={!!(formik?.touched?.selectedProject && formik?.errors?.selectedProject)}
      helperText={formik?.touched?.selectedProject && formik?.errors?.selectedProject}
      MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
      renderOption={(prop, option: any, { selected }) => (
        <MenuItem {...prop}>
          <Checkbox
            checked={option === 'All' ? (formik?.values?.selectedProject?.length > 0 && formik?.values?.selectedProject?.length === projects?.length) : selected}
            indeterminate={option === 'All' && formik?.values?.selectedProject?.length > 0 && formik?.values?.selectedProject?.length !== projects?.length}
            sx={{ padding: '4px 9px' }}
          />
          {option === 'All' ? 'All' : option?.projectName}
        </MenuItem>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          placeholder={formik?.values?.selectedProject?.length > 0 ? '' : 'Select one or more projects'}
          error={!!(formik?.touched?.selectedProject && formik?.errors?.selectedProject)}
          helperText={formik?.touched?.selectedProject && formik?.errors?.selectedProject}
          InputProps={{
            ...params.InputProps,
            style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
            startAdornment: (
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 300,
                  padding: formik?.values?.selectedProject.length ? '2.5px 4px' : '0px',
                  whiteSpace: 'nowrap',
                  overflowX: 'auto',
                  '&::-webkit-scrollbar': { height: 0 },
                }}
              >
                {formik?.values?.selectedProject?.length > 1
                  ? `Multiple Values (${formik?.values?.selectedProject?.length})`
                  : projects?.find((p) => formik?.values?.selectedProject?.includes(p?.repoGuid))?.projectName || ''}
              </Typography>
            ),
          }}
        />
      )}
    />
  ), [formik?.values?.selectedProject, formik?.touched?.selectedProject, formik?.errors?.selectedProject, projects]);

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Dialog
          open={open}
          onClose={handleClose}
          PaperProps={{ sx: { maxWidth: '950px', width: '950px' } }}
        >
          <DialogTitle style={{ padding: '32px 16px 32px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {`Generate ${type === 'run' ? 'Run' : type === 'directory' ? 'Directory' : 'File'} Report`}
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
            <Box sx={{ width: '100%' }}>
              <FormControlLabel
                label="Report Name"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: '100%', pl: '56px' }}>
                    <SdInput
                      variant="outlined"
                      name="reportName"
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
                      placeholder="Enter report name"
                      value={formik?.values?.reportName}
                      onChange={(event) => {
                        const { value } = event.target;
                        formik.setFieldValue('reportName', value);
                      }}
                      error={!!(formik?.touched?.reportName && formik?.errors?.reportName)}
                      helperText={formik?.touched?.reportName && formik?.errors?.reportName}
                    />
                  </Box>
            )}
              />
            </Box>
            {type === 'catalog' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label="Project Type"
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '60px' }}>
                      <SdSelect
                        name="targetType"
                        placeholder="Select project type"
                        value={formik?.values?.targetType}
                        onChange={(e) => {
                          formik.setFieldValue('targetType', e?.target?.value);
                          formik.setFieldValue('selectedProject', []);
                          formik.setFieldValue('selectedTapes', []);
                        }}
                        error={!!(formik?.touched?.targetType && formik?.errors?.targetType && !formik?.values?.targetType)}
                        helperText={formik?.touched?.targetType && !formik?.values?.targetType && formik?.errors?.targetType}
                      >
                        {[...new Set(defaultProjects?.map((e) => e?.targetType)?.filter((e) => e))]?.map((e) => <MenuItem value={e} key={e}>{e}</MenuItem>)}
                      </SdSelect>
                    </Box>
                  )}
                />
              </Box>
            )}
            <Box sx={{ width: '100%', display: 'flex', gap: '10px' }}>
              <FormControlLabel
                label="Project Selection"
                labelPlacement="start"
                style={{
                  margin: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Box sx={{ width: type === 'run' ? 'calc(100% - 145px)' : 'calc(100% - 115px)', maxWidth: type === 'run' && '550px', pl: type !== 'run' && '30px' }}>
                    <Tooltip
                      title={
                        formik?.values?.selectedProject.length > 0 ? (
                          <Typography sx={{ maxHeight: 150, overflowY: 'auto', fontSize: 11, fontWeight: 500 }}>
                            {projects
                              ?.filter((p) => formik?.values?.selectedProject.includes(p?.repoGuid))
                              ?.map((p) => p?.projectName)
                              ?.join(', ')}
                          </Typography>
                        ) : ''
                      }
                    >
                      {MemoizedAutocompleteField}
                    </Tooltip>
                  </Box>
                )}
              />
              {type === 'run' && (
              <FormControlLabel
                name="isIncludeRetrieveJobs"
                label="Include Retrieve Jobs"
                labelPlacement="end"
                sx={{
                  m: 0,
                  whiteSpace: 'nowrap',
                  justifyContent: 'space-between',
                }}
                control={(
                  <Checkbox name="isIncludeRetrieveJobs" checked={formik?.values?.isIncludeRetrieveJobs} onChange={formik?.handleChange} />
                )}
              />
              )}
            </Box>
            {(type === 'catalog' && formik?.values?.targetType === 'LTO') && (
              <>
                <Box sx={{ width: '100%', display: 'flex', gap: '10px' }}>
                  <FormControlLabel
                    label="Tape Selection"
                    labelPlacement="start"
                    style={{
                      margin: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                    }}
                    control={(
                      <Box sx={{ width: 'calc(100% - 115px)', pl: '30px' }}>
                        <AutocompleteField
                          multiple
                          size="small"
                          name="selectedTapes"
                          disableCloseOnSelect
                          placeholder="Select one or more projects"
                          renderTags={() => null}
                          options={tapeList?.length > 0 ? ['All', ...tapeList?.map((item) => item?.serial)] : []}
                          getOptionLabel={(option: any) => option || option}
                          isOptionEqualToValue={(option, val) => option === val}
                          value={formik.values.selectedTapes || []}
                          onChange={(event, newValue) => {
                            if (newValue.includes('All')) {
                              const allSelected = formik.values.selectedTapes.length === tapeList.length;
                              formik.setFieldValue('selectedTapes', allSelected ? [] : tapeList.map((p) => p.serial));
                            } else {
                              formik.setFieldValue('selectedTapes', newValue);
                            }
                          }}
                          error={!!(formik?.touched?.selectedTapes && formik?.errors?.selectedTapes)}
                          helperText={formik?.touched?.selectedTapes && formik?.errors?.selectedTapes}
                          MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                          renderOption={(prop, option) => {
                            const isAll = option === 'All';
                            const selectedCount = formik.values.selectedTapes.length;
                            const totalCount = tapeList.length;
                            const checked = isAll ? selectedCount === totalCount : formik.values.selectedTapes.includes(option);
                            const indeterminate = isAll && selectedCount > 0 && selectedCount < totalCount;

                            return (
                              <MenuItem {...prop}>
                                <Checkbox checked={checked} indeterminate={indeterminate} sx={{ p: '4px 9px' }} />
                                {isAll ? 'Select All Tapes' : option}
                              </MenuItem>
                            );
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              variant="outlined"
                              placeholder={formik?.values?.selectedTapes?.length > 0 ? '' : 'Select one or more tapes'}
                              error={!!(formik?.touched?.selectedTapes && formik?.errors?.selectedTapes)}
                              helperText={formik?.touched?.selectedTapes && formik?.errors?.selectedTapes}
                              InputProps={{
                                ...params.InputProps,
                                style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                                startAdornment: (
                                  <Typography
                                    sx={{
                                      maxWidth: '660px',
                                      width: 'fit-content',
                                      fontSize: 14,
                                      fontWeight: 300,
                                      padding: formik?.values?.selectedTapes.length ? '2.5px 4px' : '0px',
                                      whiteSpace: 'nowrap',
                                      overflowX: 'auto',
                                      '&::-webkit-scrollbar': { height: 0 },
                                    }}
                                  >
                                    {formik?.values?.selectedTapes?.join(', ')}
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
                {/*
                <Box sx={{ width: '100%' }}>
                  <FormControlLabel
                    label="Search Term"
                    labelPlacement="start"
                    style={{
                      margin: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                    }}
                    control={(
                      <Box sx={{ width: '100%', pl: '59px' }}>
                        <SdInput
                          variant="outlined"
                          name="searchTerms"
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
                          autoFocus={false}
                          placeholder="Enter search term"
                          value={formik?.values?.searchTerms}
                          onChange={(event) => {
                            const { value } = event.target;
                            formik.setFieldValue('searchTerms', value);
                          }}
                          error={!!(formik?.touched?.searchTerms && formik?.errors?.searchTerms)}
                          helperText={formik?.touched?.searchTerms && formik?.errors?.searchTerms}
                        />
                      </Box>
            )}
                  />
                </Box>
                 */}
              </>
            )}
            <FormControlLabel
              label="Filters"
              labelPlacement="start"
              sx={{
                m: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
              }}
              control={(
                <Box sx={{ width: 'calc(100% - 42px)', pl: '104px' }}>
                  <Box sx={{ width: '100%' }}>
                    <Button
                      variant="outlined"
                      sx={{ width: '100%',
                        height: '38px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: lightNeutral[900],
                        ':hover': {
                          backgroundColor: lightNeutral[900],
                          border: '1px solid rgba(124, 133, 162, 0.5)'
                        },
                        border: '1px solid rgba(124, 133, 162, 0.5)'
                      }}
                    >
                      <Box sx={{ display: 'flex', minWidth: '360px' }}>
                        <Filter
                          viewBox="0 0 20 20" sx={{ marginRight: '0px', color: '#7b61ff' }}
                          onClick={() => {
                            setIsEditFilterView(false);
                            setOpenFilterDialog(true);
                          }}
                        />
                        <QueryRoot
                          onClick={() => {
                            setIsEditFilterView(true);
                            setOpenFilterDialog(true);
                          }}
                        >
                          {appliedFilters?.filters?.length > 0 && appliedFilters?.filters?.map((filter, index) => (
                            <Tooltip title={filter?.value || ''}>
                              <Chip style={{ cursor: 'pointer' }} label={filter?.value} onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                            </Tooltip>
                          ))}
                        </QueryRoot>
                      </Box>
                    </Button>
                  </Box>
                </Box>
            )}
            />
            <FormControlLabel
              label="Email Report"
              labelPlacement="start"
              sx={{
                m: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
              }}
              control={(
                <Box sx={{ width: '100%', pl: '60px' }}>
                  <SdInput
                    name="email"
                    sx={{ width: '100%' }}
                    variant="outlined"
                    autoFocus={false}
                    placeholder="Enter a valid email address to send the generated report"
                    value={formik?.values?.email}
                    onChange={formik?.handleChange}
                    error={!!(formik?.touched?.email && formik?.errors?.email)}
                    helperText={formik?.touched?.email && formik?.errors?.email}
                  />
                </Box>
            )}
            />
            <Box sx={{ display: 'flex',
              alignItems: 'center',
              m: 0,
              whiteSpace: 'nowrap',
              width: '100%',
              justifyContent: 'space-between' }}
            >
              <Typography variant="body2" sx={{ lineHeight: 1.43, letterSpacing: '0.15px' }}>
                Scheduling
              </Typography>
              <Box sx={{ width: '100%', pl: '70px' }}>
                <RadioGroup
                  name="scheduling"
                  sx={{ display: 'flex', flexDirection: 'row' }}
                  defaultValue="now"
                  value={formik?.values?.scheduling}
                  onChange={formik?.handleChange}
                >
                  <FormControlLabel
                    value="now"
                    control={<Radio />}
                    label="Run now"
                  />
                  <FormControlLabel
                    value="interval"
                    control={<Radio />}
                    label="Run the report every:"
                  />
                  <SdSelect
                    name="reportRunTime"
                    sx={{ width: '110px' }}
                    value={formik?.values?.reportRunTime}
                    onChange={formik?.handleChange}
                    disabled={formik?.values?.scheduling !== 'interval'}
                  >
                    {runTimes?.map((e) => (<MenuItem value={e} key={e}>{`${e} hours`}</MenuItem>))}
                  </SdSelect>
                </RadioGroup>
              </Box>
            </Box>
            {type === 'catalog' && (
            <Box sx={{ display: 'flex',
              alignItems: 'center',
              m: 0,
              whiteSpace: 'nowrap',
              width: '100%',
              justifyContent: 'space-between' }}
            >
              <Typography variant="body2" sx={{ lineHeight: 1.43, letterSpacing: '0.15px' }}>Record Type</Typography>
              <Box sx={{ width: '100%', pl: '60px' }}>
                <RadioGroup
                  name="recordType"
                  sx={{ display: 'flex', flexDirection: 'row' }}
                  value={formik?.values?.recordType}
                  onChange={formik?.handleChange}
                >
                  <FormControlLabel
                    value="file"
                    control={<Radio />}
                    label="File"
                  />
                  <FormControlLabel
                    value="directory"
                    control={<Radio />}
                    label="Directory"
                  />
                </RadioGroup>
              </Box>
            </Box>
            )}
            {(type === 'catalog' && formik?.values?.recordType === 'directory') && (
              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ lineHeight: 1.43, letterSpacing: '0.15px' }}>
                  Depth Level
                </Typography>
                <Box sx={{ width: '52%', display: 'flex', pl: '64px', gap: 2 }}>
                  <SdSelect
                    name="depthOperation"
                    width="40%"
                    placeholder="Select Operation"
                    value={depthOperation}
                    onChange={(e: any) => setDepthOperation(e?.target?.value)}
                  >
                    <MenuItem value="none" key="none">None</MenuItem>
                    <MenuItem value="eq" key="eq">equal</MenuItem>
                    <MenuItem value="gt" key="gt">greater than</MenuItem>
                    <MenuItem value="lt" key="lt">less than</MenuItem>
                  </SdSelect>
                  <SdInput
                    variant="outlined"
                    name="pathDepth"
                    width="60%"
                    placeholder="Enter depth level"
                    type="number"
                    value={formik?.values?.pathDepth}
                    onChange={formik?.handleChange}
                    disabled={depthOperation === 'none'}
                    error={!!(depthOperation !== 'none' && formik?.touched?.pathDepth && formik?.errors?.pathDepth)}
                    helperText={depthOperation !== 'none' && formik?.touched?.pathDepth && formik?.errors?.pathDepth}
                    sx={{
                      '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                      '& input[type=number]': { MozAppearance: 'textfield' },
                    }}
                  />
                </Box>
              </Box>
            )}
            <Box sx={{ display: 'flex',
              alignItems: 'center',
              m: 0,
              whiteSpace: 'nowrap',
              width: '100%',
              justifyContent: 'space-between' }}
            >
              <Typography variant="body2" sx={{ lineHeight: 1.43, letterSpacing: '0.15px' }}>{type === 'run' ? 'Export as CSV' : 'Export as'}</Typography>
              <Box sx={{ width: '100%', pl: type === 'run' ? '48px' : '82px' }}>
                {type === 'run' ? (
                  <FormControlLabel
                    name="exportType"
                    label="CSV"
                    labelPlacement="end"
                    sx={{
                      m: 0,
                      whiteSpace: 'nowrap',
                      justifyContent: 'space-between',
                    }}
                    control={(
                      <Checkbox name="isIncludeRetrieveJobs" checked />
                )}
                  />
                )
                  : (
                    <RadioGroup
                      name="exportType"
                      sx={{ display: 'flex', flexDirection: 'row' }}
                      value={formik?.values?.exportType}
                      onChange={formik?.handleChange}
                    >
                      <FormControlLabel
                        value="CSV"
                        control={<Radio />}
                        label="CSV"
                      />
                      <FormControlLabel
                        value="PDF"
                        control={<Radio />}
                        label="PDF"
                      />
                      {/* <FormControlLabel
                    value="HTML"
                    control={<Radio />}
                    label="HTML"
                  /> */}
                    </RadioGroup>
                  )}
              </Box>
            </Box>
            {formik?.values?.exportType !== 'CSV' && (
            <Box sx={{ display: 'flex', width: '100%', pl: '146px', gap: '10px' }}>
              {formik?.values?.logo?.length > 0 ? (
                <Box
                  sx={{
                    borderRadius: '8px',
                    '&:hover .image': {
                      opacity: 0.5,
                    },
                    position: 'relative',
                    height: '100px',
                    width: '180px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  onMouseEnter={() => setIsDeleteVisible(true)}
                  onMouseLeave={() => setIsDeleteVisible(false)}
                >
                  {isDeleteVisible && (
                    <IconButton
                      sx={{ position: 'absolute', zIndex: 1, p: 0 }}
                      onMouseEnter={() => setIsDeleteVisible(true)}
                      onClick={() => formik.setFieldValue('logo', [])}
                    >
                      <Delete />
                    </IconButton>
                  )}
                  <ImageLogo
                    className="image"
                    src={URL.createObjectURL(formik?.values?.logo[0])}
                    alt="The current file"
                  />
                </Box>
              ) : (
                <Box sx={{ position: 'relative' }}>
                  <Button
                    component="label"
                    variant="outlined"
                    sx={{
                      height: '100px',
                      width: '180px',
                      borderRadius: '8px',
                      border: `1px dashed ${lightNeutral[300]}`,
                      '&:hover': {
                        border: `1px dashed ${lightNeutral[300]}`,
                        borderRadius: '8px',
                      },
                    }}
                  >
                    <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
                      <Typography variant="body2" sx={{ color: darkPrimary.main }}>
                        Browse
                      </Typography>
                      <Typography variant="caption">or drop images to upload</Typography>
                    </Box>
                    <VisuallyHiddenInput
                      name="logo"
                      type="file"
                      // accept="image/*"
                      accept=".jpg, .jpeg, .png"
                      onChange={(e) => {
                        const file = e?.target?.files[0];
                        if (file && !file.type.startsWith('image/')) {
                          handleToastOpen({
                            status: false,
                            message: 'Please select an image file.'
                          });
                          e.target.value = ''; // Clear the file input
                        } else if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
                          handleToastOpen({
                            status: false,
                            message: 'Only JPEG, JPG, and PNG files are allowed!'
                          });
                          e.target.value = ''; // Clear the file input
                        } else if (e?.target?.files?.length !== 0) {
                          const data = [];
                          Array.from(e.target.files).forEach((image) => {
                            data.push(image);
                          });
                          formik.setFieldValue('logo', data);
                        }
                      }}
                    />
                  </Button>
                  {/* {formik?.touched?.logo && <FormHelperText sx={{ color: '#F44336', bottom: '-22px' }}>{formik?.errors?.logo}</FormHelperText>} */}
                </Box>
              )}
            </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="text" onClick={handleClose}>Cancel</Button>
            {/* <Button type="submit" onClick={() => formik.handleSubmit()}>Generate Report</Button> */}
            <SdButtonGroup
              variant="contained"
              type="submit"
              onClick={() => formik.handleSubmit()}
              label="Generate Report"
              handleJsonClick={() => setShowJsonPayload(true)}
            />
          </DialogActions>
        </Dialog>
      </form>

      {openFilterDialog && (
      <SdAnalysisDashboardFilterDialog
        open={openFilterDialog}
        handleClose={() => { setOpenFilterDialog(false); setIsEditFilterView(false); }}
        appliedFilters={appliedFilters}
        isEditFilterView={isEditFilterView}
        applyFilter={applyFilter}
        analysisType="reports"
        properties={propertyList}
      />
      )}

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{ url: '/catalogReports', jsonData: getPayload(), swaggerLink: '/catalogReports/postCatalogreports' }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
