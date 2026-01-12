/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, Grid, IconButton, Menu, MenuItem, Radio, RadioGroup, styled, Typography } from '@material-ui/core';
import React, { FC, useEffect, useState } from 'react';
import { Plus } from 'src/icons/plus';
import { CloseRounded } from '@material-ui/icons';
import { darkSecondary } from 'src/colors';
import { usePopover } from 'src/hooks/use-popover';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { projectApi } from 'src/api/project';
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
} from '../utils/filter-operators';
import { SdAnalysisDashboardFilterItems } from './sd-analysis-dashboard-filter-items';
import { SdSelect } from './sd-select';

interface DashboardAnalysisFilterDialogProps {
  open: boolean;
  handleClose: () => void;
  appliedFilters: any;
  isEditFilterView: boolean;
  applyFilter: (data: any, condition: string) => void;
  analysisType: string;
  properties: any,
  filteredBy: string;
  setFilteredBy: (id?: string) => void;
  applyTags: (data: string[]) => void;
  appliedTags: any;
  TriggerType: string;
  setShowData: (id?: string) => void;
  showData: string;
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

export const SdAnalysisTriggerFilterDialog: FC<DashboardAnalysisFilterDialogProps> = (props) => {
  const { open, handleClose, appliedFilters, isEditFilterView, applyFilter, analysisType, properties, filteredBy, setFilteredBy, applyTags, appliedTags, TriggerType, setShowData, showData } = props;
  const [filters, setFilters] = useState<any>(isEditFilterView ? appliedFilters?.filters : [{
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
  }]);
  const [condition, setCondition] = useState(isEditFilterView ? appliedFilters?.condition : 'and');
  const [checkFilters, setCheckFilters] = useState(isEditFilterView ? [...appliedTags] : []);
  const [anchorFilterTypeRef, isFilterTypeopen, handleIsFilterTypeOpen, handleIsFilterTypeClose] = usePopover();
  const [tagList, setTagList] = useState(null);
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

  const handlePropertyChange = (value, i) => {
    const temp = [...filters];
    const selectedProperty = properties?.find((property) => property.name === value);

    temp[i] = {
      property: selectedProperty,
      operator: {
        label: '',
        value: '',
        typesAccepted: []
      },
      value: ''
    };
    setFilters(temp);
  };

  const handleOperatorChange = (value, i) => {
    const temp = [...filters];
    const selectedOperator = filterOperators?.find((operator) => operator.value === value);
    temp[i] = {
      ...temp[i],
      operator: selectedOperator,
      value: ''
    };

    setFilters(temp);
  };

  const handleValueChange = (value, i) => {
    const temp = [...filters];
    temp[i] = {
      ...temp[i],
      value
    };
    setFilters(temp);
  };

  const addFilter = () => {
    setFilters([...filters, {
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
    }]);
  };

  const handleReset = () => {
    setFilters([{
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
    }]);
  };

  useEffect(() => {
    if (showData === 'tag') {
      handleReset();
    } else {
      setCheckFilters([]);
    }
  }, [showData]);

  const handleRemoveField = (index) => {
    if (filters?.length > 1) {
      const tempField = [...filters];
      tempField.splice(index, 1);
      setFilters(tempField);
    } else {
      setFilters([{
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
      }]);
    }
  };

  useEffect(() => {
    (async () => {
      setTagList(null);
      try {
        const tags = await projectApi.getActionsTag();
        setTagList([...tags?.result]);
      } catch (err) {
        setTagList([]);
        console.error(err);
      }
    })();
  }, []);

  const handleApplyFilter = async () => {
    setShowData(filteredBy);
    if (filteredBy === 'filters') {
      applyFilter(filters, condition);
    } else {
      applyTags(checkFilters);
    }
  };

  return (
    <Dialog
      PaperProps={{
        sx: {
          width: '100%',
          // height: '672px',
          '.css-x9r57h-MuiModal-root-MuiDialog-root': {
            paddingTop: '10px'
          }
        },
      }}
      maxWidth="lg"
      open={open} onClose={handleClose}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Filters
        {(TriggerType !== 'onCatalogAdd' && TriggerType !== 'onMetadataAdd') && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            width: '100%',
            marginLeft: '40px',
          }}
        >
          <RadioGroup
            name="filterby"
            value={filteredBy}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilteredBy(e?.target?.value)}
          >
            <Grid container direction="row" spacing={0}>
              <Grid item xs={6} md={6} sx={{ display: 'flex' }}>
                <FormControlLabel
                  label="Filters" value="filters" sx={{ fontWeight: '300' }}
                  control={(<Radio />)}
                />
                <FormControlLabel
                  label="Tag" value="tag" sx={{ fontWeight: '300' }}
                  control={(<Radio />)}
                />
              </Grid>
            </Grid>
          </RadioGroup>
        </Box>
        )}
        <Box display="flex" marginRight="10px">
          {false && (
            <>
              <Button size="small" onClick={() => setCondition('or')} variant={condition === 'or' ? 'contained' : 'outlined'}>OR</Button>
              <Button size="small" onClick={() => setCondition('and')} variant={condition === 'and' ? 'contained' : 'outlined'}>AND</Button>
            </>
          )}
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{ color: (theme) => theme.palette.grey[500], ml: '10px' }}
          >
            <CloseRounded fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent style={{ border: '2px solid rgba(255,255,255,0.2)', margin: '4px 40px 24px', padding: '30px 24px 0px' }}>
        {filteredBy === 'filters' ? (
          filters?.map((e, i) => (
            <SdAnalysisDashboardFilterItems
              index={i}
              filter={e}
                // properties={storageFilterProperties}
              properties={properties}
              operators={filterOperators}
              onPropertyChange={handlePropertyChange}
              onOperatorChange={handleOperatorChange}
              onValueChange={handleValueChange}
              handleRemoveField={handleRemoveField}
              allFilters={filters}
              analysisType={analysisType}
            />
          ))
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', mb: 'inherit' }}>
            <Typography
                    // color="textSecondary"
              display="block"
              sx={{ mb: 1 }}
              variant="caption"
              fontSize="16px"
            >
              Tag
            </Typography>
            <Box ref={anchorFilterTypeRef} sx={{ width: '50%', padding: '8px 12px', backgroundColor: '#1E212A', border: '1px solid #7B61FF', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '6px' }} onClick={handleIsFilterTypeOpen}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Typography variant="subtitle2" fontWeight={400}>Filter By Tag</Typography>
                {
                    checkFilters?.length > 0 && (
                      <StyledBadge>{checkFilters?.length}</StyledBadge>
                    )
                  }
              </Box>
              <IconButton sx={{ p: 0 }} onClick={handleIsFilterTypeOpen}>{tagList === null ? <CircularProgress size={20} color="primary" /> : <KeyboardArrowDownIcon sx={{ color: '#506176' }} />}</IconButton>
            </Box>

            <Menu
              anchorEl={anchorFilterTypeRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={isFilterTypeopen}
              onClose={handleIsFilterTypeClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: 'fit-content', minWidth: anchorFilterTypeRef?.current?.clientWidth, maxHeight: '300px' } }}
            //   sx={{ '& .MuiPaper-root': { width: '50%' } }}
            >
              {tagList?.map((item) => (
                <MenuItem
                  key={item} value={item} onClick={() => {
                    let updatedFilters;
                    if (checkFilters?.includes(item)) {
                      updatedFilters = checkFilters?.filter((elem) => elem !== item);
                      setCheckFilters([...updatedFilters]);
                    } else {
                      updatedFilters = [...checkFilters, item];
                    }
                    setCheckFilters(updatedFilters);
                  }} sx={{ gap: '10px' }}
                >
                  <Checkbox sx={{ p: '6px' }} checked={checkFilters?.includes(item)} />
                  {item}
                </MenuItem>
              ))}
            </Menu>
          </Box>
        //   <Box sx={{ width: '50%', mb: 'inherit' }}>
        //     <FormControlLabel
        //       label="Tag"
        //       labelPlacement="start"
        //       style={{
        //         margin: 0,
        //         whiteSpace: 'nowrap',
        //         width: '100%',
        //         justifyContent: 'space-between',
        //       }}
        //       control={(
        //         <Box sx={{ width: '100%', pl: '24px' }}>
        //           <SdSelect
        //             name="tag"
        //             placeholder="Select Tag"
        //             // value={formik?.values?.triggerType}
        //             onChange={(e) => {
        //             //   formik.setFieldValue('triggerType', e?.target?.value);
        //             }}
        //             // error={!!(formik?.touched?.triggerType && formik?.errors?.triggerType && !formik?.values?.triggerType)}
        //             // helperText={formik?.touched?.triggerType && !formik?.values?.triggerType && formik?.errors?.triggerType}
        //           >
        //             <MenuItem key="automation" value="automation">Automation</MenuItem>
        //             <MenuItem key="onCatalogAdd" value="onCatalogAdd">On Catalog</MenuItem>
        //           </SdSelect>
        //         </Box>
        //       )}
        //     />
        //   </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ display: 'flex', alignItems: 'center', justifyContent: filteredBy === 'filters' ? 'space-between' : 'end' }}>
        {filteredBy === 'filters' && (
        <Box sx={{ display: 'flex', gap: '16px' }}>
          <Button variant="text" onClick={() => handleReset()}>Reset</Button>
          <Button
            variant="outlined"
            startIcon={<Plus />}
            disabled={filters?.some((e) => e?.property?.label === '' || !e?.value?.length)}
            onClick={() => addFilter()}
          >
            Add Filter
          </Button>
        </Box>
        )}
        <Button disabled={filteredBy === 'filters' ? filters?.some((e) => e?.property?.label === '' || !e?.value?.toString()?.length) : !checkFilters?.length} onClick={() => { handleApplyFilter(); }}>Apply</Button>
      </DialogActions>
    </Dialog>
  );
};
