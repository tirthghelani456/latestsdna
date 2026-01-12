/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, Grid, IconButton, InputAdornment, MenuItem, Switch, Tooltip, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { Percent } from '@mui/icons-material';
import { Autocomplete, Slider, TextField } from '@mui/material';
import { useFormik } from 'formik';
import { useEffect, useState } from 'react';
import { darkSecondary, lightNeutral } from 'src/colors';
import DuplicationAlgorithm from 'src/components/DuplicationAlgorithm';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useMounted } from 'src/hooks/use-mounted';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { ExactMatch } from 'src/icons/exactMatch';
import { FuzzyMatch } from 'src/icons/fuzzyMatch';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import { CompressionLevelsConstant } from 'src/shared/constants/compression-levels-constant';
import { CustomYup } from 'src/shared/utils/custom-yup';
import InfoIcon from '@mui/icons-material/Info';
import * as yup from 'yup';
import { useDialog } from 'src/hooks/use-dialog';

interface IRecommendedOptionStep {
  defaultData: any,
  backStep: any;
  nextStep: any;
  allTags: any;
  setIsSavechanges?: (id: boolean) => void
}
export const analysisTypes = [
  {
    value: 'checksum',
    text: 'Checksum'
  },
  {
    value: 'fuzzy-file-name',
    text: 'Fuzzy File Name'
  },
  // {
  //   value: 'fuzzy-clip-name',
  //   text: 'Fuzzy Clip Name'
  // }
];

