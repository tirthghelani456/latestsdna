/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable guard-for-in */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
import { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  ButtonGroup,
  Chip,
  IconButton,
  MenuItem,
  Popover,
  Tooltip,
  styled,
} from '@material-ui/core';
import { Filter as FilterIcon } from 'src/icons/filter';
import { lightNeutral, darkSecondary } from 'src/colors';
import { useFilters } from 'src/hooks/use-filters';
import ClearIcon from '@mui/icons-material/Clear';
import { LockedCollection } from 'src/icons/locked-collection';
import { UnlockedCollection } from 'src/icons/unlocked-collection';
import DoNotDisturbIcon from '@mui/icons-material/DoNotDisturb';
// import { VerificationIcon } from 'src/icons/verification';
import SecurityIcon from '@mui/icons-material/Security';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import SaveIcon from '@mui/icons-material/Save';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { usePopover } from 'src/hooks/use-popover';
import { projectApi } from 'src/api/project';
import { Checkbox, Menu, Typography } from '@mui/material';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import { SdInput } from 'src/shared/components/sd-input';
import { Edit, Search } from '@material-ui/icons';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { ManageTagsIcon } from 'src/icons/manage-tags-icon';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { Refresh } from '@mui/icons-material';
import { InfoIcon } from 'src/icons/infoIcon';
import type { Filter } from '../../types/filter';
import {
  containsOperator,
  endsWithOperator,
  equalOperator,
  failed,
  greaterThanOperator,
  isAfterOperator,
  isBeforeOperator,
  // isBlankOperator,
  // isPresentOperator,
  lessThanOperator,
  notContainsOperator,
  notEqualOperator,
  startsWithOperator,
  success,
  warning,
  disabledStatus,
  neverStarted,
} from '../../shared/utils/filter-operators';
import { BulkActionsMenu } from '../bulk-actions-menu';
import { Query } from '../query';
import { FilterDialog } from '../filter-dialog';
import { Retrieve as RetrieveIcon } from '../../icons/retrieve';
import { Store as StoreIcon } from '../../icons/store';
import { Duplicate as DuplicateIcon } from '../../icons/duplicate-menuIcon';
// import { Prob as ProbIcon } from '../../icons/prob';
import { Index as IndexIcon } from '../../icons/index-icon';
import { EditCollection } from './edit-collection';
import { ConfirmationDialog } from '../confirmation-dialog';
import { AutocompleteField } from '../autocomplete-field';
import TagsDialog from './tags-dialog';
import { useMounted } from '../../hooks/use-mounted';

interface ProjectsFilterProps {
  disabled: boolean;
  filters?: Array<{ property: string; value: string; operator: string }>;
  onFiltersApply: (newFilters: Filter[], type?: boolean) => void;
  onFiltersClear: () => void;
  onQueryChange: (newQuery: string) => void;
  query: string;
  selectedProjects: string[];
  statusView: string;
  onJobTypeChange?: (value: any) => void;
  jobType?: string;
  collection?: string;
  onCollectionChange?: (value: string) => void;
  projectSelectionForCollection?: number[];
  collectionOption?: Array<{ groupId: number; groupName: string; singleMode: boolean }>;
  setRowSelected?: (id: boolean) => void;
  setIsUpdateCollection?: (id: boolean) => void;
  setIsJobStatusUpdated?: (id: boolean) => void;
  analysisType?: string;
  editMode?: any;
  setEditMode?: any;
  handleToastOpen?: (result?: any) => void;
  handleToastClose?: () => void;
  projectsList?: object[];
  onTagChange?: (id?: any, value?: any) => void;
  setTagsUpdate?: (val?: any) => void;
  jobTags?: any;
  setRefresh?: (val?: any) => void;
  setRowSelectionModel?: React.Dispatch<React.SetStateAction<string[]>>;
  exportSelection?: string[];
  setExportSelection?: React.Dispatch<React.SetStateAction<string[]>>;
  selectedRecords?: any[];
  setSelectedRecords?: React.Dispatch<React.SetStateAction<any[]>>;
}

const StyledBadge = styled(Box)(
  () => ({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '11px',
    color: darkSecondary.contrast,
    height: '25px',
    width: '25px',
    borderRadius: '50%',
    backgroundColor: darkSecondary.main,
  })
);

const filterProperties = [
  {
    label: 'Job Name',
    name: 'jobName',
    type: 'string',
  },
  // {
  //   label: 'Job Type',
  //   name: 'archiveType',
  //   type: 'string',
  // },
  {
    label: 'Last Run',
    name: 'date',
    type: 'date',
  },
  {
    label: 'Status',
    name: 'status',
    type: 'string',
  },
  {
    label: 'Job Owner',
    name: 'jobOwner',
    type: 'string',
  },
  {
    label: 'Data Manager',
    name: 'clientMachine',
    type: 'string',
  },
  {
    label: 'Collection',
    name: 'repoGroup',
    type: 'string',
  },
  {
    label: 'Flow Description',
    name: 'flowDescription',
    type: 'string'
  },
  {
    label: 'Workflow',
    name: 'workflow',
    type: 'string'
  },
  {
    label: 'Priority',
    name: 'priority',
    type: 'string'
  }
];

