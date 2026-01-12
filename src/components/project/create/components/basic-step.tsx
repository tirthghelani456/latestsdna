/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/jsx-no-duplicate-props */
/* eslint-disable no-nested-ternary */
import { Box, Button, Checkbox, CircularProgress, Dialog, DialogContent, Grid, IconButton, InputAdornment, ListSubheader, MenuItem, TextField, Typography } from '@material-ui/core';
import Tooltip from '@mui/material/Tooltip';
import { useFormik } from 'formik';
import { useMounted } from 'src/hooks/use-mounted';
import { SdInput } from 'src/shared/components/sd-input';
import { useNavigate } from 'react-router-dom';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { clientApi } from 'src/api/client';
import { useState, useEffect, useMemo } from 'react';
import { Client } from 'src/types/client';
import { projectApi } from 'src/api/project';
import * as yup from 'yup';
import { CloudService } from 'src/api/cloud-service';
import { CloudConfig } from 'src/types/cloud-config';
import { CloudBucket } from 'src/types/cloud-bucket';
import { SdSelect } from 'src/shared/components/sd-select';
import useToast from 'src/hooks/use-toast';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { StorageService } from 'src/api/storage-service';
import { AutocompleteField } from 'src/components/autocomplete-field';
import { darkDisabled, darkInfo, darkPrimary, lightNeutral } from 'src/colors';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { AddEditObjectConfigDialog } from 'src/components/storage/object-config/add-edit-object-config-dialog';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { SdTable } from 'src/shared/components/sd-table';
import { Search } from '@material-ui/icons';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { getLabel } from 'src/shared/utils/commonFunctions';

interface IBasicStep {
  defaultData: any,
  nextStep: any;
  setIsSavechanges?: (id: boolean) => void;
  setIsBlackPearlBucketSelection?: (id: boolean) => void
}

