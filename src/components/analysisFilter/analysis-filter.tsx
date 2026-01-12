/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-restricted-syntax */
/* eslint-disable guard-for-in */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Chip, IconButton, Menu, MenuItem, Tooltip, Typography, styled } from '@material-ui/core';
import { Filter as FilterIcon } from 'src/icons/filter';
import { lightNeutral } from 'src/colors';
import { usePopover } from 'src/hooks/use-popover';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { projectApi } from 'src/api/project';
import { duplicationFilterProperties, operatorsKey, probeFilterProperties, storageFilterProperties, storageNumberKeys } from 'src/shared/utils/analysis-data';
import { EditFilterIcon } from 'src/icons/edit-filter';
import { DeleteFilterIcon } from 'src/icons/delete-filter';
import useToast from 'src/hooks/use-toast';
import SaveIcon from '@mui/icons-material/Save';
import { Edit } from '@material-ui/icons';
import { useParams } from 'react-router-dom';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { capitalize } from 'lodash';
import { useFilters } from './use-filters';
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
  neverStarted
} from '../../shared/utils/filter-operators';
// import { Query } from '../query';
import { FilterDialog } from './filter-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';

interface AnalysisFilterProps {
  disabled: boolean;
  filters?: Array<{ property: string; value: string; operator: string }>;
  onFiltersApply: (newFilters: Filter[], isClear?: boolean) => void;
  onFiltersClear: () => void;
  onQueryChange: (newQuery: string) => void;
  getFilteredData?: () => void;
  query: string;
  selectedProjects: string[];
  statusView: string;
  filterProperty: object;
  setCondition?: (id: string) => void;
  isFilterActive?: boolean;
  analysisType?: string;
  editMode?: any;
  setEditMode?: any;
  pathFilter?: any;
  selectedStatusFilter?: string;
  analysisPayload?: () => {};
  activeRunId?: string;
  maxWidth?: string;
}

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
export const AnalysisFilter: FC<AnalysisFilterProps> = (props) => {
  const {
    disabled,
    onFiltersApply,
    onFiltersClear,
    // onQueryChange,
    // query,
    // selectedProjects,
    setCondition,
    filterProperty,
    getFilteredData,
    statusView,
    filters: parentFilter,
    isFilterActive,
    analysisType,
    editMode,
    setEditMode,
    pathFilter,
    selectedStatusFilter,
    analysisPayload,
    activeRunId,
    maxWidth
  } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const { jobGuid } = useParams();
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const isClearFilter = useRef(false);
  const [chipData, setChipData] = useState([]);
  const [chipInfo, setChipInfo] = useState(blankFilter);
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [savedFilters, setSavedFilters] = useState([]);
  const [activeFilter, setActiveFilter]: any = useState({ filter: blankFilter });

  const [editFilter, setEditFilter]: any = useState({ filter: blankFilter });
  const [payload, setPayload]: any = useState({ filterName: '', id: '' });
  // const [selectedFilter, setSelectedFilter]: any = useState();
  const [reloadList, setReloadList] = useState(true);
  const [deleteSelectedFilter, setDeleteSelectedFilter] = useState('');
  const [currentMode, setCurrentMode] = useState('');
  const [isChangesSave, setChangesSaved] = useState(false);
  const [searchCondition, setSearchCondition] = useState({ active: 'and', edit: 'and', add: 'and' });
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [jsonPayload, setJsonPayload] = useState({});
  const analysisTypes = ['probe', 'duplication', 'storage'];

  const statusViewCases = () => {
    let filterOptions;
    if (statusView === 'allJobs') {
      filterOptions = filterProperty;
    }
    return filterOptions;
  };
  const test = JSON.parse(localStorage.getItem('filters'));
  const {
    addFilter,
    clearFilters,
    filters,
    handleOperatorChange,
    handlePropertyChange,
    handleValueChange,
    removeFilter,
    setFilters,
  } = useFilters(statusViewCases(), filterOperators, payload?.filter, analysisType, editMode);

  const getSavedFilters = async () => {
    try {
      const result = await projectApi.getSavedFilters('analysis', analysisType);
      setSavedFilters(result);
      setReloadList(false);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  useEffect(() => {
    if (!chipInfo?.length || ((chipInfo?.length === 1 && chipInfo[0]?.value === '' && analysisType !== 'probe') || ((chipInfo?.length === 1 && chipInfo[0]?.value === '') && analysisType === 'probe' && selectedStatusFilter === 'all'))) {
      setActiveFilter({ filter: blankFilter });
      setEditFilter({ filter: blankFilter });
      setFilters(blankFilter);
      setPayload({ filterName: '', id: '' });
      onFiltersApply(filters, true);
      setSearchCondition({ ...searchCondition, active: 'and' });
    }
  }, [chipInfo, selectedStatusFilter]);

  useEffect(() => {
    if (pathFilter) {
      // setPayload({ filter: pathFilter });
      // setFilters(pathFilter);
      setActiveFilter({ filterName: '', id: '', filter: pathFilter });
      setChipInfo(pathFilter);
    }
  }, [pathFilter]);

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

  useEffect(() => {
    reloadList && getSavedFilters();
  }, [reloadList]);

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

  const createApiPayload = (temp = activeFilter?.filter) => {
    const payload1 = temp.reduce((prev, next) => {
      const obj = { ...prev };
      obj[next.property.name] = obj[next.property.name] ? [...obj[next.property.name], next] : [next];
      return obj;
    }, {});

    let filterParams = {};
    Object.entries(payload1).forEach((e: any) => {
      const objKey = e[0];
      let objValues = [];
      objValues = [...e[1]];
      let tempObj = {};

      const getKeyValue = (obj) => {
        if (obj.operator.value === 'isPresent') return true;
        if (obj.operator.value === 'isBlank') return false;
        if (storageNumberKeys.includes(objKey)) return +obj.value;
        if (!storageNumberKeys.includes(objKey)) return obj.value;
        return '';
      };
      objValues.forEach((obj) => {
        tempObj = {
          ...tempObj,
          [operatorsKey[obj.operator.value]]: objKey === 'modTime' ? new Date(obj.value).toISOString()
            : getKeyValue(obj),
        };
      });

      filterParams = {
        ...filterParams, [objKey]: tempObj
      };
    });
    delete filterParams[''];
    return filterParams;
  };

  useEffect(() => {
    if (test && test[analysisType]) {
      setActiveFilter({ filterName: test[analysisType]?.filterName, id: test[analysisType]?.id, filter: test[analysisType]?.filter });
      setFilters(test[analysisType]?.filter);
      setPayload({ filterName: test[analysisType]?.filterName, id: test[analysisType]?.id });
      setChipInfo(test[analysisType]?.filter);
      onFiltersApply(test[analysisType]?.filter, true);
      setSearchCondition({ ...searchCondition, active: test[analysisType]?.condition });
      setCondition(test[analysisType]?.condition || 'and');
    }
  }, []);

  const handleDelete = (index: any) => {
    const recentData = chipInfo?.filter((_, i) => i !== index);
    setChipInfo(recentData);
    setActiveFilter({ ...activeFilter, filter: recentData });
    removeFilter(index);
    // onFiltersApply(recentData, true);
    isClearFilter.current = true;
  };

  useEffect(() => {
    if (selectedStatusFilter !== 'all' && analysisType === 'probe') {
      setActiveFilter({ filter: blankFilter });
      setEditFilter({ filter: blankFilter });
      setFilters(blankFilter);
      setPayload({ filterName: '', id: '' });
      setChipInfo(blankFilter);
      localStorage.setItem('filters', JSON.stringify({ ...test, [`${analysisType}`]: { filter: blankFilter } }));
    }
  }, [selectedStatusFilter]);

  useEffect(() => {
    if (activeFilter?.filter?.length > 0 && activeFilter?.filter[0]?.value !== '' && currentMode === 'active') {
      setChipInfo(activeFilter?.filter);
      localStorage.setItem('filters', JSON.stringify({ ...test, [`${analysisType}`]: { ...activeFilter, condition: searchCondition?.active } }));
      // onFiltersApply(activeFilter?.filter, true);
    }
  }, [activeFilter]);

  useEffect(() => {
    if (chipInfo?.length > 0 && chipInfo[0]?.value !== '') {
      onFiltersApply(activeFilter?.filter, true);
    }
  }, [chipInfo, searchCondition?.active]);

  const getPropertyObject = (key) => {
    if (analysisType === 'storage' || analysisType === 'storage-adv') {
      return storageFilterProperties.find((item) => item.name === key);
    }
    if (analysisType === 'probe') {
      return probeFilterProperties.find((item) => item.name === key);
    }
    if (analysisType === 'duplication') {
      return duplicationFilterProperties.find((item) => item.name === key);
    }
    return null;
  };

  const getFilterDetail = async (id, filterName, isEdit = false, isShow = false) => {
    try {
      const result = await projectApi.getFilterDetail(id);
      const reversedFilter = [];
      const filterPayload = result?.filterPayload[0];

      for (const key in filterPayload) {
        if (key !== 'condition') {
          const targetValue = Object.keys(operatorsKey).find((key1) => operatorsKey[key1] === Object.keys(filterPayload[key])[0]);
          const res = {
            operator: filterOperators.find((item) => item.value === targetValue),
            property: getPropertyObject(key),
            value: Object.values(filterPayload[key])[0]
          };
          reversedFilter.push(res);
        }
      }
      if (isShow) {
        setJsonPayload(filterPayload);
        setShowJsonPayload(true);
      } else if (isEdit) {
        setEditMode(true);
        setEditFilter({ filterName, id, filter: reversedFilter });
        setSearchCondition({ ...searchCondition, edit: filterPayload?.condition });
        setOpenFilterDialog(true);
      } else {
        setCurrentMode('active');
        setEditMode(false);
        setCondition(filterPayload?.condition);
        setSearchCondition({ ...searchCondition, active: filterPayload?.condition });
        setActiveFilter({ filterName, id, filter: reversedFilter });
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const updateFilter = async () => {
    try {
      const filterPayload = createApiPayload();
      const payload2 = {
        filterType: analysisTypes.includes(analysisType) ? 'analysis' : 'dashboard',
        subFilterType: analysisType,
        filterName: activeFilter?.filterName,
        filterPayload: [{ ...filterPayload }],
      };
      const result = await projectApi.updateFilterDetail(activeFilter?.id, payload2);
      handleToastOpen({
        status: true,
        message: result.message
      });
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
      handleToastOpen({
        status: true,
        message: result.message
      });
      setSavedFilters((prev) => prev.filter((flt) => flt._id !== id));
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const QueryRoot = styled('div')({
    overflowX: 'auto',
    overflowY: 'hidden',
    display: 'flex',
    width: '100%',
    // maxWidth: '400px',
    height: '100%',
    alignItems: 'center',
    '&::-webkit-scrollbar': { display: 'none', width: '0px' }
  });

  const StatusArray = [];

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, backgroundColor: lightNeutral[900], maxWidth: maxWidth === 'storage-adv' ? 'inherit' : analysisType === 'storage' ? 'calc(100% - 760px)' : 'calc(100% - 460px)' }}>
      <Toast />
      <Box sx={{ width: '100%' }}>
        <Button
          ref={anchorRef}
          variant="outlined"
          disabled={disabled}
          sx={{ width: '100%', height: '38px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: lightNeutral[900] }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', width: 'calc(100% - 45px)' }}>
            <FilterIcon
              viewBox="0 0 20 20" sx={{ marginRight: 1, color: '#7b61ff' }}
              onClick={() => {
                // setEditMode(false);
                setCurrentMode('active');
                setOpenFilterDialog(true);
              }}
            />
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
                    <Typography color="#9599ff" display="flex" alignItems="center" fontSize="14px" sx={{ textWrap: 'nowrap' }}>{`${activeFilter?.filterName}`}</Typography>
                  </Tooltip>
                )
              }
              {
                chipInfo?.length > 0 && chipInfo[0]?.property?.name && chipInfo.map((filter, index) => {
                  if (filter?.property?.label === 'Status' && filter?.operator?.label) {
                    if (!StatusArray.includes(filter?.operator?.label)) {
                      StatusArray.push(filter?.operator?.label);
                      return (
                        <Tooltip title={activeFilter?.filterName || ''}>
                          <Chip style={{ cursor: 'pointer' }} label={filter?.operator?.label} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                        </Tooltip>
                      );
                    }
                  }

                  if (filter?.property?.label === 'Last Run' && filter?.value) {
                    return filter?.value
                      && (
                        <Tooltip title={activeFilter?.filterName || ''}>
                          <Chip style={{ cursor: 'pointer' }} label={new Date(filter.value).toLocaleDateString()} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                        </Tooltip>
                      );
                  }

                  if (filter?.value) {
                    return (
                      <Tooltip title={activeFilter?.filterName || ''}>
                        <Chip style={{ cursor: 'pointer' }} label={filter.value} onDelete={() => handleDelete(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                      </Tooltip>
                    );
                  }
                  return null;
                })
              }
            </QueryRoot>
          </Box>
          <Box display="flex" alignItems="center" sx={{ pl: '6px' }}>
            {/* {
              chipInfo.length > 0 && chipInfo[0].value !== ''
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
            <Tooltip title={savedFilters?.length > 0 ? '' : 'No saved filter'}>
              <ArrowDropDownIcon onClick={handleOpen} />
            </Tooltip>
          </Box>
        </Button>
        {/* </Tooltip> */}
        <Menu
          anchorEl={anchorRef.current}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center'
          }}
          open={open}
          onClose={handleClose}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'center'
          }}
          sx={{ '& .MuiPaper-root': { width: 'fit-content', minWidth: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
        >
          {
            savedFilters?.length > 0 && savedFilters.map(({ filterName, _id }) => (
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
                  <Tooltip title="Show JSON">
                    <IconButton
                      onClick={(e) => {
                        e?.stopPropagation();
                        getFilterDetail(_id, filterName, false, true);
                      }}
                      sx={{ mr: '4px' }}
                    >
                      <GetJsonIcon fontSize="small" sx={{ 'svg path': { fill: 'white', fillOpacity: '0.7' } }} />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    onClick={() => {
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
      </Box>
      <FilterDialog
        onApply={() => { }}
        onClear={onFiltersClear}
        onClose={() => {
          setEditMode(false);
          setOpenFilterDialog(false);
          setEditFilter({ filterName: '', id: '', filter: blankFilter });
        }}
        open={openFilterDialog}
        operators={filterOperators}
        properties={statusViewCases()}
        addFilter={addFilter}
        clearFilters={clearFilters}
        filters={{ ...payload, filter: filters }}
        // setFilterDetail={setActiveFilter}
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
        setCondition={setCondition}
        setSavedFilters={setSavedFilters}
        setCurrentMode={setCurrentMode}
        setChangesSaved={setChangesSaved}
        currentMode={currentMode}
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        setPayload={setPayload}
        existingNames={savedFilters?.map((e) => e?.filterName)}
        analysisPayload={analysisPayload}
        activeRunId={activeRunId}
      />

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

      {!!showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        handleToastOpen={handleToastOpen}
        data={[
          {
            jsonData: { ...analysisPayload(), ...jsonPayload },
            url: `/${analysisType}Analysis/filter`,
            urlHeader: `Submission URL for ${capitalize(analysisType)} Analysis Data`,
            jsonHeader: `Requested API Payload for ${capitalize(analysisType)} Analysis Data`,
            queryParamHeader: `Requested API Query Params for ${capitalize(analysisType)} Analysis Data`,
            queryParams: {
              jobGuid,
              runId: activeRunId,
            },
            ...(analysisType !== 'probe' && { swaggerLink: analysisType === 'duplication'
              ? '/duplicateAnalysis/postDuplicateanalysisFilter'
              : '/storageAnalysis/postStorageanalysisFilter' })
          },
          ...(analysisType !== 'probe' ? [{
            jsonData: { ...analysisPayload(), ...jsonPayload },
            url: `/${analysisType}Analysis/count`,
            urlHeader: `Submission URL for ${capitalize(analysisType)} Analysis Count`,
            jsonHeader: `Requested API Payload for ${capitalize(analysisType)} Analysis Count`,
            queryParamHeader: `Requested API Query Params for ${capitalize(analysisType)} Analysis Count`,
            queryParams: {
              jobGuid,
              runId: activeRunId
            },
            swaggerLink: analysisType === 'duplication' ? '/duplicateAnalysis/postDuplicateanalysisCount' : '/storageAnalysis/postStorageanalysisCount'
          }] : [])
        ]}
      />
      )}
    </Box>
  );
};

AnalysisFilter.propTypes = {
  disabled: PropTypes.bool,
  onFiltersApply: PropTypes.func,
  onFiltersClear: PropTypes.func,
  getFilteredData: PropTypes.func,
  filters: PropTypes.array,
  //   query: PropTypes.string,
  //   selectedProjects: PropTypes.array,
  setCondition: PropTypes.func,
  statusView: PropTypes.string,
  filterProperty: PropTypes.object,
  isFilterActive: PropTypes.bool,
  analysisType: PropTypes.string,
  editMode: PropTypes.any,
  setEditMode: PropTypes.any,
  pathFilter: PropTypes.any,
  selectedStatusFilter: PropTypes.any,
  analysisPayload: PropTypes.func,
  activeRunId: PropTypes.string,
  maxWidth: PropTypes.string,
};