const filterActiveProperties = [
  {
    label: 'Job Name',
    name: 'archiveName',
    type: 'string',
  },
  {
    label: 'Status',
    name: 'status',
    type: 'string',
  },
  {
    label: 'Job Owner',
    name: 'jobOwner',
    type: 'string',
  },
  {
    label: 'Data Manager',
    name: 'clientMachine',
    type: 'string',
  },
  {
    label: '# Files Scanned',
    name: 'scanned',
    type: 'number',
  },
  {
    label: 'Duration',
    name: 'date',
    type: 'date',
  },
  {
    label: 'Allocated Streams',
    name: 'numStreams',
    type: 'number',
  },
  {
    label: 'Completion %',
    name: 'completion',
    type: 'number',
  },
  {
    label: 'Priority',
    name: 'priority',
    type: 'string',
  },
];

const filterFailureProperties = [
  {
    label: 'Job Name',
    name: 'archiveName',
    type: 'string',
  },
  {
    label: 'Status',
    name: 'status',
    type: 'string',
  },
  {
    label: 'Job Owner',
    name: 'jobOwner',
    type: 'string',
  },
  {
    label: 'Data Manager',
    name: 'clientMachine',
    type: 'string',
  },
  {
    label: 'Last Run',
    name: 'date',
    type: 'date',
  },
  {
    label: 'Description',
    name: 'errorDescription',
    type: 'string',
  },
  {
    label: 'Logs',
    name: 'jobLogging',
    type: 'boolean',
  },
];

const jobTypeOption = [
  // { icon: <div />, label: 'All Jobs' },
  {
    icon: (
      <RetrieveIcon
        viewBox="0 0 20 20"
        sx={{ width: '20px', height: '20px', marginRight: '8px' }}
      />
    ),
    label: 'Retrieve',
  },
  {
    icon: (
      <StoreIcon viewBox="0 0 20 20" sx={{ width: '20px', height: '20px', marginRight: '8px' }} />
    ),
    label: 'Store',
  },
  {
    icon: (
      <DuplicateIcon
        viewBox="0 0 20 20"
        sx={{ width: '20px', height: '20px', marginRight: '8px' }}
      />
    ),
    label: 'Duplicate',
  },
  {
    icon: (
      <SecurityIcon fontSize="medium" sx={{ width: '20px', height: '20px', marginRight: '8px', fill: 'white', fillOpacity: 0.7 }} />
    ),
    label: 'Probe',
  },
  {
    icon: (
      <IndexIcon viewBox="0 0 20 20" sx={{ width: '20px', height: '20px', marginRight: '8px' }} />
    ),
    label: 'Index',
  },
  {
    icon: (
      <TaskAltIcon fontSize="medium" sx={{ width: '20px', height: '20px', marginRight: '8px', fill: 'white', fillOpacity: 0.7 }} />
    ),
    label: 'Verification',
  },
  {
    icon: (
      <DeleteSweepIcon fontSize="medium" sx={{ width: '20px', height: '20px', marginRight: '8px', fill: 'white', fillOpacity: 0.7 }} />
    ),
    label: 'Deletion',
  },
];

const filterOperators = [
  equalOperator,
  notEqualOperator,
  containsOperator,
  notContainsOperator,
  startsWithOperator,
  endsWithOperator,
  greaterThanOperator,
  lessThanOperator,
  isAfterOperator,
  isBeforeOperator,
  success,
  warning,
  failed,
  disabledStatus,
  neverStarted,
  // isBlankOperator,
  // isPresentOperator,
];

const blankFilter = [{
  property: {
    label: '',
    name: '',
    type: ''
  },
  operator: {
    label: '',
    value: '',
    typesAccepted: []
  },
  value: ''
}];

