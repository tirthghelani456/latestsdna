/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable guard-for-in */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import { Fragment, useEffect, useState } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  Typography
} from '@material-ui/core';
import SaveIcon from '@mui/icons-material/Save';
import { SdInput } from 'src/shared/components/sd-input';
import { operatorsKey, storageFilterProperties, storageNumberKeys } from 'src/shared/utils/analysis-data';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { useParams } from 'react-router-dom';
import { capitalize } from 'lodash';
import { X as XIcon } from '../../icons/x';
import type { Filter } from '../../types/filter';
import { FilterDialogItem } from './filter-dialog-item';
import { Plus as PlusIcon } from '../../icons/plus';
import { ConfirmationDialog } from '../confirmation-dialog';

interface FilterProperty {
  label: string;
  name: string;
  type: string;
}

interface FilterOperator {
  label: string;
  typesAccepted: string[];
  value: string;
}

interface FiltersData {
  operator: FilterOperator;
  property: FilterProperty;
  value: string;
}

interface FilterDialogProps {
  onApply: (newFilters: Filter[]) => void;
  onClear: () => void;
  onClose: () => void;
  open: boolean;
  operators: FilterOperator[];
  properties: FilterProperty[];
  addFilter?: (index: number) => void;
  clearFilters?: () => void;
  filters?: any;
  handleOperatorChange?: (index: number, selectedOperatorValue: string) => void;
  handlePropertyChange?: (index: number, selectedOperatorValue: string) => void;
  handleValueChange?: (index: number, selectedOperatorValue: string) => void;
  removeFilter?: (index: number) => void;
  analysisType?: string;
  getFilteredData?: () => void;
  setCondition?: (id: string) => void;
  filterDetail?: any;
  // editMode?: any;
  // editData?: any;
  setFilterDetail?: () => void;
  setSavedFilters?: any;
  setCurrentMode?: (id?: string) => void,
  setChangesSaved?: (id?: boolean) => void,
  currentMode?: string,
  setUpdatedFilterDetails?: (result?: any) => void,
  searchCondition?: any,
  setSearchCondition?: (id: any) => void;
  setPayload?: (data?: any) => void;
  existingNames?: string[];
  analysisPayload? : () => {};
  activeRunId?: string
}