export const BasicStep = (props: IBasicStep) => {
  const isAdmin = !!localStorage.getItem('userRole').toLowerCase().includes('admin');
  const navigate = useNavigate();
  const { defaultData, nextStep, setIsSavechanges, setIsBlackPearlBucketSelection } = props;
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();
  const [last, setLast] = useState('');
  const [openEditTargetFolder, setOpenEditTargetFolder] = useState<boolean>(false);
  const [clientMachinesState, setClientMachinesState] = useState<Client[]>([]);
  const [cloudConfigsState, setCloudConfigsState] = useState<CloudConfig[]>([]);
  const [cloudConfigsTargetState, setCloudConfigsTargetState] = useState<CloudConfig[]>([]);
  const [cloudBucketsState, setCloudBucketsState] = useState<CloudBucket[]>([]);
  const [sourceProjectsState, setSourceProjectsState] = useState<any[]>([]);
  const [userGroupsState, setUserGroupsState] = useState({} as any);
  const [targetBucketList, setTargetBucketList] = useState([]);
  const [noConfigDialog, setNoConfigDialog] = useState(false);
  const [isObjconfigOpen, setIsObjconfigOpen] = useState(false);
  const [isReload, setIsReload] = useState(false);
  const [isGuideOpen, setIsGuidOpen] = useState(false);
  const [width, setWidth] = useState(1050);
  const [height, setHeight] = useState(625);
  const [wanBaseDir, setWanBaseDir] = useState({
    loading: false,
    data: null
  });
  const localMachineUser = JSON.parse(localStorage.getItem('localMachineUser'));
  const [cloudConfigProvider, setCloudConfigProvider] = useState(defaultData?.configPrvoider);
  const [ltoConfig, setLtoConfig] = useState(defaultData?.ltoConfig);
  const [frameIoProjectId, setFrameIoProjectId] = useState(defaultData?.frameIoProjectId);
  const [targetFrameIoProjectId, setTargetFrameIoProjectId] = useState(defaultData?.targetFrameIoProjectId);
  const [evolutionProject, setEvolutionProject] = useState<any>([]);
  const [targetConfigProvider, setTargetConfigProvider] = useState(defaultData?.targetConfigProvider);
  const [isShow, setIsShow] = useState(true);
  const [sourceBucketsLoading, setSourceBucketsLoading] = useState(false);
  const [targetBucketsLoading, setTargetBucketsLoading] = useState(false);
  const [leftTableSearchedData, setLeftTableSearchedData] = useState('');
  const [rightTableSearchedData, setRightTableSearchedData] = useState('');
  const [leftTableData, setLeftTableData] = useState([]);
  const [rightTableData, setRightTableData] = useState([]);
  const [defaultLeftTableData, setDefaultLeftTableData] = useState([]);
  const [defaultRightTableData, setDefaultRightTableData] = useState(defaultData?.sourceProject || []);
  const [rightSelected, setRightSelected] = useState([]);
  const [leftSelected, setLeftSelected] = useState([]);

  const isMultipleBlackPearlBuckets = [10, 14].includes(defaultData?.projectTypeId) && ['blackpearl']?.includes(cloudConfigProvider);
  const isMultipleAltoBuckets = [10, 14].includes(defaultData?.projectTypeId) && ['alto']?.includes(cloudConfigProvider);

  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      jobName: defaultData?.jobName || '',
      dataManager: defaultData?.dataManager || '',
      dnaFabricOwner: defaultData?.dnaFabricOwner || '',
      localMachineUser: defaultData?.localMachineUser || (localStorage.getItem('userRole') === 'SDNA_AdminUser' ? 'root' : (localMachineUser ? ((localMachineUser?.user === localStorage.getItem('userName') ? localMachineUser?.localMachine : '')) : '')),
      sourceConfig: '',
      sourceBucket: '',
      targetConfig: '',
      targetBucket: '',
      sourceProject: defaultData?.sourceProject || [10, 16]?.includes(defaultData?.workflowId) ? defaultData?.sourceProject || [] : '',
      ...([34, 35, 36, 37, 41, 42]?.includes(defaultData?.workflowId) && { browseTargetFolder: defaultData?.browseTargetFolder || '' }),
      selectedConfigId: defaultData?.selectedConfigId || '',
      frameIoProjectId: defaultData?.frameIoProjectId || '',
      ltoConfig: defaultData?.ltoConfig || '',
      evolutionProject: defaultData?.evolutionProject || '',
      targetConfigProvider: defaultData?.targetConfigProvider || '',
      targetFrameIoProjectId: defaultData?.targetFrameIoProjectId || '',
      sourceBucketId: defaultData?.sourceBucketId || '',
      targetBucketId: defaultData?.targetBucketId || '',
      submit: null,
    },
    validationSchema: yup.object().shape({
      jobName: CustomYup.jobNameReq,
      dataManager: CustomYup.objectReq,
      dnaFabricOwner: CustomYup.stringReq,
      localMachineUser: CustomYup.stringReq,
      sourceConfig: [2, 4, 6, 8, 12, 14, 17, 20, 21, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) ? CustomYup.stringReq : CustomYup.string,
      sourceBucket: [2, 4, 6, 8, 12, 14, 17, 20, 21, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) ? (
        (([2, 4, 6, 8, 17, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) && (['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider) || ['sdna-rest-api']?.includes(ltoConfig))) || isMultipleBlackPearlBuckets || isMultipleAltoBuckets) ? CustomYup.string : CustomYup.stringReq
      ) : CustomYup.string,
      ...([34, 35, 36, 37, 41, 42]?.includes(defaultData?.workflowId) && { browseTargetFolder: CustomYup.stringReq, }),
      sourceProject: [24, 25, 32].includes(defaultData?.workflowId) ? CustomYup.objectReq : [10, 16].includes(defaultData?.workflowId) ? CustomYup.arrayReq : CustomYup.object,
      targetConfig: [23, 45].includes(defaultData?.workflowId) ? CustomYup.stringReq : CustomYup.string,
      targetBucket: [23, 45].includes(defaultData?.workflowId) && (!targetConfigProvider || ['blackpearl', 'diva', 'archiware', 'alto']?.includes(targetConfigProvider)) ? CustomYup.stringReq : CustomYup.string,
      evolutionProject: ([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ltoConfig?.length) ? CustomYup.stringReq : CustomYup.string,
    }),
    validate: (values) => {
      const errors = {} as any;

      if (values.jobName) {
        const isExist = sourceProjectsState?.find((val: any) => val?.projectName?.toLowerCase() === values.jobName.toLowerCase());

        if (isExist) {
          errors.jobName = 'Job name already exists';
        }
      }

      return errors;
    },
    onSubmit: async (values, helpers) => {
      if ((defaultData?.workflowId === 23 || defaultData?.workflowId === 45) && (!targetConfigProvider && !cloudConfigProvider) ? (values.sourceBucket !== values.targetBucket) : ([23, 45]?.includes(defaultData?.workflowId) ? cloudConfigProvider !== targetConfigProvider : true)) {
        try {
          const reqBody = { ...values, configPrvoider: cloudConfigProvider, } as any;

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
    },
  });

  useEffect(() => {
    if (defaultData?.sourceConfig) {
      formik.setFieldValue('sourceConfig', defaultData?.sourceConfig);
    }

    if (defaultData?.targetConfig) {
      formik.setFieldValue('targetConfig', defaultData?.targetConfig);
    }

    if (defaultData?.sourceBucket && defaultData?.sourceConfig) {
      formik.setFieldValue('sourceBucket', defaultData?.sourceBucket);
      formik.setFieldValue('sourceBucketId', defaultData?.sourceBucketId);
    } else {
      formik.setFieldValue('sourceBucket', '');
      formik.setFieldValue('sourceBucketId', '');
      setCloudBucketsState([]);
    }

    if (defaultData?.targetBucket && defaultData?.targetConfig) {
      formik.setFieldValue('targetBucket', defaultData?.targetBucket);
      formik.setFieldValue('targetBucketId', defaultData?.targetBucketId);
    } else {
      formik.setFieldValue('targetBucket', '');
      formik.setFieldValue('targetBucketId', '');
      setTargetBucketList(() => []);
    }
  }, [defaultData]);

  const AccessList: GridColDef[] = [
    {
      field: 'projectName',
      headerName: 'Source project',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { projectName } = row;

        return (
          <Tooltip title={projectName || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {projectName}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const hideBucket = () => {
    if ([2, 4, 6, 8, 17, 31, 34, 36, 41].includes(defaultData?.workflowId) && (['filecatalyst', 'frameio', 'atempo']?.includes(cloudConfigProvider) || ltoConfig)) {
      setIsShow(false);
    } else if (isMultipleBlackPearlBuckets) {
      setIsShow(false);
    } else if (isMultipleAltoBuckets) {
      setIsShow(false);
    } else if ([23, 45]?.includes(defaultData?.workflowId) && (['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider))) {
      setIsShow(false);
    } else {
      setIsShow(true);
    }
  };

  useEffect(() => {
    hideBucket();
  }, [defaultData, formik.values.sourceConfig, cloudConfigProvider, ltoConfig]);

  useMemo(() => {
    if ([34, 36, 41]?.includes(defaultData?.workflowId) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider)) formik.setFieldValue('browseTargetFolder', `${defaultData.sourceConfig}:${defaultData?.sourceBucket}/`);
    // && formik.values.sourceBucket
  }, [defaultData]);

  const getClientMachines = async () => {
    let filteredDataManager = [];
    try {
      setClientMachinesState(() => null);
      const result = await clientApi.getClients(defaultData?.projectTypeId);
      if (mounted.current) {
        // setClientMachinesState(() => (result?.length > 0 ? result : []));
        if ([33, 38, 39, 43]?.includes(defaultData?.workflowId)) {
          filteredDataManager = result.filter((item: any) => item?.clienttype === 'EVO');
          setClientMachinesState(() => (filteredDataManager?.length > 0 ? filteredDataManager : []));
        } else {
          filteredDataManager = result.filter((item: any) => item?.clienttype !== 'EVO');
          setClientMachinesState(() => (filteredDataManager?.length > 0 ? filteredDataManager : []));
        }
      }
      const connectedDataManagers = filteredDataManager?.filter((e) => e?.connected === 'true');
      if (result?.length > 0 && connectedDataManagers?.length > 0 && !formik.values.dataManager) {
        formik.setFieldValue('dataManager', { clientid: connectedDataManagers[0]?.clientid, opersystem: connectedDataManagers[0]?.opersystem, clientguid: connectedDataManagers[0]?.clientguid, clientdesc: connectedDataManagers[0]?.clientdesc });
      }
    } catch (err) {
      console.error(err);
      if (mounted.current) setClientMachinesState(() => []);
    }
  };

  const getUserGroups = async () => {
    try {
      setUserGroupsState(() => null);
      const result = await projectApi.userGroups();
      if (mounted.current) setUserGroupsState(() => ((result?.users || result?.groups) ? result : []));
    } catch (err) {
      console.error(err);
      if (mounted.current) setUserGroupsState(() => []);
    }
  };

  const getCloudConfigProvidersList = async () => {
    const configProvider = [20, 21].includes(defaultData?.workflowId) ? 'WAN' : ([24, 25, 32].includes(defaultData?.workflowId) ? 'AvidEOD' : '');
    try {
      setCloudConfigsState(() => null);
      const result = await projectApi.getConfigProviderList(configProvider);
      if ([20, 21, 24, 25, 32].includes(defaultData?.workflowId) && result.length === 0) {
        setNoConfigDialog(true);
      }
      if (mounted.current) {
        setCloudConfigsState(() => (result?.length > 0 ? result : []));
      }
    } catch (err) {
      console.error(err);
      if (mounted.current) {
        setCloudConfigsState(() => []);
      }
    }
  };

  const getCloudConfigs = async () => {
    let configList = [];
    let targetConfigList = [];
    const type = (defaultData?.projectTypeId === 14 || defaultData?.projectTypeId === 16 || defaultData?.projectTypeId === 29) ? 'source' : defaultData?.projectTypeId === 12 ? 'target' : '';
    const projectTypeId = defaultData?.projectTypeId === 14 ? '14' : defaultData?.projectTypeId === 12 ? '12' : defaultData?.projectTypeId === 16 ? '16' : defaultData?.projectTypeId === 29 ? '29' : '';
    try {
      setCloudConfigsState(() => null);
      const result = await StorageService.getObjectConfigsList(type, projectTypeId);
      if ([2, 4, 6, 8, 12, 14, 17, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) && result.length === 0) {
        setNoConfigDialog(true);
      }

      if ([17, 23, 31, 45].includes(defaultData?.workflowId)) {
        configList = result?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'sdna-rest-api' && i?.provider !== 'archiware');
      } else if ([8].includes(defaultData?.workflowId)) {
        configList = result?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'sdna-rest-api');
      } else {
        configList = result?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'archiware');
      }

      if (mounted.current) {
        setCloudConfigsState(() => (configList?.length > 0 ? configList : []));
      }
      if ([23, 45].includes(defaultData?.workflowId)) {
        setCloudConfigsTargetState(() => null);
        const data = await StorageService.getObjectConfigsList('target', '29');
        if ([17, 23, 31, 45].includes(defaultData?.workflowId)) {
          targetConfigList = data?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'sdna-rest-api' && i?.provider !== 'archiware');
        } else if ([8].includes(defaultData?.workflowId)) {
          targetConfigList = data?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'sdna-rest-api');
        } else {
          targetConfigList = data?.filter((i) => i?.provider !== 'wan' && i?.provider !== 'avideod' && i?.provider !== 'archiware');
        }
        if (mounted.current) {
          setCloudConfigsTargetState(() => (targetConfigList?.length > 0 ? configList : []));
        }
      }
    } catch (err) {
      console.error(err);
      if (mounted.current) {
        setCloudConfigsState(() => []);
        setCloudConfigsTargetState(() => []);
      }
    }
  };

  const getEvolutionProjects = async () => {
    try {
      const res = await projectApi?.getEvolutionProjects(formik.values.sourceConfig, formik.values.dataManager?.clientguid);
      if (res?.success !== '0') {
        setEvolutionProject(res);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getCloudBuckets = async () => {
    setSourceBucketsLoading(true);
    try {
      // setCloudBucketsState(() => null);
      const result = await CloudService.getBuckets(formik.values.dataManager?.clientguid, last === 'target' ? formik.values.targetConfig : formik.values.sourceConfig);
      if (result?.length > 0 && mounted.current) {
        setCloudBucketsState(() => result?.filter((i) => i?.provider !== 'archiware'));
      } else {
        handleToastOpen({
          status: false,
          message: 'Could not get Remote Buckets with this config.'
        });
        setCloudBucketsState(() => []);
      }
    } catch (err) {
      console.error(err);
      if (mounted.current) {
        handleToastOpen({
          status: false,
          message: 'Could not get Remote Buckets with this config.'
        });
        setCloudBucketsState(() => []);
      }
    } finally {
      setSourceBucketsLoading(false);
    }
  };

  const getSourceProjects = async () => {
    try {
      setSourceProjectsState(() => null);
      setLeftTableData(() => null);
      let projects = await projectApi.getCollectionProject('false');

      if (mounted.current) {
        projects = projects.sort((a: any, b: any) => (a.projectName < b.projectName ? -1 : 1));
        setSourceProjectsState(() => projects?.filter((e) => ![5, 6, 17, 33, 34, 35, 38, 39, 40, 50].includes(e?.projectTypeId) && e?.projectName));
        setLeftTableData(() => projects?.filter((e) => ![5, 6, 17, 33, 34, 35, 38, 39, 40, 50].includes(e?.projectTypeId) && e?.projectName));
        setDefaultLeftTableData(() => projects?.filter((e) => ![5, 6, 17, 33, 34, 35, 38, 39, 40, 50].includes(e?.projectTypeId) && e?.projectName));
      }
    } catch (err) {
      console.error(err);
      if (mounted.current) {
        setSourceProjectsState(() => []);
        setLeftTableData(() => []);
        setDefaultLeftTableData(() => []);
      }
    }
  };

  const dataManagerOnChange = (e: any) => {
    formik.setFieldValue('sourceConfig', '');
    formik.setFieldValue('sourceBucket', '');
    formik.setFieldValue('sourceBucketId', '');
    formik.setFieldValue('dataManager', JSON.parse(e?.target?.value));
  };

  useEffect(() => {
    getClientMachines();
    getUserGroups();

    getSourceProjects();
  }, []);

  useEffect(() => {
    if ([20, 21, 24, 25, 32].includes(defaultData?.workflowId)) {
      getCloudConfigProvidersList();
    } else {
      getCloudConfigs();
    }
  }, []);
  // Call for reload  // isReload
  useEffect(() => {
    if (isReload) {
      getCloudConfigs();
    }
  }, [isReload]);

  useEffect(() => {
    if (formik?.values?.sourceConfig && [20, 21].includes(defaultData?.workflowId)) {
      (async () => {
        try {
          setWanBaseDir((prev) => ({ ...prev, loading: true }));
          const projects = await StorageService.loadSelectedConfig(formik?.values?.sourceConfig, formik?.values?.selectedConfigId, 'default_path');
          setWanBaseDir({ loading: false, data: projects?.remotConfig });
          formik?.setFieldValue('sourceBucket', projects?.remotConfig?.defaultPath);
        } catch (err) {
          console.error(err);
          setWanBaseDir({ loading: false, data: {} });
        }
      })();
    }
  }, [formik?.values?.sourceConfig]);

  useEffect(() => {
    if (formik.values.dataManager?.clientguid && (formik.values.sourceConfig || formik.values.targetConfig) && [2, 4, 6, 8, 12, 14, 17, 31, 34, 36, 41].includes(defaultData?.workflowId)) {
      // if (!([2, 4, 6, 8, 17, 34, 23, 36].includes(defaultData?.workflowId) && ([23]?.includes(defaultData?.workflowId) ? (last === 'target' ? targetConfigProvider?.length : cloudConfigProvider?.length) : (cloudConfigProvider?.length || ltoConfig?.length)))) {
      //   getCloudBuckets();
      // }
      if (!([2, 4, 6, 8, 17, 31, 34, 36, 41].includes(defaultData?.workflowId) && (['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider) || ltoConfig?.length)) && !isMultipleBlackPearlBuckets && !isMultipleAltoBuckets) {
        getCloudBuckets();
      }

      if ([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ltoConfig?.length) {
        getEvolutionProjects();
      }
    }
    // if (!formik?.values?.sourceConfig?.length) {
    //   formik.setFieldValue('sourceBucket', '');
    //   setCloudBucketsState([]);
    // }
    // if (!formik?.values?.targetConfig?.length) {
    //   formik.setFieldValue('targetBucket', '');
    //   setTargetBucketList(() => []);
    // }
  }, [formik.values.dataManager?.clientguid, formik.values.sourceConfig, formik.values.targetConfig]);

  const getObjectBuckets = async (config, type) => {
    if (type === 'target') {
      setTargetBucketsLoading(true);
    } else {
      setSourceBucketsLoading(true);
    }
    try {
      const result = await CloudService.getBuckets(formik.values.dataManager?.clientguid, config);
      if (result?.length > 0 && mounted.current) {
        if (type === 'target') {
          setTargetBucketList(() => result);
        } else {
          setCloudBucketsState(() => result);
        }
      } else {
        handleToastOpen({
          status: false,
          message: 'Could not get Remote Buckets with this config.'
        });
        setCloudBucketsState(() => []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSourceBucketsLoading(false);
      setTargetBucketsLoading(false);
    }
  };

  useEffect(() => {
    if (formik.values.dataManager?.clientguid && formik.values.sourceConfig && ([23, 45]?.includes(defaultData?.workflowId) && (!['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider)))) {
      getObjectBuckets(formik.values.sourceConfig, 'source');
    }
  }, [formik.values.dataManager?.clientguid, formik.values.sourceConfig, cloudConfigProvider]);

  useEffect(() => {
    if (formik.values.dataManager?.clientguid && formik.values.targetConfig && ([23, 45]?.includes(defaultData?.workflowId) && (!['frameio', 'filecatalyst', 'atempo']?.includes(targetConfigProvider)))) {
      getObjectBuckets(formik.values.targetConfig, 'target');
    }
  }, [formik.values.dataManager?.clientguid, formik.values.targetConfig, targetConfigProvider]);

  useEffect(() => {
    if (defaultData?.jobName !== formik?.values?.jobName) {
      setIsSavechanges(true);
    } else if (defaultData?.dataManager?.clientdesc !== formik?.values?.dataManager?.clientdesc) {
      setIsSavechanges(true);
    } else if (defaultData?.dnaFabricOwner !== formik?.values?.dnaFabricOwner) {
      setIsSavechanges(true);
    } else if (defaultData?.localMachineUser !== formik?.values?.localMachineUser) {
      setIsSavechanges(true);
    } else if (defaultData?.browseTargetFolder !== formik?.values?.browseTargetFolder) {
      setIsSavechanges(true);
    } else if (defaultData?.sourceConfig !== formik?.values?.sourceConfig) {
      setIsSavechanges(true);
    } else if (defaultData?.sourceBucket !== formik?.values?.sourceBucket) {
      setIsSavechanges(true);
    } else if (defaultData?.targetConfig !== formik?.values?.targetConfig) {
      setIsSavechanges(true);
    } else if (defaultData?.targetBucket !== formik?.values?.targetBucket) {
      setIsSavechanges(true);
    } else if (defaultData?.sourceProject !== formik?.values?.sourceProject) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [formik?.values, defaultData]);

  useEffect(() => {
    if (formik?.values?.sourceConfig?.length && formik?.values?.sourceConfig !== formik?.initialValues?.sourceConfig && last === 'source') {
      formik.setFieldValue('sourceBucket', '');
      formik.setFieldValue('sourceBucketId', '');
      setCloudBucketsState(() => []);
    }
    if (formik?.values?.targetConfig?.length && formik?.values?.targetConfig !== formik?.initialValues?.targetConfig && last === 'target') {
      formik.setFieldValue('targetBucket', '');
      formik.setFieldValue('targetBucketId', '');
      setTargetBucketList(() => []);
    }
  }, [formik?.values?.sourceConfig, formik?.initialValues?.sourceConfig, formik?.values?.targetConfig, formik?.initialValues?.targetConfig]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: Boolean(formik?.values?.jobName) });

  const getLicensedStatus = (machine) => {
    if (machine?.licenseProjectDetails?.apiResult?.success === '1') {
      if (!machine?.licenseProjectDetails?.isProjectLicensed) {
        return 'This data manager is not licensed for this project type. Contact your admin for support.';
      }
      // return null;
    } if (machine?.licenseProjectDetails?.apiResult?.success === '0') {
      return 'Client machine is not connected.';
    }
    // return null;
  };

  useEffect(() => {
    if (isMultipleBlackPearlBuckets || isMultipleAltoBuckets) {
      setIsBlackPearlBucketSelection(true);
    } else {
      setIsBlackPearlBucketSelection(false);
    }
  }, [isMultipleBlackPearlBuckets, isMultipleAltoBuckets]);

  useEffect(() => {
    if (leftTableSearchedData?.length) {
      const leftSideData = defaultLeftTableData?.filter((item) => item?.projectName?.toLowerCase()?.includes(leftTableSearchedData?.toLowerCase()));
      setLeftTableData(leftSideData);
    } else if (defaultLeftTableData?.length) {
      setLeftTableData(defaultLeftTableData);
    } else {
      setLeftTableData([]);
    }
  }, [leftTableSearchedData, defaultLeftTableData]);

  useEffect(() => {
    if (rightTableSearchedData?.length) {
      const rightSideData = defaultRightTableData?.filter((item) => item?.projectName?.toLowerCase()?.includes(rightTableSearchedData?.toLowerCase()));
      setRightTableData(rightSideData);
    } else {
      setRightTableData(defaultRightTableData);
    }
  }, [rightTableSearchedData, defaultRightTableData]);

  const handleCheck = async (value, position) => {
    if (value?.length) {
      if (position === 'left') {
        setLeftSelected([...value?.map((item) => item?.archiveId)]);
      } else {
        setRightSelected([...value?.map((item) => item?.archiveId)]);
      }
    } else if (position === 'left') {
      setLeftSelected([]);
    } else {
      setRightSelected([]);
    }
  };

  const customList = (items: any, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
      <SdTable
        loading={leftTableData === null}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="archiveId"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        onRowSelectionModelChange={(ids) => {
          const dataVal = sourceProjectsState.filter((item) => ids.includes(item?.archiveId));
          if (isLeft) {
            handleCheck(dataVal?.length ? dataVal : [], 'left');
          } else {
            handleCheck(dataVal?.length ? dataVal : [], 'right');
          }
        }}
      />
    </Box>
  );

  const handleMoveToRight = () => {
    setLeftSelected([]);
    setRightTableSearchedData('');
    const data = defaultLeftTableData?.filter((e) => leftSelected?.includes(e?.archiveId));
    setDefaultRightTableData([...defaultRightTableData, ...data]); // here
    formik.setFieldValue('sourceProject', [...defaultRightTableData, ...data].map((p) => ({ projectName: p.projectName, archiveId: p.archiveId })));
    setDefaultLeftTableData(defaultLeftTableData?.filter((e) => !leftSelected?.includes(e?.archiveId)));
  };

  const handleMoveToLeft = () => {
    setRightSelected([]);
    setLeftTableSearchedData('');
    const data = defaultRightTableData?.filter((e) => rightSelected?.includes(e?.archiveId));
    setDefaultLeftTableData([...defaultLeftTableData, ...data]);
    if (defaultRightTableData?.length > 0) {
      formik.setFieldValue('sourceProject', defaultRightTableData?.filter((e) => !rightSelected?.includes(e?.archiveId)));
    } else {
      formik.setFieldValue('sourceProject', []);
    }
    setDefaultRightTableData(defaultRightTableData?.filter((e) => !rightSelected?.includes(e?.archiveId)));
  };

  return (
    <>
      <Grid
        container
        direction="row"
        justifyContent="start"
        alignItems="flex-start"
        component="form"
        onSubmit={formik.handleSubmit}
      >
        <Grid container item alignItems="flex-start" xs={12} lg={10} spacing={3}>
          <Grid item xs={[17, 19, 20, 21, 32, 33, 24, 25, 23, 22, 34, 36, 41, 42, 43, 45].includes(defaultData?.workflowId) ? 6 : 12} md={[17, 19, 20, 21, 32, 33, 23, 24, 25, 22, 34, 36, 41, 42, 43, 45].includes(defaultData?.workflowId) ? 6 : 12}>
            <SdInput
              label="Job Name"
              placeholder="Type in the Job Name"
              data-testid="createJobName"
              id="jobName"
              name="jobName"
              variant="outlined"
              error={Boolean(formik.touched.jobName && formik.errors.jobName)}
              helperText={formik.touched.jobName && formik.errors.jobName}
              onChange={formik.handleChange}
              value={formik.values.jobName}
              FormHelperTextProps={{ style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse' } }}
            />
          </Grid>

          <Grid item xs={[17, 19, 20, 21, 32, 33, 24, 25, 23, 22, 34, 36, 41, 42, 43, 45].includes(defaultData?.workflowId) ? 6 : 12} md={[17, 19, 20, 21, 32, 33, 24, 25, 23, 22, 34, 36, 41, 42, 43, 45].includes(defaultData?.workflowId) ? 6 : 12}>
            <SdSelect
              label="Data Manager"
              placeholder="Select the data manager where this job will run"
              data-testid="createDataManager"
              id="dataManager"
              name="dataManager"
              error={Boolean(formik.touched.dataManager && formik.errors.dataManager)}
              helperText={formik.touched.dataManager && formik.errors.dataManager}
              isLoading={clientMachinesState === null}
              onChange={(e) => {
                const values: any = e.target.value;
                const data: any = clientMachinesState?.find((item) => item?.clientguid === JSON.parse(values)?.clientguid);
                if (data?.clienttype !== 'EVO') {
                  const res = getLicensedStatus(data);
                  if (!res?.length) {
                    dataManagerOnChange(e);
                  }
                } else {
                  dataManagerOnChange(e);
                }
              }}
              value={formik.values.dataManager ? JSON.stringify(formik.values.dataManager) : ''}
            >
              {
  clientMachinesState?.map((machine:any, index) => {
    if (machine?.clienttype === 'EVO') {
      return (
        <MenuItem
          data-testid={`machineItem${index}`}
          key={machine?.clientguid}
          value={JSON.stringify({
            clientid: machine?.clientid,
            opersystem: machine?.opersystem,
            clientguid: machine?.clientguid,
            clientdesc: machine?.clientdesc,
          })}
        >
          {machine?.clientdesc}
        </MenuItem>
      );
    }
    return (
      <MenuItem
        data-testid={`machineItem${index}`}
        key={machine?.clientguid}
        sx={{
          color: getLicensedStatus(machine) ? darkDisabled.contrast : darkInfo?.contrast,
          ':hover': {
            backgroundColor: getLicensedStatus(machine) && 'transparent',
          },
        }}
        value={JSON.stringify({
          clientid: machine?.clientid,
          opersystem: machine?.opersystem,
          clientguid: machine?.clientguid,
          clientdesc: machine?.clientdesc,
        })}
      >
        <Tooltip title={getLicensedStatus(machine) || null} placement="bottom-start">
          <Box width="100%">
            {machine?.clientdesc}
          </Box>
        </Tooltip>
      </MenuItem>
    );
  })
}

              {/* {
                clientMachinesState?.map((machine, index) => {
                  machine?.clienttype !== 'EVO' ? (
                    <MenuItem data-testid={`machineItem${index}`} key={machine?.clientguid} value={JSON.stringify({ clientid: machine?.clientid, opersystem: machine?.opersystem, clientguid: machine?.clientguid, clientdesc: machine?.clientdesc })}>
                      {machine?.clientdesc}
                    </MenuItem>
                  ) : (
                    <>
                      <MenuItem
                        data-testid={`machineItem${index}`} key={machine?.clientguid}
                        sx={{
                          color: getLicensedStatus(machine) ? darkDisabled.contrast : darkInfo?.contrast,
                          ':hover': {
                            backgroundColor: getLicensedStatus(machine) && 'transparent'
                          }
                        }}
                        value={JSON.stringify({ clientid: machine?.clientid, opersystem: machine?.opersystem, clientguid: machine?.clientguid, clientdesc: machine?.clientdesc })}
                      >
                        <Tooltip
                          title={getLicensedStatus(machine) || null}
                          placement="bottom-start"
                        >
                          <Box width="100%">
                            {machine?.clientdesc}
                          </Box>
                        </Tooltip>
                      </MenuItem>
                    </>
                  );
                })
              } */}
            </SdSelect>
          </Grid>

          <Grid item xs={6} md={6}>
            <SdSelect
              label="DNAfabric Owner"
              placeholder="Please select DNAfabric owner"
              data-testid="createDnaFabricOwner"
              id="dnaFabricOwner"
              name="dnaFabricOwner"
              error={Boolean(formik.touched.dnaFabricOwner && formik.errors.dnaFabricOwner)}
              helperText={formik.touched.dnaFabricOwner && formik.errors.dnaFabricOwner}
              isLoading={userGroupsState === null}
              onChange={formik.handleChange}
              value={formik.values.dnaFabricOwner}
            >
              {
                (userGroupsState?.users?.length > 0) && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px'
                  }}
                  >
                    Users
                  </ListSubheader>
                )
              }
              {
                userGroupsState?.users?.map((user: any, index) => (
                  <MenuItem data-testid={`userOwner${index}`} key={user.username} value={user.username} sx={{ paddingLeft: '30px', fontWeight: 300 }}>
                    {user.username}
                  </MenuItem>
                ))
              }

              {
                (userGroupsState?.groups?.length > 0) && (
                  <ListSubheader sx={{
                    opacity: 1,
                    color: 'rgba(126, 127, 134, 0.85)',
                    lineHeight: '30px'
                  }}
                  >
                    Groups
                  </ListSubheader>
                )
              }
              {
                userGroupsState?.groups?.map((group: any, index) => (
                  <MenuItem data-testid={`groupOwner${index}`} key={group.groupname} value={group.groupname} sx={{ paddingLeft: '30px', fontWeight: 300 }}>
                    {group.groupname}
                  </MenuItem>
                ))
              }
            </SdSelect>
          </Grid>

          <Grid item xs={6} md={6}>
            <SdInput
              label="Local Machine User"
              placeholder="Please enter local machine user"
              data-testid="createLocalMachineUser"
              id="localMachineUser"
              name="localMachineUser"
              variant="outlined"
              error={Boolean(formik.touched.localMachineUser && formik.errors.localMachineUser)}
              helperText={formik.touched.localMachineUser && formik.errors.localMachineUser}
              onChange={formik.handleChange}
              value={formik.values.localMachineUser}
            />
          </Grid>

          {
            [2, 4, 6, 8, 12, 14, 17, 23, 31, 34, 36, 41, 45].includes(defaultData?.workflowId) && (
              <>
                <Grid item xs={(![23, 45]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider)) || isMultipleBlackPearlBuckets || isMultipleAltoBuckets ? 12 : 6} md={(![23, 45]?.includes(defaultData?.workflowId) && ['frameio', 'filecatalyst', 'atempo']?.includes(cloudConfigProvider)) || isMultipleBlackPearlBuckets || isMultipleAltoBuckets ? 12 : 6}>
                  <AutocompleteField
                    data-testid="createCloudConfig"
                    placeholder="Select the remote config where this job will run"
                    options={cloudConfigsState || []}
                    getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                    value={formik?.values?.sourceConfig || null}
                    onChange={(event, newValue: any) => {
                      const newName = newValue?.name || '';
                      if (newName?.length) {
                        formik.setFieldValue('sourceConfig', newName);
                        setLast('source');

                        if (['filecatalyst', 'frameio']?.includes(newValue?.provider)) {
                          if (['frameio']?.includes(newValue?.provider)) {
                            setFrameIoProjectId(newValue?.frameio_project_id);
                            formik.setFieldValue('frameIoProjectId', newValue?.frameio_project_id);
                          } else {
                            setFrameIoProjectId('');
                            formik.setFieldValue('frameIoProjectId', '');
                          }
                          setCloudConfigProvider(newValue?.provider);
                          setLtoConfig('');
                          formik.setFieldValue('ltoConfig', '');
                          formik.setFieldValue('evolutionProject', '');
                        } else {
                          if (['sdna-rest-api']?.includes(newValue?.provider)) {
                            setLtoConfig(newValue?.provider);
                            formik.setFieldValue('ltoConfig', newValue?.provider);
                            if ([34, 36, 41]?.includes(defaultData?.workflowId)) {
                              formik.setFieldValue('browseTargetFolder', `${newName}:/`);
                            } else {
                              formik.setFieldValue('browseTargetFolder', '');
                            }
                            setCloudConfigProvider('');
                          } else if (['blackpearl', 'diva', 'archiware', 'atempo', 'alto']?.includes(newValue?.provider)) {
                            setCloudConfigProvider(newValue?.provider);
                            setLtoConfig('');
                            formik.setFieldValue('ltoConfig', '');
                            if ([34, 36, 41]?.includes(defaultData?.workflowId)) formik.setFieldValue('browseTargetFolder', `${newName}:/`);
                            if ([10, 14].includes(defaultData?.projectTypeId) && ['blackpearl', 'alto']?.includes(newValue?.provider)) { formik.setFieldValue('sourceBucket', ''); }
                          } else {
                            setLtoConfig('');
                            formik.setFieldValue('evolutionProject', '');
                            formik.setFieldValue('ltoConfig', '');
                            setCloudConfigProvider('');
                          }
                          setFrameIoProjectId('');
                          formik.setFieldValue('frameIoProjectId', '');
                        }
                        if ([34, 36, 41]?.includes(defaultData?.workflowId) && !['sdna-rest-api', 'blackpearl', 'diva', 'archiware', 'alto']?.includes(newValue?.provider)) {
                          formik.setFieldValue('browseTargetFolder', '');
                        }
                      } else {
                        formik.setFieldValue('sourceConfig', newName);
                        formik.setFieldValue('sourceBucket', '');
                        formik.setFieldValue('sourceBucketId', '');
                      }
                    }}
                    isLoading={cloudConfigsState === null}
                    label={[8, 14, 17, 23, 31, 45].includes(defaultData?.workflowId) ? 'Source Remote Config' : 'Target Remote Config'}
                    error={Boolean(formik.touched.sourceConfig && formik.errors.sourceConfig) || (formik.touched.sourceConfig && cloudConfigProvider?.length > 0 && (cloudConfigProvider === targetConfigProvider && (!isShow || (['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider && targetConfigProvider)))))}
                    helperText={(formik.touched.sourceConfig && formik.errors.sourceConfig) || ((formik.touched.sourceConfig && cloudConfigProvider?.length > 0 && (cloudConfigProvider === targetConfigProvider && (!isShow || (['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider && targetConfigProvider))))) && 'Source Config cannot be the same as the Target Config')}
                  />
                </Grid>

                {
                  [23, 45].includes(defaultData?.workflowId) && (
                    <Grid item xs={6} md={6}>
                      <AutocompleteField
                        data-testid="createTargetConfig"
                        placeholder="Select the remote config where this job will run"
                        options={cloudConfigsTargetState || []}
                        getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                        value={formik?.values?.targetConfig || null}
                        onChange={(event, newValue: any) => {
                          const newName = newValue?.name || '';
                          if (newName?.length) {
                            formik.setFieldValue('targetConfig', newName);
                            setLast('target');
                            if (['frameio', 'filecatalyst']?.includes(newValue?.provider)) {
                              setTargetConfigProvider(newValue?.provider);
                              setTargetFrameIoProjectId(newValue?.frameio_project_id);
                              formik.setFieldValue('targetFrameIoProjectId', newValue?.frameio_project_id);
                              formik.setFieldValue('targetConfigProvider', newValue?.provider);
                            } else if (['blackpearl', 'diva', 'archiware', 'atempo', 'alto']?.includes(newValue?.provider)) {
                              setTargetConfigProvider(newValue?.provider);
                              formik.setFieldValue('targetConfigProvider', newValue?.provider);
                            } else {
                              setTargetFrameIoProjectId('');
                              setTargetConfigProvider('');
                              formik.setFieldValue('targetFrameIoProjectId', '');
                              formik.setFieldValue('targetConfigProvider', '');
                            }
                          } else {
                            formik.setFieldValue('targetConfig', newName);
                            formik.setFieldValue('targetBucket', '');
                            formik.setFieldValue('targetBucketId', '');
                          }
                        }}
                        isLoading={cloudConfigsTargetState === null}
                        label="Target Remote Config"
                        error={Boolean(formik.touched.targetConfig && formik.errors.targetConfig) || (formik.touched.targetConfig && (cloudConfigProvider === targetConfigProvider && (!isShow || (['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider && targetConfigProvider)))))}
                        helperText={(formik.touched.targetConfig && formik.errors.targetConfig) || ((formik.touched.targetConfig && (cloudConfigProvider === targetConfigProvider && (!isShow || (['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider && targetConfigProvider))))) && 'Target Config cannot be the same as the Source Config')}
                      />
                    </Grid>
                  )
                }
                {
                 isShow && (
                   <>
                     <Grid item xs={6} md={6}>
                       <AutocompleteField
                        //  renderTags={() => null}
                        //  multiple={isMultipleBlackPearlBuckets ? true : undefined}
                         data-testid="createCloudBucket"
                         placeholder="Select the remote bucket where this job will run"
                         options={cloudBucketsState || []}
                         getOptionLabel={(option: any) => (option?.name ? option?.name?.includes('#SDNA#') ? getLabel(option?.name) : option?.name : option)}
                         value={formik?.values?.sourceBucket?.includes('#SDNA#') ? getLabel(formik?.values?.sourceBucket) : formik?.values?.sourceBucket || null}
                         onChange={(event, newValue: any) => {
                           //  if (isMultipleBlackPearlBuckets) {
                           //    // Handle multiple selections
                           //    const selectedNames = newValue?.map((e) => e?.name)?.filter((e) => e) || [];
                           //    const newName = selectedNames.join('|');
                           //    formik.setFieldValue('sourceBucket', newName);
                           //  } else {
                           const newName = newValue?.name || '';
                           formik.setFieldValue('sourceBucket', newName);
                           if (newValue?.id) {
                             formik.setFieldValue('sourceBucketId', newValue?.id);
                           }
                           if ([34, 36, 41]?.includes(defaultData?.workflowId) && ['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider)) {
                             formik.setFieldValue('browseTargetFolder', `${formik.values.sourceConfig}:${newName}/`);
                           }
                         }}
                         isLoading={sourceBucketsLoading}
                         label={[8, 14, 17, 23, 31, 45].includes(defaultData?.workflowId) ? 'Source Remote Bucket' : 'Target Remote Bucket'}
                         error={Boolean(formik.touched.sourceBucket && formik.errors.sourceBucket) || Boolean(formik.values.sourceBucket?.length && (formik?.values?.sourceConfig === formik?.values?.targetConfig && formik.values?.sourceBucket === formik.values?.targetBucket))}
                         helperText={(formik.values.sourceConfig === '' && 'Please select a remote config first')
                      || (formik?.values?.sourceBucket
                        && (formik?.values?.sourceConfig === formik?.values?.targetConfig && formik.values?.sourceBucket === formik.values?.targetBucket)
                          && 'Source Bucket cannot be the same as the Target Bucket') || (formik.touched.sourceBucket && formik.errors.sourceBucket)}
                        //  renderInput={(params) => (
                        //    <TextField
                        //      {...params}
                        //      variant="outlined"
                        //      placeholder={!(isMultipleBlackPearlBuckets && formik?.values?.sourceBucket?.length > 0) ? 'Select the remote bucket where this job will run' : undefined}
                        //      InputProps={{
                        //        ...params.InputProps,
                        //        startAdornment: (
                        //          <Typography sx={{ fontSize: '14px', fontWeight: 300, padding: (isMultipleBlackPearlBuckets && formik?.values?.sourceBucket?.length > 0) && '2.5px 4px 2.5px 6px' }}>
                        //            {(isMultipleBlackPearlBuckets && formik?.values?.sourceBucket?.length > 0) ? formik?.values?.sourceBucket?.split('|')?.join(', ') : ''}
                        //          </Typography>
                        //        ),
                        //      }}
                        //    />
                        //  )}
                        //  renderOption={(prop, option: any) => (
                        //    <MenuItem value={option?.name} key={option?.name} selected={formik?.values?.sourceBucket?.split('|')?.includes(option?.name)} {...prop}>
                        //      {isMultipleBlackPearlBuckets && <Checkbox size="small" checked={formik?.values?.sourceBucket?.split('|')?.includes(option?.name)} sx={{ padding: '5px 9px 5px 0px' }} />}
                        //      {option?.name}
                        //    </MenuItem>
                        //  )}
                       />
                     </Grid>
                   </>
                 )
                }
                {
                  [23, 45].includes(defaultData?.workflowId) && (!['filecatalyst', 'frameio', 'atempo']?.includes(targetConfigProvider)) && (
                    <Grid item xs={6} md={6}>
                      <AutocompleteField
                        data-testid="createTargetBucket"
                        placeholder="Select the remote bucket where this job will run"
                        options={(targetBucketList) || []}
                        getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                        value={formik?.values?.targetBucket || null}
                        onChange={(event, newValue: any) => {
                          const newName = newValue?.name || '';
                          formik.setFieldValue('targetBucket', newName);
                          if (newValue?.id) {
                            formik.setFieldValue('targetBucketId', newValue?.id);
                          }
                        }}
                        isLoading={targetBucketsLoading}
                        label="Target Remote Bucket"
                        error={Boolean(formik.touched.targetBucket && formik.errors.targetBucket) || Boolean(formik.values?.targetBucket
                          && (formik?.values?.sourceConfig === formik?.values?.targetConfig && formik.values?.sourceBucket === formik.values?.targetBucket))}
                        helperText={(formik.values.targetConfig === '' && 'Please select a remote config first')
                          || (formik.values?.targetBucket
                            && (formik?.values?.sourceConfig === formik?.values?.targetConfig && formik.values?.sourceBucket === formik.values?.targetBucket)
                            && 'Target Bucket cannot be the same as the Source Bucket') || (formik.touched.targetBucket && formik.errors.targetBucket)}
                      />
                    </Grid>
                  )
                }
                {
                  ([2, 4, 6, 34, 36, 41]?.includes(defaultData?.workflowId) && ltoConfig) && (
                    <Grid item xs={6} md={6}>
                      <AutocompleteField
                        data-testid="evolutionProject"
                        placeholder="Select the evolution project where this job will run"
                        options={(evolutionProject) || []}
                        getOptionLabel={(option: any) => (option || '')}
                        value={formik?.values?.evolutionProject || null}
                        onChange={(event, newValue: any) => {
                          const newName = newValue || '';
                          formik.setFieldValue('evolutionProject', newName);
                        }}
                        // isLoading={targetBucketList === null}
                        label="Evolution Project"
                        error={Boolean(formik.touched.evolutionProject && formik.errors.evolutionProject)}
                        helperText={formik.touched.evolutionProject && formik.errors.evolutionProject}
                      />
                    </Grid>
                  )
                }
              </>
            )
          }
          {
                  [34, 35, 36, 37, 41, 42]?.includes(defaultData?.workflowId) && !['sdna-rest-api']?.includes(ltoConfig) && !['blackpearl', 'diva', 'archiware', 'alto']?.includes(cloudConfigProvider) && (
                    <Grid item xs={12} md={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
                        <Box sx={{ width: '100%' }}>
                          <SdInput
                            label="Target Location"
                            placeholder="Select a target location"
                            data-testid="browseTargetFolder"
                            id="browseTargetFolder"
                            name="browseTargetFolder"
                            variant="outlined"
                            value={formik?.values?.browseTargetFolder}
                            onChange={formik.handleChange}
                            InputProps={{
                              readOnly: !!['sdna-rest-api']?.includes(ltoConfig)
                            }}
                            FormHelperTextProps={{ style: { position: 'unset', display: 'flex', flexDirection: 'row-reverse' } }}
                            error={Boolean(formik.touched.browseTargetFolder && formik.errors.browseTargetFolder)}
                            helperText={formik.touched.browseTargetFolder && formik.errors.browseTargetFolder}
                            disabled={!!([34, 36, 41]?.includes(defaultData?.workflowId) && !['sdna-rest-api']?.includes(ltoConfig) && !cloudConfigProvider?.length && !formik?.values?.sourceBucket?.length && !formik?.values?.evolutionProject?.length)}
                          />
                        </Box>
                        <Box display="flex" alignItems="end">
                          <Button variant="outlined" size="medium" disabled={!!([34, 36, 41]?.includes(defaultData?.workflowId) && !cloudConfigProvider?.length && !formik?.values?.sourceBucket?.length && !formik?.values?.evolutionProject?.length)} onClick={() => setOpenEditTargetFolder(true)}>Browse</Button>
                        </Box>
                      </Box>
                    </Grid>
                  )
                }

          {/* {
            [16].includes(defaultData?.workflowId) && (
              <Grid item xs={6} md={6}>
                <AutocompleteField
                  data-testid="createSourceProject"
                  placeholder="Select the source project"
                  options={sourceProjectsState || []}
                  getOptionLabel={(option: any) => option?.projectName}
                  value={formik.values.sourceProject || null}
                  onChange={(event, newValue) => {
                    formik.setFieldValue('sourceProject', newValue);
                  }}
                  isLoading={sourceProjectsState === null}
                  label="Source Project"
                  error={Boolean(formik.touched.sourceProject && formik.errors.sourceProject)}
                  helperText={formik.touched.sourceProject && formik.errors.sourceProject}
                />
              </Grid>
            )
          } */}

          {[10, 16].includes(defaultData?.workflowId) && (
            <>
              <Grid item container md={12} xs={12} justifyContent="space-between" alignItems="center">
                <Grid item xs={5} sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', }}>
                  <Typography paddingLeft="5px">All Source Project:</Typography>
                  <SdInput
                    variant="outlined"
                    autoFocus={false}
                    value={leftTableSearchedData || ''}
                    onChange={(e) => setLeftTableSearchedData(e?.target?.value)}
                    size="small"
                    sx={{
                      marginTop: '21px',
                    }}
                    InputProps={{
                      sx: {
                        height: '36px',
                        '& input::placeholder': {
                          fontSize: '16px',
                          fontWeight: '400',
                        },
                        paddingRight: '0px',
                      },
                      endAdornment: (<InputAdornment position="start"><Search /></InputAdornment>),
                    }}
                  />
                </Grid>
                <Grid item style={{ padding: '0px', }} xs={2} />
                <Grid
                  item xs={5} sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}
                >
                  <Typography paddingLeft="5px">Assigned Source Project:</Typography>
                  <SdInput
                    variant="outlined"
                    autoFocus={false}
                    value={rightTableSearchedData || ''}
                    onChange={(e) => setRightTableSearchedData(e?.target?.value)}
                    size="small"
                    sx={{
                      marginTop: '21px',
                    }}
                    InputProps={{
                      sx: {
                        height: '36px',
                        '& input::placeholder': {
                          fontSize: '16px',
                          fontWeight: '400',
                        },
                        paddingRight: '0px',
                      },
                      endAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
              <Grid item container justifyContent="space-between" alignItems="center">
                <Grid
                  item
                  xs={5}
                  sx={{
                    width: '100%',

                    height: '420px',
                    bgcolor: 'background.paper',
                    '&::-webkit-scrollbar': {
                      width: 0,
                    },
                    overflow: 'auto',
                    borderRadius: '4px',
                    boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                  }}
                >
                  {customList(leftTableData, true)}
                </Grid>
                <Grid item style={{ padding: '0px', }} xs={2}>
                  <Grid container direction="column" alignItems="center">
                    <Button
                      disabled={!leftSelected?.length}
                      sx={{ my: 0.5, minWidth: '14px', border: !leftSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: !leftSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                      variant="outlined"
                      size="small"
                      onClick={handleMoveToRight}
                      aria-label="move all right"
                    >
                      <KeyboardArrowRightIcon sx={{ color: !leftSelected?.length ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                    </Button>
                    <Button
                      disabled={!rightSelected?.length}
                      sx={{ my: 0.5, minWidth: '14px', border: !rightSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: !rightSelected?.length ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                      variant="outlined"
                      size="small"
                      onClick={handleMoveToLeft}
                      aria-label="move all left"
                    >
                      <KeyboardArrowLeftIcon sx={{ color: !rightSelected?.length ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                    </Button>
                  </Grid>
                </Grid>
                <Grid
                  item xs={5}
                  sx={{ width: '100%',
                    height: '420px',
                    bgcolor: 'background.paper',
                    '&::-webkit-scrollbar': { width: 0 },
                    overflow: 'auto',
                    borderRadius: '4px',
                    boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                  }}
                >
                  {customList(rightTableData, false)}
                </Grid>
              </Grid>
              {(formik.touched.sourceProject && formik.errors.sourceProject) && (
                <Typography sx={{ width: '100%', display: 'flex', justifyContent: 'end', fontSize: '13px', fontWeight: '200', color: '#F44336', paddingLeft: '24px' }}>
                  Please select at least one source project.
                </Typography>
              )}
            </>
          )}

          {
            [24, 25, 32].includes(defaultData?.workflowId) && (
              <Grid item xs={12} md={12}>
                <AutocompleteField
                  data-testid="createTargetConfig"
                  placeholder="Select the config where this job will run"
                  options={cloudConfigsState || []}
                  getOptionLabel={(option: any) => option?.name}
                  value={formik.values.sourceProject || null}
                  onChange={(event, newValue) => {
                    formik.setFieldValue('sourceProject', newValue);
                  }}
                  isLoading={cloudConfigsState === null}
                  label="Target Config"
                  error={Boolean(formik.touched.sourceProject && formik.errors.sourceProject)}
                  helperText={formik.touched.sourceProject && formik.errors.sourceProject}
                />
              </Grid>
            )
          }

          {
            [20, 21].includes(defaultData?.workflowId) && (
              <>
                <Grid item xs={6} md={6}>
                  <AutocompleteField
                    data-testid="createWanConfig"
                    placeholder="Select the WAN config where this job will run"
                    options={cloudConfigsState || []}
                    getOptionLabel={(option: any) => (option?.name ? option?.name : option)}
                    value={formik?.values?.sourceConfig || null}
                    onChange={(event, newValue: any) => {
                      const newName = newValue?.name || '';
                      const newId = newValue?.id || '';
                      formik.setFieldValue('sourceConfig', newName);
                      formik.setFieldValue('selectedConfigId', newId);
                    }}
                    isLoading={cloudConfigsState === null}
                    label={[21].includes(defaultData?.workflowId) ? 'Source WAN Config' : 'Target WAN Config'}
                    error={Boolean(formik.touched.sourceConfig && formik.errors.sourceConfig)}
                    helperText={formik.touched.sourceConfig && formik.errors.sourceConfig}
                  />
                </Grid>

                <Grid item xs={6} md={6}>
                  <SdInput
                    // disabled
                    label={[21].includes(defaultData?.workflowId) ? 'Source WAN Base Directory' : 'Target WAN Base Directory'}
                    // placeholder="Please enter the WAN directory base path"
                    data-testid="createWanBaseDir"
                    id="createWanBaseDir"
                    name="createWanBaseDir"
                    variant="outlined"
                    // error={Boolean(formik.touched.sourceBucket && formik.errors.sourceBucket)}
                    helperText={(formik.values.sourceConfig === '' && 'Please select a WAN config')}
                    // onChange={(e) => formik.setFieldValue('sourceBucket', e?.target?.value)}
                    // value={wanBaseDir?.data?.defaultPath || ''}
                    value={formik?.values?.sourceBucket || null}
                    InputProps={{
                      endAdornment: (
                        <>
                          {wanBaseDir?.loading ? <CircularProgress sx={{ color: darkPrimary?.main }} size={20} /> : ''}
                        </>
                      ),
                      readOnly: true
                    }}
                    inputProps={{
                      style: {
                        color: lightNeutral[500]
                      }
                    }}
                  />
                </Grid>
              </>
            )
          }
        </Grid>

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', mt: '24px' }}>
          <Button data-testid="submitBasicStep" type="submit" disabled={formik.isSubmitting}>Next Step</Button>
        </Grid>
      </Grid>

      {/* TARGET FOLDERS */}
      {openEditTargetFolder && (
      <FolderSelectSingle
        targetValue={formik?.values?.browseTargetFolder}
        pathParts={[]}
        jobOwner={[35, 37]?.includes(defaultData?.workflowId) ? formik.values.dataManager?.clientdesc : defaultData?.dnaFabricOwner}
        clientMachine={formik.values.dataManager?.clientguid}
        sourceConfig={
                  [34, 36, 41].includes(defaultData?.workflowId)
                    ? formik?.values?.sourceConfig
                    : ''
                }
        sourceBucket={
                  [34, 36, 41].includes(defaultData?.workflowId)
                    ? formik?.values?.sourceBucket
                    : ''
                }
        onSubmit={(newFolder: string) => {
          setOpenEditTargetFolder(false);
          formik.setFieldValue('browseTargetFolder', newFolder);
        }}
        frameIoProjectId={frameIoProjectId}
        configType={cloudConfigProvider}
                // sourcePathList={foldersState?.data?.sourceFolders}
        foldersPath="/"
        open={openEditTargetFolder}
        onClose={() => setOpenEditTargetFolder(() => false)}
      />
      )}

      <ConfirmationDialog
        message={isAdmin ? 'There are no providers or configs available for the workflow you are attempting to create. Please click on "Add Remote Config" to create a configuration.' : 'You do not have any Remote Config connected. Contact your Admin to proceed. '}
        open={noConfigDialog}
        confirmText={isAdmin ? 'Add Remote Config' : ''}
        cancelText={isAdmin ? 'Cancel' : 'Ok'}
        onConfirm={() => {
          setNoConfigDialog(false);
          setIsObjconfigOpen(true);
        }}
        onCancel={() => {
          setNoConfigDialog(false);
          navigate('/dashboard/projects/create');
        }}
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Warning"
        variant="error"
      />

      {isObjconfigOpen && (
      <AddEditObjectConfigDialog
        setIsGuideOpen={setIsGuidOpen}
        isGuideOpen={isGuideOpen}
        isOpen={isObjconfigOpen}
        handleClose={() => {
          setIsObjconfigOpen(false);
          setIsReload(true);
        }}
        handleToastOpen={handleToastOpen}
        handleToastClose={handleToastClose}
      />
      )}

      <Toast />

      <ConfirmationBlockerDialog />
    </>
  );
};