export const ProjectsFilter: FC<ProjectsFilterProps> = (props) => {
  const {
    disabled,
    onFiltersApply,
    onFiltersClear,
    onQueryChange,
    // setCondition,
    query,
    selectedProjects,
    statusView,
    jobType,
    collection,
    onJobTypeChange,
    onCollectionChange,
    projectSelectionForCollection,
    setRowSelected,
    collectionOption,
    setIsUpdateCollection,
    setIsJobStatusUpdated,
    analysisType,
    editMode,
    setEditMode,
    handleToastOpen,
    handleToastClose,
    projectsList,
    onTagChange = () => { },
    setTagsUpdate,
    jobTags,
    setRefresh,
    setRowSelectionModel,
    exportSelection,
    setExportSelection,
    selectedRecords,
    setSelectedRecords
    // filters: testFilter,
  } = props;
  const mounted = useMounted();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [filterList, setFilterList] = useState([]);
  const [filterDetail, setFilterDetail]: any = useState();
  const [activeFilter, setActiveFilter]: any = useState({ filter: blankFilter });

  const [editFilter, setEditFilter]: any = useState({ filter: blankFilter });
  const isClearFilter = useRef(false);
  const [selectedFilter, setSelectedFilter]: any = useState();
  const [reloadList, setReloadList] = useState(false);
  const [payload, setPayload]: any = useState({ filterName: '', id: '' });
  const [anchorEl, setAnchorEl] = useState(null);
  const [chipInfo, setChipInfo] = useState(blankFilter);
  const [deleteSelectedFilter, setDeleteSelectedFilter] = useState('');
  const [openTagsDialog, setOpenTagsDialog] = useState(false);
  const [searchTextFilterOptions, setSearchTextFilterOptions] = useState('');
  const [displayedFilterOptions, setDisplayedFilterOptions] = useState({
    jobs: [],
    tags: []
  });

  const analysisTypes = ['all', 'active', 'failure'];
  const [tags, setTags] = useState([]);
  const [isExpandTags, setExpandTags] = useState(false);
  const [jobsTagsfilters, setJobTagsFilters] = useState<any>({
    jobs: jobType || [],
    tags: jobTags || ['All Tags']
  });
  const [currentMode, setCurrentMode] = useState('');
  const [isChangesSave, setChangesSaved] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const statusViewCases = () => {
    let filterOptions;
    if (statusView === 'allJobs') {
      filterOptions = filterProperties;
    } else if (statusView === 'activeJobs') {
      filterOptions = filterActiveProperties;
    } else if (statusView === 'failure') {
      filterOptions = filterFailureProperties;
    }

    return filterOptions;
  };

  const parsedFilters = JSON.parse(localStorage.getItem('filters'));
  const dashboardPage = localStorage.getItem('dashboardPage');
  const {
    addFilter,
    clearFilters,
    filters,
    handleOperatorChange,
    handlePropertyChange,
    handleValueChange,
    removeFilter,
    setFilters
  } = useFilters(statusViewCases(), filterOperators, payload?.filter, analysisType, editMode);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose1 = () => {
    setAnchorEl(null);
  };

  const open1 = Boolean(anchorEl);
  const id = open1 ? 'simple-popover' : undefined;

  const getSavedFilters = async () => {
    try {
      const result = await projectApi.getSavedFilters('dashboard', analysisType);
      if (mounted.current) {
        setFilterList(result);
        setReloadList(false);
      }
    } catch (err) {
      console.log('Error  : ', err.error);
    }
  };

  useEffect(() => {
    (async () => {
      const res = await projectApi.getTagList();
      if (mounted.current) {
        setTags(res);
      }
    })();
  }, []);

  useEffect(() => {
    if (!chipInfo?.length || (chipInfo?.length === 1 && chipInfo[0]?.value === '')) {
      setActiveFilter({ filter: blankFilter });
      setEditFilter({ filter: blankFilter });
      setFilters(blankFilter);
      setPayload({ filterName: '', id: '' });
      onFiltersApply(filters);
    }
  }, [chipInfo]);

  useEffect(() => {
    reloadList && getSavedFilters();
  }, [reloadList]);

  useEffect(() => {
    if (currentMode === 'active') {
      setPayload({ filterName: activeFilter?.filterName, id: activeFilter?.id });
      setFilters(activeFilter?.filter?.length ? activeFilter?.filter : blankFilter);
    }
    if (currentMode === 'edit') {
      setPayload({ filterName: editFilter?.filterName, id: editFilter?.id });
      setFilters(editFilter?.filter?.length ? editFilter?.filter : blankFilter);
    }
    if (currentMode === 'add') {
      setPayload({ filterName: '', id: '' });
      setFilters(blankFilter);
    }
  }, [currentMode, activeFilter, editFilter, openFilterDialog]);

  // useEffect(() => {
  //   setPayload({ ...payload, filter: filters });
  // }, [filters]);

  useEffect(() => {
    if ((currentMode === 'active') && activeFilter?.filterName) {
      setFilters(activeFilter?.filter?.length ? activeFilter?.filter : blankFilter);
      setPayload({ filterName: activeFilter?.filterName, id: activeFilter?.id });
    }
  }, [activeFilter]);

  useEffect(() => {
    if ((currentMode === 'edit') && editFilter?.filterName) { setFilters(editFilter?.filter); setPayload({ filterName: editFilter?.filterName, id: editFilter?.id }); }
  }, [editFilter]);

  useEffect(() => {
    if (!isChangesSave && !openFilterDialog && currentMode === 'active') {
      setFilters(activeFilter?.filter?.length ? activeFilter?.filter : blankFilter);
      setPayload({ filterName: activeFilter?.filterName, id: activeFilter?.id });
    }
  }, [isChangesSave, openFilterDialog, activeFilter, currentMode]);

  useEffect(() => {
    if (activeFilter?.filter?.length > 0 && activeFilter?.filter[0]?.value !== '' && currentMode === 'active') {
      setChipInfo(activeFilter?.filter);
      localStorage.setItem('filters', JSON.stringify({ ...parsedFilters, [`${analysisType}`]: activeFilter }));
      // onFiltersApply(activeFilter?.filter, true);
    }
  }, [activeFilter]);

  useEffect(() => {
    if (chipInfo?.length > 0 && chipInfo[0]?.value !== '') {
      onFiltersApply(activeFilter?.filter, true);
    }
  }, [chipInfo]);

  useEffect(() => {
    if (parsedFilters && parsedFilters[analysisType]) {
      if (analysisTypes?.includes(analysisType)) {
        // if (parsedFilters[analysisType]?.filterName?.length) {
        setActiveFilter(parsedFilters[analysisType]);
        setFilters(parsedFilters[analysisType]?.filter);
        setPayload({ filterName: parsedFilters[analysisType]?.filterName, id: parsedFilters[analysisType]?.id });
        setChipInfo(parsedFilters[analysisType]?.filter);
        // } else {
        //   setFilters(parsedFilters[analysisType]?.filter);
        //   setChipInfo(parsedFilters[analysisType]?.filter);
        // }
        onFiltersApply(parsedFilters[analysisType]?.filter);
      }
    }
  }, []);

  const handleClear = () => {
    onQueryChange('');
  };

  const handleDelete = (index: any) => {
    const recentData = chipInfo?.filter((_, i) => i !== index);
    setChipInfo(recentData);
    setActiveFilter({ ...activeFilter, filter: recentData });
    removeFilter(index);
    isClearFilter.current = true;
  };

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: '100%',
    // maxWidth: '400px',
    height: '100%',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' },
  });

  const StatusArray = [];

  // const getPropertyObject = (key) => {
  //   if (analysisType === 'all') {
  //     return filterProperties.find((item) => item.name === key);
  //   }
  //   if (analysisType === 'active') {
  //     return filterActiveProperties.find((item) => item.name === key);
  //   }
  //   if (analysisType === 'failure') {
  //     return filterFailureProperties.find((item) => item.name === key);
  //   }
  //   return null;
  // };
  const getFilterDetail = async (id, filterName, isEdit = false) => {
    try {
      const result = await projectApi.getFilterDetail(id);
      // const filterPayload = Object.values(result?.filterPayload[0]);
      if (mounted.current) {
        const filterPayload = result?.filterPayload;
        if (isEdit) {
          setEditMode(true);
          setEditFilter({ filterName, id, filter: filterPayload });
          setOpenFilterDialog(true);
        } else {
          setCurrentMode('active');
          setEditMode(false);
          setActiveFilter({ filterName, id, filter: filterPayload });
        }
      }
    } catch (err) {
      console.log(err);
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const updateFilter = async () => {
    try {
      const filterPayload = {
        filterType: 'dashboard',
        subFilterType: analysisType,
        filterName: activeFilter?.filterName,
        filterPayload: activeFilter?.filter,
      };
      const result = await projectApi.updateFilterDetail(activeFilter?.id, filterPayload);
      if (mounted.current) {
        handleToastOpen({
          status: true,
          message: result.message
        });
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
  };

  const deleteFilter = async (id) => {
    try {
      const result = await projectApi.deleteFilter(id);
      if (mounted.current) {
        handleToastOpen({
          status: true,
          message: result.message
        });
      }
      setFilterList((prev) => prev.filter((flt) => flt._id !== id));
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  useEffect(() => {
    getSavedFilters();
  }, []);

  const handleJobsTagsFilter = (filterType, value) => {
    if (filterType === 'jobs') {
      if (jobsTagsfilters.jobs.includes(value)) {
        setJobTagsFilters({ ...jobsTagsfilters, jobs: [...jobsTagsfilters?.jobs?.filter((e) => e !== value)] });
      } else {
        setJobTagsFilters({ ...jobsTagsfilters, jobs: [...jobsTagsfilters?.jobs?.filter((e) => e !== 'All Jobs'), value] });
      }
    } else if (filterType === 'tags') {
      if (jobsTagsfilters.tags.includes(value)) {
        setJobTagsFilters({ ...jobsTagsfilters, tags: [...jobsTagsfilters.tags.filter((e) => e !== value)] });
      } else {
        setJobTagsFilters({ ...jobsTagsfilters, tags: [...jobsTagsfilters.tags?.filter((e) => e !== 'All Tags'), value] });
      }
    }
  };

  useEffect(() => {
    if (jobsTagsfilters?.jobs?.length) {
      onJobTypeChange(jobsTagsfilters?.jobs);
    } else {
      setJobTagsFilters({ ...jobsTagsfilters, jobs: ['All Jobs'] });
      onJobTypeChange(['All Jobs']);
    }
  }, [jobsTagsfilters?.jobs]);

  useEffect(() => {
    if (jobsTagsfilters?.tags?.length) {
      const ids = tags?.map((e) => jobsTagsfilters?.tags?.includes(e?.tag) && e?._id !== 0 && e?._id)?.filter((e) => e);
      onTagChange(jobsTagsfilters?.tags);
    } else {
      setJobTagsFilters({ ...jobsTagsfilters, tags: ['All Tags'] });
      onTagChange([]);
    }
  }, [jobsTagsfilters?.tags, statusView]);

  useEffect(() => {
    if (searchTextFilterOptions?.length) {
      setExpandTags(true);
      const getSearchedJobTypes = jobTypeOption?.filter((e) => e?.label?.toLowerCase()?.includes(searchTextFilterOptions?.toLowerCase()));
      const getSearchedTags = tags?.filter((e) => e?.tag?.toLowerCase()?.includes(searchTextFilterOptions?.toLowerCase()));
      setDisplayedFilterOptions({ jobs: getSearchedJobTypes, tags: getSearchedTags });
    } else {
      setExpandTags(false);
      setDisplayedFilterOptions({ jobs: jobTypeOption, tags });
    }
  }, [searchTextFilterOptions, tags]);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          // gridTemplateColumns: {
          //   sm: selectedProjects.length > 0 ? 'auto 1fr auto' : '1fr auto',
          //   xs: 'auto',
          // },
          py: 3,
          // width: '100%'
        }}
      >
        <Box display="flex" gap="10px">
          <Box width="100%">
            <Query
              disabled={disabled}
              onChange={onQueryChange}
              sx={{
                order: {
                  sm: 2,
                  xs: 1,
                },
                width: '100%'
              }}
              value={query}
              endAdornment={(
                <Box sx={{ display: 'flex' }}>
                  {
                    !!query?.length && (
                      <IconButton onClick={handleClear} sx={{ borderRadius: '50%' }}>
                        <ClearIcon />
                      </IconButton>
                    )
                  }
                  <IconButton onClick={() => setIsInfoOpen(true)} sx={{ borderRadius: '50%' }}>
                    <InfoIcon />
                  </IconButton>
                </Box>
              )}
            />
          </Box>
          <Box>
            <BulkActionsMenu
              disabled={disabled}
              onArchive={() => { }}
              onDelete={() => { }}
              selectedCount={selectedProjects?.length}
              selectedDataArray={selectedProjects}
              statusView={statusView}
              projectSelectionForCollection={projectSelectionForCollection}
              tagList={tags}
              setRowSelected={setRowSelected}
              setIsJobStatusUpdated={setIsJobStatusUpdated}
              handleToastOpen={handleToastOpen}
              handleToastClose={handleToastClose}
              setRowSelectionModel={setRowSelectionModel}
              exportSelection={exportSelection}
              handleRefreshFolder={() => setRefresh(true)}
              setExportSelection={setExportSelection}
              selectedRecords={selectedRecords}
              setSelectedRecords={setSelectedRecords}
            />
          </Box>
          <Tooltip title="Refresh">
            <span>
              <Button size="large" variant="outlined" onClick={() => setRefresh(true)} startIcon={<Refresh color="primary" />}>Refresh</Button>
            </span>
          </Tooltip>
        </Box>
        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            gap: 1,
            justifyContent: 'flex-start',
            alignItems: 'center',
          }}
        >
          <Button
            variant="outlined"
            ref={anchorRef}
            disabled={disabled}
            size="large"
            sx={{ minWidth: '350px', maxWidth: '100%', width: '100%', height: '38px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: lightNeutral[900] }}
          >
            <Box display="flex" minWidth="345px">
              <FilterIcon
                viewBox="0 0 20 20" sx={{ color: '#7B61FF' }}
                onClick={() => {
                  setCurrentMode('active');
                  setOpenFilterDialog(true);
                }}
              />

              {!!chipInfo?.length && chipInfo[0]?.property?.name && (
              <QueryRoot
                onClick={() => {
                  setEditMode(false);
                  setCurrentMode('active');
                  setOpenFilterDialog(true);
                }}
              >
                {
                      activeFilter?.filterName
                      && (
                        <Tooltip title="Current Filter">
                          <Typography color="#7B61FF" ml={1} display="flex" alignItems="center" fontSize="12px">{`${activeFilter?.filterName}: `}</Typography>
                        </Tooltip>
                      )
                    }
                {chipInfo?.length > 0 && chipInfo[0]?.property?.name
                      && chipInfo.map((filter, index) => {
                        if (filter?.property?.label === 'Status' && filter?.operator?.label) {
                          if (!StatusArray.includes(filter?.operator?.label)) {
                            StatusArray.push(filter?.operator?.label);
                            return (
                              <Tooltip title={activeFilter?.filterName || ''}>
                                <Chip
                                  label={filter?.value}
                                  onDelete={() => handleDelete(index)}
                                  sx={{
                                    ml: 1,
                                    backgroundColor: lightNeutral[700],
                                    height: '24px',
                                    borderRadius: '6px',
                                  }}
                                />
                              </Tooltip>
                            );
                          }
                        }

                        if (filter?.property?.label === 'Last Run' && filter?.value) {
                          return (
                            filter?.value && (
                              <Tooltip title={activeFilter?.filterName || ''}>
                                <Chip
                                  label={new Date(filter?.value).toLocaleDateString()}
                                  onDelete={() => handleDelete(index)}
                                  sx={{
                                    ml: 1,
                                    backgroundColor: lightNeutral[700],
                                    height: '24px',
                                    borderRadius: '6px',
                                  }}
                                />
                              </Tooltip>
                            )
                          );
                        }

                        if (filter?.value) {
                          return (
                            <Tooltip title={activeFilter?.filterName || ''}>
                              <Chip
                                label={filter.value}
                                onDelete={() => handleDelete(index)}
                                sx={{
                                  ml: 1,
                                  backgroundColor: lightNeutral[700],
                                  height: '24px',
                                  borderRadius: '6px',
                                }}
                              />
                            </Tooltip>
                          );
                        }
                        return null;
                      })}
              </QueryRoot>
              )}
            </Box>
            <Box display="flex" alignItems="center">
              {/* {
                  chipInfo?.length > 0 && chipInfo[0].value !== ''
                  && (
                    <Tooltip title="Save changes">
                      <SaveIcon color="primary" onClick={() => (activeFilter?.filterName ? updateFilter() : setOpenFilterDialog(true))} />
                    </Tooltip>
                  )
            } */}
              {
              chipInfo.length > 0 && chipInfo[0].value !== ''
              && (
                <Tooltip title="Edit changes">
                  <Edit color="primary" onClick={() => { if (activeFilter?.filterName) { setEditMode(false); setCurrentMode('active'); setOpenFilterDialog(true); } else { setOpenFilterDialog(true); } }} />
                </Tooltip>
              )
              }
              <Tooltip title={filterList?.length > 0 ? '' : 'No saved filter'}>
                <ArrowDropDownIcon onClick={handleOpen} />
              </Tooltip>
            </Box>
          </Button>

          <Menu
            anchorEl={anchorRef.current}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            open={open && filterList?.length > 0}
            onClose={handleClose}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}
            sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
          >
            {
                filterList?.length > 0 && filterList?.map(({ filterName, _id }) => (
                  <MenuItem
                    selected={activeFilter?.id === _id} onClick={handleClose} key={_id} value={_id} sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      height: '36px',
                      '&.Mui-selected': {
                        backgroundColor: '#323669'
                      }
                    }}
                  >
                    <Box
                      width="100%" onClick={() => {
                        getFilterDetail(_id, filterName);
                      }}
                    >
                      <Typography sx={{ fontSize: '14px' }}>
                        {filterName}
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton
                        sx={{ marginRight: '12px' }} onClick={() => {
                          getFilterDetail(_id, filterName, true);
                          setCurrentMode('edit');
                        }}
                      >
                        <EditFilterIcon />
                      </IconButton>
                      <IconButton onClick={() => {
                        // deleteFilter(_id);
                        setDeleteSelectedFilter(_id);
                        // handleClose();
                      }}
                      >
                        <DeleteFilterIcon />
                      </IconButton>
                    </Box>
                  </MenuItem>
                ))
              }
            {/* <MenuItem sx={{ height: '36px', p: '0px 12px' }} onClick={() => { handleClose(); }}>
          <FilterIcon viewBox="0 0 16 24" sx={{ color: '#ffffffb3', marginRight: '8px' }} />
          Add Path(s) to Filter
        </MenuItem> */}
          </Menu>

          {/* Collections */}
          <ButtonGroup aria-label="outlined primary button group" size="large">
            <Tooltip
              title={collection?.length > 8 ? collection : ''}
              PopperProps={{
                style: {
                  zIndex: 0
                }
              }}
            >
              <AutocompleteField
                  // placeholder="Please select collection"
                options={collectionOption || []}
                getOptionLabel={(option: any) => (option?.groupName ? option?.groupName : option)}
                isOptionEqualToValue={(option: any, value) => option?.groupName === value}
                value={collection}
                onChange={(e, newValue: any) => {
                  const temp = collectionOption?.find((ele) => ele?.groupName === newValue?.groupName)?.groupName;
                  onCollectionChange(temp?.length ? temp : 'Collections');
                }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                sx={{
                  '& .MuiInputBase-root .MuiOutlinedInput-input': {
                    height: '28px !important',
                    minHeight: '28px !important'
                  },
                  '& .MuiAutocomplete-inputRoot': {
                    // color: '#7B61FF',
                    // borderColor: '#658ffe80',
                    borderTopRightRadius: '0px',
                    borderBottomRightRadius: '0px',
                    paddingRight: '8px !important',
                    borderRight: 'hidden'
                  },
                  '& .MuiOutlinedInput-input': {
                    fontWeight: '400 !important',
                    fontSize: '14px !important'
                  },
                  // '@media (max-width: 1600px)': {
                  //   width: '160px'
                  // },
                  width: '200px',
                }}
                renderOption={(props, option: any) => (
                  <MenuItem key={option?.groupName} value={option?.groupName !== 'Collections' ? option?.groupName : 'Collections'} {...props}>
                    {option?.groupName !== 'Collections' ? (option?.groupName !== 'No Group' ? (option?.singleMode ? <LockedCollection /> : <UnlockedCollection />)
                      : <DoNotDisturbIcon color="disabled" sx={{ margin: '0px 2px 0px 0px', fontSize: '1.20rem' }} />) : ''}
                      &nbsp;&nbsp;
                    <Tooltip disableInteractive title={option?.groupName}>
                      <span style={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      >
                        {option?.groupName}
                      </span>
                    </Tooltip>
                  </MenuItem>
                )}
              />
            </Tooltip>
            <EditCollection disabled={disabled} setIsUpdateCollection={setIsUpdateCollection} handleToastOpen={handleToastOpen} analysisType={analysisType} />
          </ButtonGroup>

          {/* <Select
                size="medium"
                value={jobType}
                disabled={disabled}
                sx={{
                  width: '140px',
                  height: '42px',
                  border: '1px solid #658ffe80',
                  color: '#7B61FF',
                  '& .MuiOutlinedInput-input': {
                    fontWeight: '500 !important',
                    fontSize: '15px !important',
                  },
                }}
                onChange={(e) => {
                  onJobTypeChange(e.target.value);
                }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              >
                {jobTypeOption.map(({ icon, label }) => (
                  <MenuItem key={label} value={label}>
                    {icon}
                    {label}
                  </MenuItem>
                ))}
              </Select> */}

          {/* Job Types & Tags */}
          <ButtonGroup aria-label="outlined primary button group" size="large">
            <Tooltip
              disableInteractive title={(
                <div>
                  <div>
                    Job Type:
                    {' '}
                    {jobsTagsfilters?.jobs?.join(', ')}
                  </div>
                  {tags?.length > 0 && jobsTagsfilters?.tags?.length ? (
                    <div>
                      Tags:
                      {' '}
                      {tags?.map((e) => jobTags?.includes(e?._id) && e?._id !== 0 && e?.tag)?.filter((e) => e)?.join(', ') || (jobsTagsfilters?.tags?.includes('All Tags') && 'All Tags')}
                    </div>
                  ) : ''}
                </div>
              )}
            >
              <Box sx={{ width: '250px', padding: '8px 12px', backgroundColor: '#1E212A', border: open1 ? '1px solid #7B61FF' : '1px solid #3f455a !important', borderTopLeftRadius: '6px', borderBottomLeftRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRight: 'none !important' }} onClick={handleClick}>
                <Box display="flex" gap={1}>
                  <Typography variant="subtitle2" fontWeight={400}>Job Types</Typography>
                  {
                    jobsTagsfilters?.jobs?.length && !jobsTagsfilters?.jobs?.includes('All Jobs') && (
                      <StyledBadge>{jobsTagsfilters?.jobs?.length}</StyledBadge>
                    )
                  }
                  <Box>|</Box>
                  <Typography variant="subtitle2" fontWeight={400}>Tags</Typography>
                  {
                    jobsTagsfilters?.tags?.length && !jobsTagsfilters?.tags?.includes('All Tags') && (
                      <StyledBadge>{jobsTagsfilters?.tags?.length}</StyledBadge>
                    )
                  }
                </Box>
                <IconButton sx={{ p: 0 }} onClick={handleClick}><ArrowDropDownIcon sx={{ color: '#506176' }} /></IconButton>
              </Box>
            </Tooltip>
            <Tooltip title="Manage Tags">
              <span>
                <Button
                  variant="contained"
                  disabled={disabled}
                  size="large"
                  onClick={() => setOpenTagsDialog(true)}
                  sx={{
                    borderLeft: 'hidden',
                    // borderTopLeftRadius: '0px',
                    // borderBottomLeftRadius: '0px',
                    border: '1px solid rgba(101, 143, 254, 0.5)'
                  }}
                >
                  <ManageTagsIcon sx={{ fontSize: '24px' }} />
                </Button>
              </span>
            </Tooltip>
          </ButtonGroup>
          <Popover
            id={id}
            open={open1}
            anchorEl={anchorEl}
            onClose={handleClose1}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
          >
            <Box padding="0px 15px 15px 15px" width="280px" maxHeight="525px" minHeight="100px">
              <Box sx={{ position: 'sticky', top: 0, zIndex: 1, pt: '15px', backgroundColor: '#1E212A' }}>
                <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>Select Filter options</Typography>
                <SdInput
                  autoFocus={false}
                  value={searchTextFilterOptions}
                  variant="outlined"
                  placeholder="Enter a keyword..."
                  InputProps={{
                    sx: { borderRadius: '0px', height: '30px' },
                    startAdornment: <Search sx={{ color: 'text.secondary', mr: '8px' }} fontSize="small" />
                  }}
                  sx={{ margin: '10px 0px 8px', borderRight: 'none' }}
                  onChange={(e) => setSearchTextFilterOptions(e?.target?.value)}
                />
              </Box>
              {displayedFilterOptions?.jobs?.length ? (
                <>
                  <Typography sx={{ fontSize: '14px', fontWeight: 400, p: 1 }}>Jobs</Typography>
                  <Box display="flex" alignItems="center" sx={{ fontSize: '14px', fontWeight: 400 }}>
                    <Checkbox
                      size="small"
                      onChange={() => {
                        if ((jobsTagsfilters.jobs?.length > 0 && !jobsTagsfilters.jobs.includes('All Jobs') && jobsTagsfilters?.jobs?.length !== jobTypeOption?.length) || (jobsTagsfilters?.jobs?.length === jobTypeOption?.length)) {
                          setJobTagsFilters({ ...jobsTagsfilters, jobs: ['All Jobs'] });
                        } else {
                          setJobTagsFilters({ ...jobsTagsfilters, jobs: jobTypeOption?.map((e) => e?.label) });
                        }
                      }}
                      checked={!(jobsTagsfilters.jobs?.length === 1) && (jobsTagsfilters.jobs.includes('All Jobs') || jobsTagsfilters?.jobs?.length === jobTypeOption?.length)}
                      indeterminate={jobsTagsfilters.jobs?.length > 0 && !jobsTagsfilters.jobs.includes('All Jobs') && jobsTagsfilters?.jobs?.length !== jobTypeOption?.length}
                      sx={{ padding: '6px 9px' }}
                    />
                    All Jobs
                  </Box>
                  <Box>
                    {displayedFilterOptions?.jobs?.map(({ icon, label }) => (
                      <Box display="flex" alignItems="center" sx={{ fontSize: '14px', fontWeight: 400 }}>
                        <Checkbox
                          size="small"
                          onChange={() => handleJobsTagsFilter('jobs', label)}
                          checked={jobType?.includes(label)}
                          sx={{ padding: '6px 9px' }}
                        />
                        {icon}
                        {label}
                      </Box>
                    ))}
                  </Box>
                </>
              )
                : ''}
              {displayedFilterOptions?.tags?.length ? (
                <>
                  <Typography sx={{ fontSize: '14px', fontWeight: 400, p: 1 }}>Tags</Typography>
                  <Box>
                    <Box key="All Tags" display="flex" alignItems="center" sx={{ fontSize: '14px', fontWeight: 400 }}>
                      <Checkbox
                        size="small"
                        onChange={() => {
                          if ((jobsTagsfilters.tags?.length > 0 && !jobsTagsfilters.tags.includes('All Tags') && jobsTagsfilters?.tags?.length !== tags?.length) || (jobsTagsfilters?.tags?.length === tags?.length && !jobsTagsfilters?.tags?.includes('All Tags'))) {
                            setJobTagsFilters({ ...jobsTagsfilters, tags: ['All Tags'] });
                          } else {
                            setJobTagsFilters({ ...jobsTagsfilters, tags: tags?.map((e) => e?._id) });
                          }
                        }}
                        checked={(jobsTagsfilters?.tags?.length === tags?.length && !jobsTagsfilters?.tags?.includes('All Tags'))}
                        indeterminate={jobsTagsfilters.tags?.length > 0 && !jobsTagsfilters.tags.includes('All Tags') && jobsTagsfilters?.tags?.length !== tags?.length}
                        sx={{ padding: '6px 9px' }}
                      />
                      All Tags
                    </Box>
                    {(isExpandTags ? displayedFilterOptions?.tags : tags?.slice(0, 1))?.map(({ _id, tag }) => (
                      <Box key={_id} display="flex" alignItems="center" sx={{ fontSize: '14px', fontWeight: 400 }}>
                        <Checkbox
                          size="small"
                          onChange={() => handleJobsTagsFilter('tags', _id)}
                          checked={jobsTagsfilters.tags.includes(_id)}
                          sx={{ padding: '6px 9px' }}
                        />
                        {tag}
                      </Box>
                    ))}
                  </Box>

                  {!searchTextFilterOptions?.length
                      && (isExpandTags
                        ? <Button sx={{ p: '6px 10px' }} variant="text" endIcon={<KeyboardArrowUpRoundedIcon sx={{ color: '#7B61FF' }} />} onClick={() => { setExpandTags(false); }}>Show less</Button>
                        : <Button sx={{ p: '6px 10px' }} variant="text" endIcon={<KeyboardArrowDownRoundedIcon sx={{ color: '#7B61FF' }} />} onClick={() => { setExpandTags(true); }}>Show more tags</Button>)}
                </>
              )
                : ''}
            </Box>
          </Popover>

        </Box>

        <FilterDialog
          onApply={() => { }}
          onClear={onFiltersClear}
          onClose={() => {
            setEditMode(false);
            setOpenFilterDialog(false);
          }}
          open={openFilterDialog}
          operators={filterOperators}
          properties={statusViewCases()}
          addFilter={addFilter}
          clearFilters={clearFilters}
          filters={{ ...payload, filter: filters }}
          handleOperatorChange={handleOperatorChange}
          handlePropertyChange={(...rest) => {
            isClearFilter.current = false;
            handlePropertyChange(...rest);
          }}
          handleValueChange={handleValueChange}
          removeFilter={removeFilter}
          analysisType={analysisType}
          getFilteredData={() => {
            setActiveFilter({ ...payload, filter: filters });
          }}
          setCurrentMode={setCurrentMode}
          setChangesSaved={setChangesSaved}
          currentMode={currentMode}
          setPayload={setPayload}
          setReloadList={setReloadList}
          existingNames={filterList?.map((e) => e?.filterName)}
        />
      </Box>

      <ConfirmationDialog
        message="Are you sure you want to delete selected filter?"
        onCancel={() => setDeleteSelectedFilter('')}
        onConfirm={() => { deleteFilter(deleteSelectedFilter); setDeleteSelectedFilter(''); }}
        open={Boolean(deleteSelectedFilter?.length)}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="This search will be applied to Job Name, Repo ID, Repo Type, Repo GUID, Job GUID, and Job ID."
        onCancel={() => setIsInfoOpen(false)}
        onConfirm={() => setIsInfoOpen(false)}
        open={isInfoOpen}
        confirmText="Ok"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Info"
        variant="info"
      />
      {openTagsDialog && <TagsDialog open={openTagsDialog} onClose={() => setOpenTagsDialog(false)} handleToastOpen={handleToastOpen} projectsList={projectsList} tags={tags} setTags={setTags} setTagsUpdate={setTagsUpdate} />}

    </>
  );
};

ProjectsFilter.defaultProps = {
  selectedProjects: [],
};

ProjectsFilter.propTypes = {
  disabled: PropTypes.bool,
  onFiltersApply: PropTypes.func,
  onFiltersClear: PropTypes.func,
  onQueryChange: PropTypes.func,
  query: PropTypes.string,
  selectedProjects: PropTypes.array,
  statusView: PropTypes.string,
  jobType: PropTypes.string,
  collection: PropTypes.string,
  onJobTypeChange: PropTypes.func,
  onCollectionChange: PropTypes.func,
  projectSelectionForCollection: PropTypes.array,
  collectionOption: PropTypes.array,
  setRowSelected: PropTypes.func,
  setIsUpdateCollection: PropTypes.func,
  setIsJobStatusUpdated: PropTypes.func,
  analysisType: PropTypes.string,
  editMode: PropTypes.any,
  setEditMode: PropTypes.any,
  handleToastOpen: PropTypes.func,
  handleToastClose: PropTypes.func,
  projectsList: PropTypes.array,
  onTagChange: PropTypes.func,
  setTagsUpdate: PropTypes.func,
  jobTags: PropTypes.any,
  setRefresh: PropTypes.func,
  setRowSelectionModel: PropTypes.func,
  exportSelection: PropTypes.any,
  setExportSelection: PropTypes.func,
  selectedRecords: PropTypes.any,
  setSelectedRecords: PropTypes.func
};