export const FilterDialog: FC<FilterDialogProps> = (props) => {
  const { open, onClose, operators, properties, onApply, onClear, addFilter,
    clearFilters,
    filters,
    existingNames,
    // editData,
    // editMode,
    handleOperatorChange,
    handlePropertyChange,
    handleValueChange,
    setFilterDetail,
    removeFilter, getFilteredData, setCondition, analysisType, setSavedFilters, filterDetail,
    setSearchCondition, setCurrentMode, setChangesSaved, currentMode, setUpdatedFilterDetails, searchCondition, setPayload, analysisPayload, activeRunId,
    ...other } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const { jobGuid } = useParams();
  // const parsedFilters = JSON.parse(localStorage.getItem('filters'));
  // const [selCondition, setSelCondition] = useState(parsedFilters?.storageFilterCondition || 'and');
  const [selCondition, setSelCondition] = useState(searchCondition[currentMode] || 'and');

  const [saveFilterDialog, setSaveFilterDialog] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  useEffect(() => {
    if (currentMode !== 'add') {
      setSelCondition(searchCondition[currentMode] || 'and');
    } else {
      setSelCondition('and');
    }
  }, [searchCondition, currentMode]);

  useEffect(() => {
    setCondition(selCondition);
    // const updatedFilter = { ...parsedFilters, storageFilterCondition: selCondition };
    // localStorage.setItem('filters', JSON.stringify(updatedFilter));
  }, [selCondition]);

  const handleFiltersClear = (): void => {
    clearFilters();
    // onClear?.();
    // onClose?.();
  };

  const createApiPayload = () => {
    const payload = filters?.filter?.reduce((prev, next) => {
      const obj = { ...prev };
      obj[next.property.name] = obj[next.property.name] ? [...obj[next.property.name], next] : [next];
      return obj;
    }, {});

    let filterParams = {};
    Object.entries(payload).forEach((e: any) => {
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

  const saveNewFilter = async () => {
    try {
      const tempPayload = {
        filterType: 'analysis',
        subFilterType: analysisType,
        filterName: filterName || filters?.filterName,
        filterPayload: [{ ...(createApiPayload()), condition: selCondition }],
      };
      const result = await projectApi.saveNewFilter(tempPayload);
      setSavedFilters((prev) => [...prev, { filterName, _id: result.savedFilter._id }]); // set the id from response.
      setPayload({ filterName, id: result.savedFilter._id, filter: filters?.filter });
      handleToastOpen({
        status: true,
        message: result.message
      });
      setSaveFilterDialog(false);
      // onClose();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
    setFilterName('');
  };

  const updateFilter = async () => {
    try {
      const tempPayload = {
        filterType: 'analysis',
        subFilterType: analysisType,
        filterName: filterName || filters?.filterName,
        filterPayload: [{ ...createApiPayload(), condition: selCondition }],
      };
      const result = await projectApi.updateFilterDetail(filters.id, tempPayload);
      handleToastOpen({
        status: true,
        message: result.message
      });
      setSaveFilterDialog(false);
      setChangesSaved(true);
      // setSearchCondition({ ...searchCondition, active: selCondition });
      // onClose();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
  };

  const applyFilters = (isUpdate = false) => {
    setCurrentMode('active');
    if (isUpdate) {
      updateFilter();
    }
    getFilteredData();
    setSearchCondition({ ...searchCondition, active: selCondition });
    onClose();
  };

  return (
    <>
      <Toast />
      <Dialog
        onClose={onClose}
        open={open}
        PaperProps={{
          sx: {
            maxWidth: 980,
            width: '100%'
          }
        }}
        {...other}
      >
        <DialogTitle
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            display: 'flex'
          }}
        >
          <Box display="flex" alignItems="center">
            <Typography
              color="textPrimary"
              variant="inherit"
              sx={{ mr: 2 }}
            >
              {filters?.filterName || 'Filter'}
            </Typography>
            {/* {
              filters?.filterName && (
                <Button
                  color="primary"
                  size="small"
                  startIcon={<SaveIcon />}
                  sx={{ mr: 2, ml: 2 }}
                  variant="outlined"
                  disabled={filters?.filter?.some((e) => e?.value === '')}
                  onClick={() => { updateFilter(); getFilteredData(); }}
                >
                  Save
                </Button>
              )
            } */}
            <Button
              color="primary"
              size="small"
              startIcon={<SaveIcon />}
              variant="outlined"
              disabled={filters?.filter?.some((e) => e?.value === '') || filters?.filter?.some((e) => (analysisType !== 'storage' && analysisType !== 'storage-adv') && e?.property?.name?.toLowerCase()?.includes('size') && !e?.value?.split(' ')[0]?.length)}
              onClick={() => setSaveFilterDialog(true)}
            >
              Save as New Filter
            </Button>
          </Box>
          <Box display="flex">
            <Box display="flex" marginRight="10px">
              <Button size="small" onClick={() => setSelCondition('and')} variant={selCondition === 'and' ? 'contained' : 'outlined'}>AND</Button>
              <Button size="small" onClick={() => setSelCondition('or')} variant={selCondition === 'or' ? 'contained' : 'outlined'}>OR</Button>
            </Box>
            <IconButton
              onClick={onClose}
              size="small"
            >
              <XIcon
                fontSize="small"
                sx={{ color: 'text.primary' }}
              />
            </IconButton>
          </Box>

        </DialogTitle>
        <DialogContent>
          <Box border="2px solid rgba(255,255,255,0.2)" borderRadius="5px" margin="10px" padding="20px">

            {filters?.filter?.length > 0 && filters?.filter?.map((filter, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <Fragment key={index}>
                <FilterDialogItem
                  filter={filter}
                  // filter={editMode ? editData : filter}
                  index={index}
                  // onAddFilter={addFilter}
                  onRemoveFilter={removeFilter}
                  onOperatorChange={handleOperatorChange}
                  onPropertyChange={handlePropertyChange}
                  onValueChange={handleValueChange}
                  operators={operators}
                  properties={properties}
                  analysisType={analysisType}
                />
              </Fragment>
            ))}
          </Box>
        </DialogContent>
        <ConfirmationDialog
          message="Save currently set filter settings"
          onCancel={() => {
            setSaveFilterDialog(false);
            setFilterName('');
          }}
          disabled={false}
          onConfirm={() => { filterName?.length > 0 && filterName?.match(/^[a-zA-Z0-9\s-_]+$/) && (!existingNames?.includes(filterName.trim())) && saveNewFilter(); }}
          open={saveFilterDialog}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title="Save As New Filter"
          extensionField={(
            <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
              <SdInput
                variant="outlined"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                size="small"
                error={saveFilterDialog && (filterName?.length === 0 || !filterName.match(/^[a-zA-Z0-9\s-_]+$/) || (existingNames?.includes(filterName.trim())))}
                helperText={(saveFilterDialog && filterName?.length === 0) ? 'Filter is required' : (existingNames?.includes(filterName.trim()) ? 'This name already exists' : (saveFilterDialog && !filterName.match(/^[a-zA-Z0-9\s-_]+$/)) && 'Name Error')}
              />
            </FormControl>
          )}
        />
        <DialogActions style={{ justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center">
            <Button
              color="primary"
              onClick={() => {
                handleFiltersClear();
              }}
              variant="text"
              sx={{ mr: 2 }}
            >
              Reset
            </Button>
            <Button
              color="primary"
              onClick={() => addFilter(filters?.filter?.length + 1)}
              size="small"
              startIcon={<PlusIcon />}
              variant="outlined"
              sx={{ mr: 2 }}
            >
              Add Dimension
            </Button>

          </Box>
          {/*
          <Button
            color="primary"
            onClick={() => {
              applyFilters(filters?.filterName?.length > 0);
            }}
            disabled={filters?.filter?.some((e) => e?.value === '') || filters?.filter?.some((e) => analysisType !== 'storage' && e?.property?.name?.toLowerCase()?.includes('size') && !e?.value?.split(' ')[0]?.length)}
            variant="contained"
          >
            {filters?.filterName?.length > 0 ? 'Save and Apply' : 'Apply'}
          </Button>
           */}
          <SdButtonGroup
            color="primary"
            onClick={() => {
              applyFilters(filters?.filterName?.length > 0);
            }}
            disabled={filters?.filter?.some((e) => e?.value === '') || filters?.filter?.some((e) => e?.property?.name?.toLowerCase()?.includes('size') && !e?.value?.split(' ')[0]?.length)}
            variant="contained"
            label={filters?.filterName?.length > 0 ? 'Save and Apply' : 'Apply'}
            handleJsonClick={() => setShowJsonPayload(true)}
          />
          {/* {
            !['probe', 'duplicate', 'storage'].includes(analysisType) && (
              <Button
                color="primary"
                onClick={() => {
                  onClose();
                }}
                variant="contained"
              >
                Ok
              </Button>
            )
          } */}

        </DialogActions>
      </Dialog>

      {!!showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        handleToastOpen={handleToastOpen}
        data={[
          {
            jsonData: { ...analysisPayload(), ...createApiPayload() },
            url: analysisType === 'storage-adv' ? '/storageAnalysisStats/filter?' : `/${analysisType}Analysis/filter`,
            urlHeader: analysisType === 'storage-adv' ? 'Submission URL for Storage Analysis(Beta) Data' : `Submission URL for ${capitalize(analysisType)} Analysis Data`,
            jsonHeader: analysisType === 'storage-adv' ? '`Requested API Payload for Storage Analysis(Beta) Data' : `Requested API Payload for ${capitalize(analysisType)} Analysis Data`,
            queryParamHeader: analysisType === 'storage-adv' ? 'Requested API Query Params for Storage Analysis(Beta) Data' : `Requested API Query Params for ${capitalize(analysisType)} Analysis Data`,
            queryParams: {
              jobGuid,
              runId: activeRunId,
            },
            ...(analysisType !== 'probe' && { swaggerLink: analysisType === 'duplication'
              ? '/duplicateAnalysis/postDuplicateanalysisFilter'
              : '/storageAnalysis/postStorageanalysisFilter' })
          },
          ...(analysisType !== 'probe' ? [{
            jsonData: { ...analysisPayload(), ...createApiPayload() },
            url: analysisType === 'storage-adv' ? '/storageAnalysisStats/count' : `/${analysisType}Analysis/count`,
            urlHeader: analysisType === 'storage-adv' ? 'Submission URL for Storage Analysis(Beta) Count' : `Submission URL for ${capitalize(analysisType)} Analysis Count`,
            jsonHeader: analysisType === 'storage-adv' ? 'Requested API Payload for Storage Analysis(Beta) Count' : `Requested API Payload for ${capitalize(analysisType)} Analysis Count`,
            queryParamHeader: analysisType === 'storage-adv' ? 'Requested API Query Params for Storage Analysis(Beta) Count' : `Requested API Query Params for ${capitalize(analysisType)} Analysis Count`,
            queryParams: {
              jobGuid,
              runId: activeRunId
            },
            swaggerLink: analysisType === 'duplication' ? '/duplicateAnalysis/postDuplicateanalysisCount' : '/storageAnalysis/postStorageanalysisCount'
          }] : [])
        ]}
      />
      )}
    </>
  );
};

FilterDialog.propTypes = {
  onApply: PropTypes.func,
  onClear: PropTypes.func,
  onClose: PropTypes.func,
  open: PropTypes.bool,
  operators: PropTypes.array.isRequired,
  properties: PropTypes.array.isRequired,
  addFilter: PropTypes.func,
  clearFilters: PropTypes.func,
  filters: PropTypes.array,
  handleOperatorChange: PropTypes.func,
  handlePropertyChange: PropTypes.func,
  handleValueChange: PropTypes.func,
  removeFilter: PropTypes.func,
  analysisType: PropTypes.string,
  getFilteredData: PropTypes.func,
  setCondition: PropTypes.func,
  filterDetail: PropTypes.any,
  setFilterDetail: PropTypes.func,
  setSavedFilters: PropTypes.object,
  setCurrentMode: PropTypes.func,
  setChangesSaved: PropTypes.func,
  currentMode: PropTypes.string,
  setUpdatedFilterDetails: PropTypes.func,
  searchCondition: PropTypes.string,
  setSearchCondition: PropTypes.func,
  setPayload: PropTypes.func,
  existingNames: PropTypes.array,
  analysisPayload: PropTypes.func,
  activeRunId: PropTypes.string
};