export const RecommendedOptionStep = (props: IRecommendedOptionStep) => {
  const { defaultData, backStep, nextStep, allTags, setIsSavechanges } = props;

  const [infoMsgDialog, setInfoMsgDialog] = useState('');
  const [enableWarningDialog, setEnableWarningDialog] = useState({} as any);
  const [infoDialog, setInfoDialog] = useState({} as any);
  const [hostnamePortInfoOpen, handleOpenHostnamePortInfo, handleCloseHostnamePortInfo] = useDialog();
  // const portRegex = /^(http|https):\/\//i;
  const portRegex = /^(?!http:\/\/|https:\/\/).*/i;

  const ConfirmationBlockerDialog = useRouterBlocker({ when: Boolean(defaultData?.jobName) });

  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      isSnapshots: defaultData.isSnapshots || false,
      count: defaultData.count || '2',
      isObjectExtents: defaultData.isObjectExtents || false,
      compressionLevel: defaultData.compressionLevel || '0',
      isStubLinks: defaultData.isStubLinks || false,
      // isAwsRetrieval: defaultData.isAwsRetrieval || false,
      // awsRetrievals: defaultData.awsRetrievals || [],
      // isAzureRetrieval: defaultData.isAzureRetrieval || false,
      // azureRetrievals: defaultData.awsRetrievals || [],
      isDeleteSource: defaultData.isDeleteSource || false,
      isStorageAnalytics: typeof (defaultData?.isStorageAnalytics) === 'boolean' ? defaultData.isStorageAnalytics : !![7, 8].includes(defaultData?.workflowId),
      isVerifyChecksum: defaultData.isVerifyChecksum || false,
      // isUnpackObject: defaultData.isUnpackObject || false,
      probePercentage: defaultData.probePercentage || 10,
      duplicationType: defaultData?.duplicationType || 'checksum',
      fuzzyValue: defaultData?.fuzzyValue || 6,
      stubLinkPort: defaultData?.stubLinkPort || '',
      isCheckedStubRetensionDays: defaultData?.isCheckedStubRetensionDays || false,
      stubRetensionDays: defaultData?.stubRetensionDays,
      tags: defaultData?.tags,
      submit: null,
      aiLinkEnabled: defaultData?.aiLinkEnabled || false,
    },
    validationSchema: yup.object().shape({
      isSnapshots: CustomYup.boolean,
      count: CustomYup.string,
      isObjectExtents: CustomYup.boolean,
      compressionLevel: CustomYup.string,
      isStubLinks: CustomYup.boolean,
      // isAwsRetrieval: CustomYup.boolean,
      // awsRetrievals: [4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('aws') ? CustomYup.arrayReq : CustomYup.array,
      // isAzureRetrieval: CustomYup.boolean,
      // azureRetrievals: [4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('azure') ? CustomYup.arrayReq : CustomYup.array,
      isDeleteSource: CustomYup.boolean,
      isStorageAnalytics: CustomYup.boolean,
      isVerifyChecksum: CustomYup.boolean,
      // isUnpackObject: CustomYup.boolean,
      probePercentage: CustomYup.probPercentageReq,
      stubLinkPort: CustomYup.string.when('isStubLinks', {
        is: true,
        then: CustomYup.stringReq.matches(portRegex, 'Please enter a url without "http://" or "https://"'),
        otherwise: CustomYup.string.nullable()
      }),
      isCheckedStubRetensionDays: CustomYup.boolean,
      stubRetensionDays: CustomYup.string.when('isCheckedStubRetensionDays', {
        is: true,
        then: CustomYup.stringReq.matches(/^[\d]+$/g, 'Invalid days format'),
        otherwise: CustomYup.string.nullable()
      }),
      aiLinkEnabled: CustomYup.boolean,
    }),
    onSubmit: async (values, helpers) => {
      try {
        const reqBody = { ...values } as any;

        if (mounted.current) {
          formik.resetForm();
          helpers.setStatus({ success: true });
          helpers.setSubmitting(false);

          nextStep(reqBody);
        }
      } catch (err) {
        console.error(err);

        if (mounted.current) {
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message });
          helpers.setSubmitting(false);
        }
      }
      setIsSavechanges(false);
    }
  });

  useEffect(() => {
    if (formik?.initialValues?.isSnapshots !== formik?.values?.isSnapshots) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.count !== formik?.values?.count) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.isObjectExtents !== formik?.values?.isObjectExtents) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.compressionLevel !== formik?.values?.compressionLevel) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.isStubLinks !== formik?.values?.isStubLinks) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.isDeleteSource !== formik?.values?.isDeleteSource) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.isStorageAnalytics !== formik?.values?.isStorageAnalytics) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.isVerifyChecksum !== formik?.values?.isVerifyChecksum) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.probePercentage !== formik?.values?.probePercentage) {
      setIsSavechanges(true);
    } else if (formik?.initialValues?.aiLinkEnabled !== formik?.values?.aiLinkEnabled) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [formik?.values, defaultData]);

  const handleOpenInfoDialog = (type: string) => {
    if (type === 'isSnapshots') {
      setInfoMsgDialog(() => 'Full file snapshots are full copies of files preserved on the target. If a change is detected on the source file, a copy of the target file is preserved as a full file snapshot before the source file is copied to the target. Multiple versions can be preserved and snapshots are rolled automatically based on the number of versions selected.');
    } else if (type === 'isObjectExtents') {
      setInfoMsgDialog(() => 'Object extents is a wrapper format designed to store data in object storage. It is however applicable to file-system targets as well.\nIt is designed to accelerate, de-dupe (within an extent) and compress multiple smaller files into a larger extent. This process results in faster bandwidth, lower storage and lower egress costs - especially when writing to public object storage e.g. AWS S3 Glacier, Azure Blob Archive, Google Coldline.\nIt differs from tar in that it is designed to be byte addressable and streamable unlike tar which was designed for tape and lacks these features.');
    } else if (type === 'isStubLinks') {
      setInfoMsgDialog(() => 'HTML stub files are smaller byte sized HTML files that can optionally be left behind on a source file-system. They provide a way to reclaim space and provide end users an easy way to self recall data.\nAfter a file has been successfully transferred, the original source file is replaced with an HTML stub file. When a user browses the source location, instead of missing files, they will see a familiar folder structure. Users can then click on the HTML file and initiate a restore of a single file, directory or the entire dataset.');
    }
  };

  const handleEnableWarningDialog = (e: any) => {
    if (e.target.checked) {
      const type = e.target.name;
      if (type === 'isSnapshots' && !formik?.values?.isObjectExtents) {
        setEnableWarningDialog(() => ({ type, msg: 'Once enabled, snapshots cannot be disabled for object targets. Are you sure?' }));
      } else if (type === 'isSnapshots' && formik?.values?.isObjectExtents) {
        setInfoDialog(() => ({ msg: 'You cannot enable snapshots as object extents is already enabled.' }));
      } else if (type === 'isObjectExtents' && !formik?.values?.isSnapshots) {
        setEnableWarningDialog(() => ({ type, msg: 'Once enabled, object extents cannot be disabled. Are you sure?' }));
      } else if (type === 'isObjectExtents' && formik?.values?.isSnapshots) {
        setInfoDialog(() => ({ msg: 'You cannot enable object extents as snapshots is already enabled.' }));
      } else if (type === 'isStubLinks') {
        setEnableWarningDialog(() => ({ type, msg: 'Enabling this option will cause the original file to be deleted and replaced with a stub Are you sure?' }));
      } else if (type === 'isDeleteSource') {
        setEnableWarningDialog(() => ({ type, msg: 'Enabling Delete Source will delete files on the source permanently. Are you sure?' }));
      } else if (type === 'isStorageAnalytics') {
        setEnableWarningDialog(() => ({ type, msg: 'Indexing process could take longer. Do you want to proceed?' }));
      }
      // else if (type === 'isUnpackObject') {
      //   setEnableWarningDialog(() => ({ type, msg: 'Once enabled, unpack object extents cannot be disabled. Are you sure?' }));
      // }
    } else {
      formik.handleChange(e);
    }
  };

  const handleEnableWarningCloseDialog = () => {
    formik.setFieldValue(enableWarningDialog?.type, true);
    setEnableWarningDialog(() => { });
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container>
          {
            [1].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Full File Snapshots

                    <IconButton data-testid="openDialogIsSnapshots" onClick={() => handleOpenInfoDialog('isSnapshots')}>
                      <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                    </IconButton>
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Enables full file snapshots on the target</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsSnapshots" color="success" name="isSnapshots" onChange={handleEnableWarningDialog} checked={formik.values.isSnapshots} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause snapshots to be created</Typography>
                  </Box>

                  <FormControlLabel
                    label="Choose count:"
                    labelPlacement="start"
                    sx={{ ml: 0 }}
                    disabled={!formik.values.isSnapshots}
                    control={(
                      <SdSelect
                        data-testid="createIsSnapshotCount"
                        id="count"
                        name="count"
                        sx={{ width: '300px', ml: '10px' }}
                        error={Boolean(formik.touched.count && formik.errors.count)}
                        helperText={formik.touched.count && formik.errors.count}
                        onChange={formik.handleChange}
                        value={formik.values.count || '2'}
                      >
                        <MenuItem data-testid="2" value="2">2</MenuItem>
                        <MenuItem data-testid="3" value="3">3</MenuItem>
                        <MenuItem data-testid="4" value="4">4</MenuItem>
                        <MenuItem data-testid="5" value="5">5</MenuItem>
                        <MenuItem data-testid="6" value="6">6</MenuItem>
                        <MenuItem data-testid="7" value="7">7</MenuItem>
                        <MenuItem data-testid="8" value="8">8</MenuItem>
                        <MenuItem data-testid="12" value="12">12</MenuItem>
                        <MenuItem data-testid="16" value="16">16</MenuItem>
                      </SdSelect>
                    )}
                  />
                </Grid>
              </Grid>
            )
          }

          {
            [3, 4].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Create HTML Stub Links

                    <IconButton data-testid="openDialogIsStubLinks" onClick={() => handleOpenInfoDialog('isStubLinks')}>
                      <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                    </IconButton>
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Replaces source file after transfer with an HTML stub enabling user initiated retrievals</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsStubLinks" color="success" name="isStubLinks" onChange={handleEnableWarningDialog} checked={formik.values.isStubLinks} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will replace source files with HTML stubs</Typography>
                  </Box>
                  {
          formik.values.isStubLinks && (
            <>
              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                  <FormControlLabel
                    label="Enter hostname/IP address and port number to be used to create the stub URL:"
                    labelPlacement="top"
                    sx={{ ml: 0, alignItems: 'baseline' }}
                    control={(
                      <FormControl
                        sx={{ ml: '10px' }} variant="outlined" fullWidth
                      >
                        <SdInput
                          variant="outlined"
                          error={Boolean(formik.touched.stubLinkPort && (formik.errors.stubLinkPort))}
                          helperText={formik.touched.stubLinkPort && (formik.errors.stubLinkPort)}
                          spellCheck={false}
                          size="small"
                          id="count"
                          name="stubLinkPort"
                          data-testid="stubLinkPort"
                          value={formik.values.stubLinkPort}
                          onChange={formik.handleChange}
                          placeholder="<hostname:port>"
                          FormHelperTextProps={{ style: { position: 'unset', display: 'flex', alignSelf: 'end' } }}
                          InputProps={{
                            sx: { mt: '5px', pr: '0px' },
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton onClick={handleOpenHostnamePortInfo}>
                                  <InfoIcon sx={{ color: darkSecondary.main }} />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </FormControl>
              )}
                  />
                </Box>
              </FormGroup>

              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px', ml: '10px' }}>
                <FormControlLabel
                  label="Create stubs after:"
                  control={(
                    <Checkbox
                      name="isCheckedStubRetensionDays"
                      checked={formik.values.isCheckedStubRetensionDays}
                      data-testid="createStubs"
                      onChange={formik.handleChange}
                    />
  )}
                />
                <SdInput
                  disabled={formik.values.isStubLinks && !formik.values.isCheckedStubRetensionDays}
                  variant="outlined"
                  value={formik.values.stubRetensionDays}
                  data-testid="stubRetensionDays"
                  name="stubRetensionDays"
                  error={Boolean(formik.touched.stubRetensionDays && (formik.errors.stubRetensionDays || formik.values.stubRetensionDays <= 0))}
                  helperText={formik.touched.stubRetensionDays && (formik.errors.stubRetensionDays || (formik.values.isStubLinks && formik.values.isCheckedStubRetensionDays && formik.values.stubRetensionDays === 0 ? 'Must be greater than 0' : ''))}
                  onChange={formik.handleChange}
                  InputProps={{
                    endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>day(s)</InputAdornment>
                  }}
                />
              </FormGroup>
            </>
          )
        }

                </Grid>
              </Grid>
            )
          }

          {/* {
            [4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('aws') && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    AWS Data Retrievals
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the type of retrievals allowed from AWS S3 Glacier/Glacier Deep.</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column', position: 'relative' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch color="success" name="isAwsRetrieval" onChange={formik.handleChange} checked={formik.values.isAwsRetrieval} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Data retrieval options from AWS tiers</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '18px' }}>
                    <FormControlLabel
                      label="Standard"
                      disabled={!formik.values.isAwsRetrieval}
                      control={(
                        <Checkbox
                          name="awsRetrievals"
                          onChange={formik.handleChange}
                          checked={formik.values.awsRetrievals.includes('standard')}
                          value="standard"
                        />
                      )}
                    />

                    <FormControlLabel
                      label="Bulk"
                      disabled={!formik.values.isAwsRetrieval}
                      control={(
                        <Checkbox
                          name="awsRetrievals"
                          onChange={formik.handleChange}
                          checked={formik.values.awsRetrievals.includes('bulk')}
                          value="bulk"
                        />
                      )}
                    />

                    <FormControlLabel
                      label="Expedited"
                      disabled={!formik.values.isAwsRetrieval}
                      control={(
                        <Checkbox
                          name="awsRetrievals"
                          onChange={formik.handleChange}
                          checked={formik.values.awsRetrievals.includes('expedited')}
                          value="expedited"
                        />
                      )}
                    />
                  </Box>

                  {
                    Boolean(formik.touched.awsRetrievals && formik.errors.awsRetrievals) && (
                      <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                        <FormHelperText error>{formik.touched.awsRetrievals && formik.errors.awsRetrievals}</FormHelperText>
                      </Box>
                    )
                  }
                </Grid>
              </Grid>
            )
          }

          {
            [4].includes(defaultData?.workflowId) && defaultData?.sourceConfig?.toLowerCase().includes('azure') && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Azure Data Retrievals
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the type of retrievals allowed from Azure Blob Archive.</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column', position: 'relative' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch color="success" name="isAzureRetrieval" onChange={formik.handleChange} checked={formik.values.isAzureRetrieval} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Data retrieval options from AZURE tiers</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '18px' }}>
                    <FormControlLabel
                      label="Standard"
                      disabled={!formik.values.isAzureRetrieval}
                      control={(
                        <Checkbox
                          name="azureRetrievals"
                          onChange={formik.handleChange}
                          checked={formik.values.azureRetrievals.includes('standard')}
                          value="standard"
                        />
                      )}
                    />

                    <FormControlLabel
                      label="High"
                      disabled={!formik.values.isAzureRetrieval}
                      control={(
                        <Checkbox
                          name="azureRetrievals"
                          onChange={formik.handleChange}
                          checked={formik.values.azureRetrievals.includes('high')}
                          value="high"
                        />
                      )}
                    />
                  </Box>

                  {
                    Boolean(formik.touched.azureRetrievals && formik.errors.azureRetrievals) && (
                      <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                        <FormHelperText error>{formik.touched.azureRetrievals && formik.errors.azureRetrievals}</FormHelperText>
                      </Box>
                    )
                  }
                </Grid>
              </Grid>
            )
          } */}

          {
            [5, 6].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Delete Source
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Deletes each source file after it has transferred successfully</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsDeleteSource" color="success" name="isDeleteSource" onChange={handleEnableWarningDialog} checked={formik.values.isDeleteSource} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause source files to be deleted</Typography>
                  </Box>
                </Grid>
              </Grid>
            )
          }

          {
            [7, 8].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Storage Analytics
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Enable file and object analytics metrics</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsStorageAnalytics" color="success" name="isStorageAnalytics" onChange={handleEnableWarningDialog} checked={formik.values.isStorageAnalytics} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will generate file level statistics</Typography>
                  </Box>
                </Grid>
              </Grid>
            )
          }

          {
            [9].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Probe Percentage
                  </Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <FormControlLabel
                    label="Set % of files to be probed to:"
                    labelPlacement="start"
                    sx={{ ml: 0, alignItems: 'baseline' }}
                    control={(
                      <SdInput
                        data-testid="createProbePercentage"
                        id="probePercentage"
                        name="probePercentage"
                        variant="outlined"
                        placeholder="Enter a value"
                        type="number"
                        sx={{
                          width: '200px',
                          ml: '10px',
                          '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                            display: 'none',
                          },
                          '& input[type=number]': {
                            MozAppearance: 'textfield',
                          },
                        }}
                        error={Boolean(formik.touched.probePercentage && formik.errors.probePercentage)}
                        helperText={formik.touched.probePercentage && formik.errors.probePercentage}
                        onChange={formik.handleChange}
                        value={formik.values.probePercentage}
                        FormHelperTextProps={{ style: { position: 'unset' } }}
                        InputProps={{
                          endAdornment: <InputAdornment position="end"><Percent fontSize="small" /></InputAdornment>
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            )
          }
          {
            [10].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Analysis Type
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
                    Select the duplication analysis algorithm
                  </Typography>
                </Grid>

                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <DuplicationAlgorithm
                    analysisTypes={analysisTypes}
                    duplicationType={formik.values.duplicationType}
                    setDuplicationType={(e) => formik.setFieldValue('duplicationType', e)}
                    fuzzyValue={formik.values.fuzzyValue}
                    setFuzzyValue={(e) => formik.setFieldValue('fuzzyValue', e)}
                  />
                </Grid>
              </Grid>
            )
          }

          {/*
          {
            [1, 3, 4, 33].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Object Extents

                    <IconButton data-testid="openDialogIsObjectExtents" onClick={() => handleOpenInfoDialog('isObjectExtents')}>
                      <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                    </IconButton>
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Pack and compress multiple files into an object extent when transferring to the target</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsObjectExtents" color="success" name="isObjectExtents" onChange={handleEnableWarningDialog} checked={formik.values.isObjectExtents} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will turn on object extents</Typography>
                  </Box>

                  <FormControlLabel
                    label="Set the compression level to:"
                    labelPlacement="start"
                    sx={{ ml: 0, mr: 0 }}
                    disabled={!formik.values.isObjectExtents}
                    control={(
                      <SdSelect
                        data-testid="compressionLevel"
                        id="compressionLevel"
                        name="compressionLevel"
                        sx={{ width: '300px', ml: '10px' }}
                        error={Boolean(formik.touched.compressionLevel && formik.errors.compressionLevel)}
                        helperText={formik.touched.compressionLevel && formik.errors.compressionLevel}
                        onChange={formik.handleChange}
                        value={formik.values.compressionLevel || '0'}
                      >
                        {
                          Object.keys(CompressionLevelsConstant).map((key, index) => (
                            <MenuItem data-testid={`compressionLevel${index}`} key={`compression-level-${key}-index-key`} value={key}>{CompressionLevelsConstant[key]}</MenuItem>
                          ))
                        }
                      </SdSelect>
                    )}
                  />
                </Grid>
              </Grid>
            )
          }
           */}

          {
            [19].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    Verify Checksum (MD5)
                  </Typography>

                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Verifies checksum differences between source and target using MD5. Size and timestamp checks are performed by default.</Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsVerifyChecksum" color="success" name="isVerifyChecksum" onChange={formik.handleChange} checked={formik.values?.isVerifyChecksum} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will verify checksum using MD5</Typography>
                  </Box>
                </Grid>
              </Grid>
            )
          }

          {/* {
            [17].includes(defaultData?.workflowId) && (
              <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
                <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
                  <Box display="flex" gap="5px">
                    <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                      Unpack Object Extents
                    </Typography>
                  </Box>
                  <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
                    Unpack extent files after downloading
                  </Typography>
                </Grid>

                <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', mb: '18px' }}>
                    <Switch data-testid="createIsVerifyChecksum" color="success" name="isUnpackObject" onChange={handleEnableWarningDialog} checked={formik.values?.isUnpackObject} />
                    <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will unpack object extents</Typography>
                  </Box>
                </Grid>
              </Grid>
            )
          } */}

          <Grid container item xs={12} md={12} spacing={3} sx={{ mb: '20px', pb: '16px', borderBottom: `1px solid ${lightNeutral[800]}` }}>
            <Grid item xs={5} md={5} sx={{ flexDirection: 'column' }}>
              <Box display="flex" gap="5px">
                <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                  Apply Tags
                </Typography>
              </Box>
              <Typography variant="subtitle2" color="text.secondary" fontWeight="light">
                Select Tags to apply on current job
              </Typography>
            </Grid>

            <Grid item xs={7} md={7} sx={{ flexDirection: 'column' }}>
              <Box sx={{
              // maxWidth: '500px',
                width: '100%',
                minWidth: '200px' }}
              >
                <Tooltip title={formik?.values?.tags?.length > 0 ? formik?.values?.tags?.map((e) => e?.tag)?.join(', ') : ''}>
                  <Autocomplete
                    fullWidth
                    multiple
                    renderTags={() => null}
                    placeholder="Please select tag"
                    options={allTags || []}
                    getOptionLabel={(option: any) => (option?.tag ? option?.tag : option)}
                    value={formik?.values?.tags}
                    onChange={(e, newValue: any) => {
                      formik.setFieldValue('tags', newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        variant="outlined"
                        multiline={false}
                        placeholder={!formik?.values?.tags?.length && 'Select Tags'}
                        InputProps={{
                          ...params.InputProps,
                          style: {
                            whiteSpace: 'nowrap',
                            overflowX: 'auto',
                            textOverflow: 'ellipsis',
                            padding: '0px 8px'
                          },
                          startAdornment: (
                            <Typography sx={{ fontSize: '14px',
                              fontWeight: 300,
                              padding: !formik?.values?.tags?.length ? '0px' : '2.5px 4px 2.5px 6px',
                              whiteSpace: 'nowrap',
                              overflowX: 'auto',
                              // maxWidth: 'calc(100% - 70px)',
                              '&::-webkit-scrollbar': {
                                height: 0
                              },
                            }}
                            >
                              {formik?.values?.tags?.length > 1 ? `Multiple Values (${formik?.values?.tags?.length})` : formik?.values?.tags?.length > 0 && formik?.values?.tags?.map((e) => e?.tag)?.join(', ')}
                            </Typography>
                          ),
                        }}
                      />
                    )}
                  />
                </Tooltip>
              </Box>
            </Grid>
          </Grid>

          {
            [7].includes(defaultData?.workflowId) && (
            <Grid item xs={12} sx={{ flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', mb: '18px' }}>
                <Switch data-testid="aiLinkEnabled" color="success" name="aiLinkEnabled" onChange={formik.handleChange} checked={formik.values?.aiLinkEnabled} />
                <Typography variant="subtitle2" ml="18px" fontWeight="light">Enable AI Export</Typography>
              </Box>
            </Grid>

            )
          }

          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', gap: '24px' }}>
            <Button data-testid="backRecommendedOptionStep" variant="text" onClick={backStep}>Back</Button>
            <Button data-testid="submitRecommendedOptionStep" type="submit" disabled={formik.isSubmitting}>Next Step</Button>
          </Grid>
        </Grid>
      </form>

      {
        Boolean(infoMsgDialog) && (
          <ConfirmationDialog
            message={infoMsgDialog || ''}
            open={Boolean(infoMsgDialog)}
            onCancel={() => setInfoMsgDialog(() => '')}
          />
        )
      }

      {
        Boolean(enableWarningDialog?.msg) && (
          <ConfirmationDialog
            message={enableWarningDialog?.msg || ''}
            onCancel={() => setEnableWarningDialog(() => { })}
            onConfirm={handleEnableWarningCloseDialog}
            open={Boolean(enableWarningDialog?.msg)}
            cancelText="No"
            confirmText="Yes"
            cancelBtnColor="error"
            cancelVariant="contained"
            confirmBtncolor="success"
            confirmVariant="contained"
            title="Warning"
            variant="warning"
          />
        )
      }

      <ConfirmationDialog
        message={infoDialog?.msg || ''}
        onCancel={() => setInfoDialog(() => { })}
        onConfirm={() => setInfoDialog(() => { })}
        open={Boolean(infoDialog?.msg)}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Info"
        variant="info"
      />

      <ConfirmationDialog
        message="The default hostname of the server will be used by default but it can be over-ridden with this option"
        open={hostnamePortInfoOpen}
        onCancel={handleCloseHostnamePortInfo}
      />

      <ConfirmationBlockerDialog />
    </>
  );
};
