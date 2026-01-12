/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable no-nested-ternary */
import { Box, Button, CircularProgress, FormControl, FormControlLabel, FormGroup, Grid, IconButton, Radio, RadioGroup, Tooltip, Typography, Checkbox, Select, MenuItem } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { useFormik } from 'formik';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { CustomYup } from 'src/shared/utils/custom-yup';
import { StorageService } from 'src/api/storage-service';
import { darkDisabled, darkPrimary } from 'src/colors';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import * as yup from 'yup';
import { useDialog } from 'src/hooks/use-dialog';
import { useMounted } from 'src/hooks/use-mounted';
import useToast from 'src/hooks/use-toast';
import { Tape } from 'src/icons/tape';
import { SdInput } from 'src/shared/components/sd-input';
import { SdTable } from 'src/shared/components/sd-table';
import SearchIcon from '@mui/icons-material/Search';
import { ProjectContext } from 'src/contexts/project-context';
import { projectApi } from 'src/api/project';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { SdSelect } from 'src/shared/components/sd-select';

interface ITapeSelectionStep {
  defaultData?: any,
  backStep?: any;
  nextStep?: any;
  setIsSavechanges?: (id: boolean) => void;
  type? : string;
}

const handleSortData = (tapesData: any[]) => {
  // Sort the array by serial
  const sortedData = [...tapesData].sort((a, b) => {
    const serial1 = a.serial.toLowerCase();
    const serial2 = b.serial.toLowerCase();

    if (serial1 < serial2) return -1;
    if (serial1 > serial2) return 1;
    return 0;
  });

  // Find the first item with full: false
  const firstNonFullIndex = sortedData.findIndex(
    (item) => item.full === false || item.full === 'false'
  );

  let newSortedData;
  if (firstNonFullIndex >= 0) {
  // If a full: false item exists, create a new array with this item at the first index
    const firstNonFull = { ...sortedData[firstNonFullIndex], isWriteTape: true };
    newSortedData = [
      firstNonFull,
      ...sortedData.slice(0, firstNonFullIndex).map((item) => ({ ...item, isWriteTape: false })),
      ...sortedData.slice(firstNonFullIndex + 1).map((item) => ({ ...item, isWriteTape: false })),
    ];
  } else {
  // If no full: false item exists, just return the sorted array with all isWriteTape set to false
    newSortedData = sortedData.map((item) => ({ ...item, isWriteTape: false }));
  }

  return newSortedData;
};

const filterOptions = [
  { label: 'All Tapes', value: 'all' },
  { label: 'Writable Tapes Only', value: 'nonFull' },
  { label: 'Full Tapes Only', value: 'full' }
];

