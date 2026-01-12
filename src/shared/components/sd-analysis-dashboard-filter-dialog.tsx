/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton } from '@material-ui/core';
import React, { FC, useEffect, useState } from 'react';
import { Plus } from 'src/icons/plus';
import { CloseRounded } from '@material-ui/icons';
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

interface DashboardAnalysisFilterDialogProps {
  open: boolean;
  handleClose: () => void;
  appliedFilters: any;
  isEditFilterView: boolean;
  applyFilter: (data: any, condition: string) => void;
  analysisType: string;
  properties: any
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

export const SdAnalysisDashboardFilterDialog: FC<DashboardAnalysisFilterDialogProps> = (props) => {
  const { open, handleClose, appliedFilters, isEditFilterView, applyFilter, analysisType, properties } = props;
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

  const handleApplyFilter = async () => {
    applyFilter(filters, condition);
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
        <Box display="flex" marginRight="10px">
          <Button size="small" onClick={() => setCondition('and')} variant={condition === 'and' ? 'contained' : 'outlined'}>AND</Button>
          <Button size="small" onClick={() => setCondition('or')} variant={condition === 'or' ? 'contained' : 'outlined'}>OR</Button>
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
        {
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
        }
      </DialogContent>
      <DialogActions sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
        <Button disabled={filters?.some((e) => e?.property?.label === '' || !e?.value?.length)} onClick={() => { handleApplyFilter(); }}>Apply</Button>
      </DialogActions>
    </Dialog>
  );
};