export const TapeSelectionStep = (props: ITapeSelectionStep) => {
  const { defaultData, backStep, nextStep, setIsSavechanges, type = 'createSide' } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [tapeList, setTapeList] = useState([]);
  const { project, setProject } = useContext(ProjectContext);
  const [initialTapeList, setInitialTapeList] = useState([]);
  const [defaultTapeList, setDefaultTapeList] = useState([]);
  const [initialRightSideData, setInitialRightSideData] = useState([]);
  const [rightSideData, setRightSideData] = useState(type === 'editside' ? [] : (defaultData?.availableTapes?.length ? defaultData?.availableTapes : []));
  const [filteredRightSideData, setFilteredRightSideData] = useState([]);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [searchedTape, setSearchedTape] = useState('');
  const [isValidate, setIsValidate] = useState(true);
  const filterTapes = {
    clientNameFilter: '',
    tapeGeneration: '',
    tapeArchiveInput: '',
    tapeFilterType: 'ALL',
    isShowVerifiedTapes: false,
    tapeFilterInput: '',
    isShowImportedTapes: ''
  };
  const [tapeInfoOpen, handleOpenTapeInfo, handleCloseTapeInfo] = useDialog();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [tapeFullWarning, handleOpenTapeFullWarning, handleCloseTapeFullWarning] = useDialog();
  const [devideIdWarning, handleOpenDeviceIdWarning, handleCloseDeviceIdWarning] = useDialog();
  const [deviceIds, setDeviceIds] = useState([]);
  const [checkDriveOption, setCheckDriveOption] = useState(project?.preferredDrive?.length > 0 || false);

  const handleTapeIdColor = (row) => {
    let color = '';
    if (row?.online === 'true') {
      color = '#27AB6E';
    } else if (row?.online === 'false') {
      color = '#BF676C';
    }
    return color;
  };

  const handleProgressColor = (row: any) => {
    const usedSpace = 100 - row?.freeSpaceInPercentage;
    if (usedSpace >= 60 && usedSpace < 80) {
      return '#D9822B';
    } if (usedSpace >= 80) {
      return '#BD3D44';
    }
    return 'primary.main';
  };

  const AccessList: GridColDef[] = [
    {
      field: 'serial',
      headerName: 'Tape Serial',
      width: 120,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { serial } = row;

        return (
          <Box display="flex" gap={1}>
            <Tooltip title="Tape" arrow>
              <Tape sx={{ minWidth: 'auto', marginTop: '3px' }} />
            </Tooltip>
            <Tooltip title={row?.online === 'true' ? 'Online' : 'Offline'} arrow>
              <Typography variant="subtitle2" fontWeight={600} noWrap sx={{ color: handleTapeIdColor(row) }}>
                {serial}
              </Typography>
            </Tooltip>
          </Box>
        );
      },
    },
    {
      field: 'tapeGeneration',
      headerName: 'Gen',
      width: 5,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { tapeGeneration } = row;

        return (
          <Tooltip title={tapeGeneration || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {tapeGeneration}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'usedSpace',
      headerName: 'Capacity',
      width: 150,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { capacity, usedSpace } = row;

        return (
          <Tooltip title={(type === 'editside' && !row?.label) ? usedSpace : capacity?.usedSpace || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {(type === 'editside' && !row?.label) ? usedSpace : capacity?.usedSpace}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'percentageUsed',
      headerName: '% Used',
      width: 70,
      minWidth: 70,
      // width: 87,
      // flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { capacity, full } = row;

        return (
          <Tooltip title={full === 'true' ? 'Tape is marked as full' : ''}>
            <Box sx={{ position: 'relative', display: 'inline-flex', marginLeft: '8px' }}>
              <CircularProgress
                variant="determinate"
                sx={{
                  color: darkDisabled?.dark,
                }}
                size={40}
                thickness={4}
                value={100}
              />
              <CircularProgress
                variant="determinate"
                value={full === 'true' ? 100 : (100 - capacity?.freeSpaceInPercentage)}
                disableShrink
                size={40}
                thickness={4}
                sx={{
                  color: full === 'true' ? 'primary.main' : handleProgressColor(capacity),
                  animationDuration: '550ms',
                  position: 'absolute',
                  left: 0,
                }}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: 'absolute',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography variant="caption" component="div" color="rgba(255, 255, 255, 0.7);">
                  {full === 'true' ? 'Full' : (100 - capacity?.freeSpaceInPercentage)}
                </Typography>
              </Box>
            </Box>
          </Tooltip>
        );
      }
    },
    {
      field: 'clientName',
      headerName: 'Data Manager',
      width: 150,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { clientName } = row;

        return (
          <Tooltip title={clientName || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {clientName}
            </Typography>
          </Tooltip>
        );
      },
    },
    {
      field: 'owner',
      headerName: 'Projects',
      width: 150,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { owner } = row;

        return (
          <Tooltip title={owner || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {owner}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const AccessListRight: GridColDef[] = [
    {
      field: 'serial',
      headerName: 'Tape Serial',
      width: 210,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { serial } = row;

        return (
          <Box display="flex" gap={1}>
            <Tooltip title="Tape" arrow>
              <Tape sx={{ minWidth: 'auto', marginTop: '3px' }} />
            </Tooltip>
            <Tooltip title={row?.online === 'true' ? 'Online' : 'Offline'} arrow>
              <Box component="span">
                <Typography component="span" variant="subtitle2" fontWeight={600} noWrap sx={{ color: handleTapeIdColor(row) }}>
                  {serial}
                </Typography>
                {(type === 'editside') && (
                <Typography component="span" variant="subtitle2" fontWeight={300} noWrap sx={{ pl: '6px' }}>
                  {row?.isWriteTape ? ' (Write Tape)' : ((row?.full === 'true' || row?.full === true) ? ' (Full)' : '')}
                </Typography>
                )}
              </Box>
            </Tooltip>
          </Box>
        );
      },
    },
    {
      field: 'usedSpace',
      headerName: 'Capacity',
      width: 250,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { capacity, usedSpace } = row;

        return (
          <Tooltip title={(type === 'editside' && !row?.label) ? usedSpace : capacity?.usedSpace || ''} arrow>
            <Typography variant="subtitle2" fontWeight={300} noWrap>
              {(type === 'editside' && !row?.label) ? usedSpace : capacity?.usedSpace}
            </Typography>
          </Tooltip>
        );
      },
    },
  ];

  const getProject = async () => {
    try {
      const result = await projectApi.getProject(project?.jobGuid); // TODO: include job guid or something
      setProject({
        id: result?.id,
        jobGuid: result?.jobGuid,
        projectPrefix: result?.projectPrefix,
        restoreJobGuid: result?.restoreJobGuid,
        isApiProject: result?.isApiProject,
        storeJobGuid: result?.storeJobGuid,
        sourceProjectName: result?.sourceProjectName,
        jobType: result?.jobType,
        jobName: result?.jobName,
        repoName: result?.repoName,
        jobOwner: result?.jobOwner,
        projectTypeId: result?.projectTypeId,
        repoGuid: result?.repoGuid,
        projectTypeName: result?.projectTypeName,
        jobEnabled: result?.jobEnabled,
        loggingEnabled: result?.loggingEnabled,
        clientmachineId: result?.clientmachineId,
        clientMachine: result?.clientMachine,
        projectFlowDescription: result?.projectFlowDescription,
        clearDetailsEnabled: result?.clearDetailsEnabled,
        sourceObjectProvider: result?.sourceObjectProvider,
        sourceProjectDisplayName: result?.sourceProjectDisplayName,
        sourceProjectStoreGuid: result?.sourceProjectStoreGuid,
        targetObjectProvider: result?.targetObjectProvider,
        indexInfo: result?.indexInfo,
        multiJobProjectType: result?.multiJobProjectType,
        targetFolder: result?.targetFolder,
        isTapePool: result?.isTapePool,
        tapePoolVale: result?.tapePoolVale,
        tapes: result?.tapes,
        dryRun: result?.dryRun,
        machineClientId: result?.machineClientId,
        preferredDrive: result?.preferredDrive
      });
      return result;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const mounted = useMounted();
  const formik = useFormik({
    initialValues: {
      tapeSelection: type === 'editside' ? (project?.isTapePool === 'false' ? 'availableTapes' : 'autoTapeSelection') : defaultData?.tapeSelection?.length ? defaultData?.tapeSelection : 'availableTapes',
      autoTapeInput: type === 'editside' ? (project?.tapePoolVale) : defaultData?.autoTapeInput,
      availableTapes: type === 'editside' ? (project?.tapes) : (defaultData?.availableTapes),
      ...(type === 'editside' && { preferredDrive: project?.preferredDrive }),
      submit: null
    },
    validationSchema: () => {
      const { tapeSelection } = formik?.values;

      return yup.object().shape({
        tapeSelection: CustomYup.stringReq,
        autoTapeInput: tapeSelection === 'autoTapeSelection' ? CustomYup.stringReq : CustomYup?.string,
        ...(type === 'editside' && { preferredDrive: checkDriveOption === true ? CustomYup.stringReq : CustomYup?.string }),
        // availableTapes: tapeSelection === 'availableTapes' ? CustomYup?.arrayReq : CustomYup?.array
      });
    },
    onSubmit: async (values, helpers) => {
      // if (values?.tapeSelection === 'autoTapeSelection') { formik.setFieldValue('availableTapes', []); } formik.setFieldValue('autoTapeSelection', '');

      const updateLtoTape = async () => {
        const availableTapes = [];
        values?.availableTapes?.map((item) => {
          availableTapes.push(Number(item?.id));
        });

        const payload = {
          repoGuid: project?.repoGuid,
          isTapePool: values?.tapeSelection === 'autoTapeSelection',
          tapePoolValue: values?.tapeSelection === 'autoTapeSelection' ? values?.autoTapeInput?.toUpperCase() : '',
          restrictTapes: (values?.tapeSelection === 'availableTapes' || type === 'editside') ? availableTapes : [],
          preferredDrive: checkDriveOption ? values?.preferredDrive : ''
        };

        try {
          const res = await projectApi.updateLtoTape(payload);
          handleToastOpen({
            status: true,
            message: res?.message
          });
          getProject();
        } catch (error) {
          console.log(error);
        }
      };

      const confirmTapeSelection = () => {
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
      };

      if (!['autoTapeSelection', 'skipTapeSelection']?.includes(values?.tapeSelection)) {
        if (!values?.availableTapes?.length) {
          handleToastOpen({
            status: false,
            message: 'Please select available tapes.',
          });
        } else if (type === 'editside') {
          updateLtoTape();
        } else {
          confirmTapeSelection();
        }
      } else if (isValidate) {
        if (type === 'editside') {
          updateLtoTape();
        } else {
          confirmTapeSelection();
        }
      }
    }
  });

  const handleAutoTapeSelection = (value) => {
    const data = value?.trim()?.toUpperCase();
    formik.setFieldValue('autoTapeInput', value?.trim());
    if (data?.length) {
      if (data?.includes(',')) {
        const temp = data?.split(',');
        const checkValidation = temp?.map((item) => (!!(item.trim().match(/^(?:[A-Za-z0-9*]{6}|(?=[A-Za-z0-9*]{0,5}\*)[A-Za-z0-9*]{1,5})$/gm))));
        setIsValidate(checkValidation?.every((e) => e === true));
      } else {
        setIsValidate(!!(data.match(/^(?:[A-Za-z0-9*]{6}|(?=[A-Za-z0-9*]{0,5}\*)[A-Za-z0-9*]{1,5})$/gm)));
      }
    }
  };

  const handleReset = () => {
    formik.setFieldValue('tapeSelection', project?.isTapePool === 'false' ? 'availableTapes' : 'autoTapeSelection');
    handleAutoTapeSelection(project?.tapePoolVale);
    formik.setFieldValue('availableTapes', project?.tapes);
    setRightSideData(initialRightSideData);
    setTapeList(defaultTapeList);
  };

  const getTapeList = async () => {
    try {
      setIsLoading(true);
      const result = await StorageService.getTapeList(filterTapes);
      if (type === 'editside') {
        const serialList = project?.tapes?.map((i) => i?.serial);
        const filtered = result?.result?.filter((item) => { if (item?.full === 'false') return item; })?.filter((item) => { if (item?.parentSerial === 'PARENTTAPE') return item; })?.filter((item) => { if (!serialList?.includes(item?.serial)) return item; });
        const filteredRightSide = result?.result?.filter((item) => { if (item?.parentSerial === 'PARENTTAPE') return item; })?.filter((item) => { if (serialList?.includes(item?.serial)) return item; });
        setTapeList(() => filtered);
        setRightSideData(handleSortData(filteredRightSide));
        setInitialRightSideData(handleSortData(filteredRightSide));
        setInitialTapeList(() => filtered);
        setDefaultTapeList(() => filtered);
      } else {
        const serialList = formik?.values?.availableTapes?.map((i) => i?.serial);
        const tapeData = result?.result?.filter((i) => i?.full === 'false')?.filter((item) => { if (item?.parentSerial === 'PARENTTAPE') return item; })?.filter((item) => { if (!serialList?.includes(item?.serial)) return item; });
        setTapeList(() => tapeData);
        setInitialTapeList(() => tapeData);
      }
      setIsLoading(false);
    } catch (error) {
      handleToastOpen({
        status: false,
        message: error?.data?.result
      });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getTapeList();
  }, [project?.tapes]);

  useMemo(() => {
    formik.setFieldValue('availableTapes', rightSideData);
  }, [rightSideData]);

  useEffect(() => {
    const serial = searchedTape?.trim().toUpperCase();
    const searchedTapeData = initialTapeList?.filter((item) => item?.serial?.includes(serial));
    if (serial?.length) {
      setTapeList(searchedTapeData);
    } else {
      setTapeList(initialTapeList);
    }
  }, [searchedTape]);

  const customTapeOverlay = () => (
    <Box display="flex" justifyContent="center" alignItems="center" height="100%">
      <Box>
        <Typography variant="body1" textAlign="center">No Tapes Available</Typography>
      </Box>
    </Box>
  );

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '390px' }}>
      <SdTable
        loading={isLoading}
        columns={isLeft ? AccessList : AccessListRight}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="serial"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        sdTableStyle={(type !== 'editside' && formik.values.tapeSelection !== 'availableTapes') && { opacity: 0.3, pointerEvents: 'none' }}
        isRowSelectable={(e) => (formik.values.tapeSelection === 'availableTapes' || (type === 'editside' && (isLeft || (!isLeft && (e?.row?.full === 'false' || e?.row?.full === false)))))}
        rowSelectionModel={isLeft ? leftSelectedData?.map((e) => e?.serial) : rightSelectedData?.map((e) => e?.serial)}
        onRowSelectionModelChange={(ids) => {
          const selectedIDs = new Set(ids);
          if (isLeft) {
            const selectedLeftRows = tapeList.filter((row) => selectedIDs.has(row.serial));
            setLeftSelectedData(selectedLeftRows);
            setRightSelectedData([]);
          } else {
            const selectedRightRows = rightSideData.filter((row) => selectedIDs.has(row.serial));
            setRightSelectedData(selectedRightRows);
            setLeftSelectedData([]);
          }
        }}
        onRowClick={(params) => {
          if (!isLeft && type === 'editside' && (params?.row?.full === 'true' || params?.row?.full === true)) {
            handleOpenTapeFullWarning();
          }
        }}
        onCellClick={(params) => {
          if (!isLeft && type === 'editside' && params?.field === '__check__' && (params?.row?.full === 'true' || params?.row?.full === true)) {
            handleOpenTapeFullWarning();
          }
        }}
        rowHeight={53}
        slots={{
          noRowsOverlay: customTapeOverlay,
        }}
      />
    </Box>
  );

  const handleAllRight = () => {
    const result = tapeList
      .map((i) => {
        if (rightSideData.find((item) => item.serial === i.serial)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    const updatedRightSideData = handleSortData([...rightSideData, ...result]);
    setRightSideData(updatedRightSideData);
    setTapeList([]);
    setInitialTapeList([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideData
      .map((i) => {
        if (tapeList.find((item) => item.serial === i.serial)) {
          return null;
        }
        return i;
      })
      .filter((i) => i?.full === 'false');

    setTapeList([...tapeList, ...result]);
    setInitialTapeList([...tapeList, ...result]);
    setRightSideData(rightSideData?.filter((e) => e?.full !== 'false'));
    setRightSelectedData([]);
  };

  const handleCheckedRight = () => {
    const result = leftSelectedData
      .map((i) => {
        if (rightSideData?.find((item) => item.serial === i.serial)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    const removeCheckedItem = tapeList.filter((i) => {
      if (leftSelectedData.find((item) => item.serial === i.serial)) {
        return false;
      }
      return true;
    });

    const updatedRightSideData = handleSortData([...rightSideData, ...result]);
    setRightSideData(updatedRightSideData);
    setTapeList(removeCheckedItem);
    setInitialTapeList(removeCheckedItem);
    setLeftSelectedData([]);
  };

  const handleCheckedLeft = () => {
    const result = rightSelectedData
      .map((i) => {
        if (tapeList.find((item) => item.serial === i.serial)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    const removeCheckedItem = rightSideData.filter((i) => {
      if (rightSelectedData.find((item) => item.serial === i.serial)) {
        return false;
      }
      return true;
    });

    setTapeList([...tapeList, ...result]);
    setInitialTapeList([...tapeList, ...result]);
    const updatedRightSideData = handleSortData(removeCheckedItem);
    setRightSideData(updatedRightSideData);
    setRightSelectedData([]);
  };

  useEffect(() => {
    if (selectedFilter === 'nonFull') {
      setFilteredRightSideData(rightSideData?.filter((e) => (e?.full === 'false' || e?.full === false)));
    } else if (selectedFilter === 'full') {
      setFilteredRightSideData(rightSideData?.filter((e) => (e?.full === 'true' || e?.full === true)));
    } else {
      setFilteredRightSideData(rightSideData);
    }
  }, [rightSideData, selectedFilter]);

  useEffect(() => {
    if (project?.clientMachine && project?.machineClientId) {
      (async () => {
        try {
          const result = await StorageService.getClientDetails(project?.machineClientId);
          if (result?.success === '1') {
            setDeviceIds(result?.result);
            // if (result?.result?.length > 0 && result?.result[0]?.isAutoLoader === 'No' && !project?.preferredDrive?.length) {
            //   formik.setFieldValue('preferredDrive', result?.result[0]?.deviceId);
            // }
            if (project?.preferredDrive?.length && !result?.result?.some((e) => e?.deviceId === project?.preferredDrive)) {
              handleOpenDeviceIdWarning();
              formik.setFieldValue('preferredDrive', '');
            }
          }
        } catch (err) {
          handleToastOpen({
            status: false,
            message: err
          });
        }
      })();
    }
  }, [project?.clientMachine, project?.machineClientId]);

  return (
    <>
      <Toast />
      <Grid
        container
        direction="row"
        justifyContent="start"
        alignItems="flex-start"
        component="form"
        onSubmit={formik.handleSubmit}
      >
        <Grid item xs={12}>
          <FormGroup sx={{ mt: type !== 'editside' && '15px', ml: '5px' }}>
            <FormControl>
              <RadioGroup
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="row-radio-buttons-group"
                value={formik.values.tapeSelection}
                onChange={(e) => {
                  formik.setFieldValue('tapeSelection', e.target.value);
                }}
              >

                {type !== 'editside' && (
                <FormControlLabel
                  value="availableTapes"
                  data-testid="availableTapes"
                  control={<Radio />}
                  label="Select Available Tapes"
                />
                )}

                <Box marginLeft={3} marginBottom="30px">
                  <Grid container>
                    <Grid item xs={7}>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          mt="15px"
                        >
                          <Typography variant="subtitle2" fontWeight="light" sx={(type !== 'editside' && formik.values.tapeSelection !== 'availableTapes') && { opacity: 0.4 }}>
                            Available Tapes:
                          </Typography>
                        </Box>
                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          mt="15px"
                          sx={{ width: '50%' }}
                        >
                          <Box
                            sx={{ width: '100%' }}
                          >
                            <SdInput
                              variant="outlined"
                              value={searchedTape.trim().toUpperCase()}
                              placeholder="Enter a tape serial number for search"
                              InputProps={{
                                startAdornment: (
                                  <SearchIcon sx={{ color: darkDisabled.contrast, mr: 1 }} />
                                )
                              }}
                              disabled={type !== 'editside' && formik.values.tapeSelection !== 'availableTapes'}
                              onChange={(e) => setSearchedTape(e.target.value)}
                            />
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid item xs={1} />
                    <Grid item xs={4}>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mt="15px"
                      >
                        <Typography variant="subtitle2" fontWeight="light" sx={type !== 'editside' && formik.values.tapeSelection !== 'availableTapes' && { opacity: 0.4 }}>
                          Tapes selected:
                        </Typography>
                        {type === 'editside' && (
                        <Box sx={(type !== 'editside' && formik.values.tapeSelection !== 'availableTapes') && { opacity: 0.4 }}>
                          <Select
                            value={selectedFilter}
                            onChange={(e) => setSelectedFilter(e?.target?.value)}
                            sx={{ width: '190px' }}
                          >
                            {filterOptions?.map((itm) => <MenuItem key={itm?.value} value={itm?.value}>{itm?.label}</MenuItem>)}
                          </Select>
                        </Box>
                        )}
                      </Box>
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: '15px' }}>
                    <Grid container>
                      <Grid
                        item
                        xs={7}
                        md={7}
                        lg={7}
                        sx={{
                          width: '100%',
                          height: '390px',
                          bgcolor: 'background.paper',
                          '&::-webkit-scrollbar': {
                            width: 0,
                          },
                          overflow: 'auto',
                          borderRadius: '4px',
                          boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                        }}
                      >
                        {customList('Choices', tapeList, true)}
                      </Grid>
                      <Grid
                        item
                        style={{
                          padding: '0px',
                          display: 'flex',
                        }}
                        xs={1}
                        md={1}
                        lg={1}
                        direction="row"
                        alignItems="center"
                      >
                        <Grid container direction="column" alignItems="center">
                          <Button
                            sx={{ my: 0.5, minWidth: '14px', border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !tapeList?.length) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !tapeList?.length) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                            variant="outlined"
                            size="small"
                            aria-label="move all right"
                            disabled={(type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !tapeList?.length)}
                            onClick={handleAllRight}
                          >
                            <KeyboardDoubleArrowRightIcon sx={{ color: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !tapeList?.length) ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                          </Button>
                          <Button
                            sx={{ my: 0.5, minWidth: '14px', border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !leftSelectedData?.length) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !leftSelectedData?.length) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                            variant="outlined"
                            size="small"
                            aria-label="move selected right"
                            disabled={(type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !leftSelectedData?.length)}
                            onClick={handleCheckedRight}
                          >
                            <KeyboardArrowRightIcon sx={{ color: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !leftSelectedData?.length) ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                          </Button>
                          <Button
                            sx={{ my: 0.5, minWidth: '14px', border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !rightSelectedData?.length) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: ((type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !rightSelectedData?.length)) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                            variant="outlined"
                            size="small"
                            aria-label="move selected left"
                            disabled={(type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !rightSelectedData?.length)}
                            onClick={handleCheckedLeft}
                          >
                            <KeyboardArrowLeftIcon sx={{ color: ((type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && !rightSelectedData?.length)) ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                          </Button>
                          <Button
                            sx={{ my: 0.5, minWidth: '14px', border: (type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && (!filteredRightSideData?.length || !filteredRightSideData?.some((e) => e?.full === 'false'))) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: ((type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && (!filteredRightSideData?.length || !filteredRightSideData?.some((e) => e?.full === 'false')))) ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                            variant="outlined"
                            size="small"
                            aria-label="move all left"
                            disabled={(type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && (!filteredRightSideData?.length || !filteredRightSideData?.some((e) => e?.full === 'false')))}
                            onClick={handleAllLeft}
                          >
                            <KeyboardDoubleArrowLeftIcon sx={{ color: ((type !== 'editside' && formik?.values?.tapeSelection !== 'availableTapes') || ((formik?.values?.tapeSelection === 'availableTapes' || type === 'editside') && (!filteredRightSideData?.length || !filteredRightSideData?.some((e) => e?.full === 'false')))) ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                          </Button>
                        </Grid>
                      </Grid>
                      <Grid
                        item
                        xs={4}
                        md={4}
                        lg={4}
                        sx={{
                          width: '100%',
                          height: '390px',
                          bgcolor: 'background.paper',
                          '&::-webkit-scrollbar': {
                            width: 0,
                          },
                          overflow: 'auto',
                          borderRadius: '4px',
                          boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                        }}
                      >
                        {customList('Choices', filteredRightSideData, false)}
                      </Grid>
                    </Grid>
                  </Box>
                </Box>

                <Box display="flex" marginBottom="30px">
                  {type === 'editside' ? (
                    <FormControlLabel
                      value="autoTapeSelection"
                      data-testid="autoTapeSelection"
                      sx={{
                        width: '300px',
                        mr: '0px',
                      }}
                      control={(
                        <Checkbox
                          checked={formik.values.tapeSelection === 'autoTapeSelection'}
                          onChange={(e) => {
                            formik.setFieldValue('tapeSelection', e?.target?.checked ? 'autoTapeSelection' : 'availableTapes');
                          }}
                        />
                      )}
                      label="Enable Auto-Tape Selection"
                    />
                  ) : (
                    <FormControlLabel
                      value="autoTapeSelection"
                      data-testid="autoTapeSelection"
                      sx={{
                        width: '300px',
                        mr: '0px',
                      }}
                      control={<Radio />}
                      label="Enable Auto-Tape Selection"
                    />
                  )}
                  <IconButton
                    sx={{ p: 0 }}
                    onClick={handleOpenTapeInfo}
                  >
                    <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
                  </IconButton>
                  <FormControl
                    fullWidth
                    variant="outlined"
                    sx={{ ml: '20px' }}
                  >
                    <SdInput
                      variant="outlined"
                      name="autoTapeInput"
                      data-testid="auto-tape-selection-editControl"
                      error={Boolean(formik.values.tapeSelection === 'autoTapeSelection' && formik.touched.autoTapeInput && (formik.errors.autoTapeInput || !isValidate))}
                      helperText={formik.values.tapeSelection === 'autoTapeSelection' && formik.touched.autoTapeInput && (formik.errors.autoTapeInput || (!isValidate ? 'Please enter valid tape expression' : ''))}
                      disabled={formik?.values?.tapeSelection !== 'autoTapeSelection'}
                      onChange={(e) => handleAutoTapeSelection(e.target.value)}
                      value={formik.values.autoTapeInput}
                      size="small"
                      placeholder="e.g. AYX*, ADC001, ADC2*1"
                      inputProps={{ style: { textTransform: 'uppercase' } }}
                    />
                  </FormControl>
                </Box>

                {
  type !== 'editside' && (
    <FormControlLabel
      value="skipTapeSelection"
      data-testid="skipTapeSelection"
      control={<Radio />}
      label="Skip Tape Assignment (e.g. Archive is for import or migration)"
    />
  )
}

                {(type === 'editside') && (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <FormControlLabel
                      value="checkDriveOption"
                      data-testid="checkDriveOption"
                      sx={{
                        width: '300px',
                        mr: '0px',
                      }}
                      control={(
                        <Checkbox
                          checked={checkDriveOption}
                          onChange={(e) => {
                            setCheckDriveOption(e?.target?.checked);
                            if (!e?.target?.checked) {
                              formik.setFieldValue('preferredDrive', '');
                            }
                          }}
                          disabled={!deviceIds?.length || deviceIds[0]?.isAutoLoader !== 'No'}
                        />
                      )}
                      label="Enable Preferred Drive"
                    />
                    <FormControl
                      fullWidth
                      variant="outlined"
                      sx={{ ml: '40px' }}
                    >
                      <SdSelect
                        placeholder="Select Preferred Drive"
                        id="preferredDrive"
                        name="preferredDrive"
                        disabled={!checkDriveOption || !deviceIds?.length || deviceIds[0]?.isAutoLoader !== 'No'}
                        onBlur={formik.handleBlur}
                        onChange={(e: any) => {
                          formik.setFieldValue('preferredDrive', e.target.value);
                        }}
                        value={deviceIds?.length > 0 ? formik.values.preferredDrive : 'No device'}
                        width="100%"
                        error={Boolean(checkDriveOption && formik?.touched?.preferredDrive && formik?.errors?.preferredDrive)}
                        helperText={checkDriveOption && formik?.touched?.preferredDrive && formik?.errors?.preferredDrive}
                      >
                        {
                          deviceIds?.map((itm, index) => (
                            <MenuItem data-testid={`machineItem${index}`} key={itm?.deviceId} value={itm?.deviceId}>
                              {itm?.deviceId}
                            </MenuItem>
                          ))
                        }
                      </SdSelect>
                    </FormControl>
                  </Box>
                )}
              </RadioGroup>
            </FormControl>
          </FormGroup>
        </Grid>

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', mt: '24px', gap: '24px' }}>
          <Button data-testid="backTapeSelectionStep" variant="text" onClick={type === 'editside' ? handleReset : backStep}>{type === 'editside' ? 'Reset' : 'Back'}</Button>
          <Button data-testid="submitTapeSelectionStep" type="submit" disabled={formik.isSubmitting}>
            {type === 'editside' ? 'Save' : 'Next Step'}
          </Button>
        </Grid>
      </Grid>

      <ConfirmationDialog
        message="This allows for a policy to be specified by which the next free tape will be automatically selected for you. This rule can be specified via filters and multiple comma separated filters can be added e.g. AYX40*, AYX41* will cause the system to look for any unassigned free tape that matches either of the mentioned tape serial rules. The first tape will be picked as the next tape where data is written."
        open={tapeInfoOpen}
        onCancel={handleCloseTapeInfo}
      />

      <ConfirmationDialog
        title="Warning"
        variant="warning"
        message="You cannot unassign full tapes."
        open={tapeFullWarning}
        onCancel={handleCloseTapeFullWarning}
        onConfirm={handleCloseTapeFullWarning}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
      />

      <ConfirmationDialog
        title="Warning"
        variant="warning"
        message="Your preferred drive no longer exists. Please select a different device."
        open={devideIdWarning}
        onCancel={handleCloseDeviceIdWarning}
        onConfirm={handleCloseDeviceIdWarning}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
      />
    </>
  );
};
