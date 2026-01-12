/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@material-ui/core';
import React, { FC, useEffect, useState } from 'react';
import { projectApi } from 'src/api/project';
import { Plus } from 'src/icons/plus';
import { NotifyFilterDialogItem } from './notify-filter-dialog-items';

interface NotificationsFilterDialogProps {
  open: boolean;
  handleClose: () => void;
  appliedFilters: any;
  isEditFilterView: boolean;
  applyFilter: (data: any, condition: string) => void;
  isApplyLoading: boolean
}

const properties = [
  { label: 'Users', value: 'users' },
  { label: 'Type', value: 'type' },
  { label: 'Action', value: 'action' },
  { label: 'Date & Time', value: 'dateTime' },
];

const operatorsWithoutUsers = [
  { label: 'Jobs', typesAccepted: ['type'], value: 'jobs' },
  { label: 'Access Control', typesAccepted: ['type'], value: 'accessControl' },
  { label: 'Users', typesAccepted: ['type'], value: 'users' },
  { label: 'Queued Tasks', typesAccepted: ['type'], value: 'queuedTasks' },
  { label: 'Create', typesAccepted: ['action'], value: 'create' },
  { label: 'Add', typesAccepted: ['action'], value: 'add' },
  { label: 'Update', typesAccepted: ['action'], value: 'update' },
  { label: 'Delete', typesAccepted: ['action'], value: 'delete' },
  { label: 'Start', typesAccepted: ['action'], value: 'start' },
  { label: 'Stop', typesAccepted: ['action'], value: 'stop' },
  { label: 'Complete', typesAccepted: ['action'], value: 'complete' },
  { label: 'is after', typesAccepted: ['dateTime'], value: 'gt' },
  { label: 'is before', typesAccepted: ['dateTime'], value: 'lt' },
];

export const NotificationsFilterDialog: FC<NotificationsFilterDialogProps> = (props) => {
  const { open, handleClose, appliedFilters, isEditFilterView, applyFilter, isApplyLoading } = props;
  const [operators, setOperators] = useState([]);
  const [filters, setFilters] = useState<any>(isEditFilterView ? appliedFilters?.filters : [{ property: '' }]);
  const [condition, setCondition] = useState(isEditFilterView ? appliedFilters?.condition : 'and');

  useEffect(() => {
    (async () => {
      try {
        const result = await projectApi.getUserList();
        setOperators([...operatorsWithoutUsers, ...result?.map((e) => ({ label: e?.username, typesAccepted: ['users'], value: e?.username }))]);
      } catch (err) {
        console.error('Error:', err);
      }
    })();
  }, []);

  const handlePropertyChange = (value, i) => {
    const temp = [...filters];
    temp[i] = {
      property: value,
      ...((value === 'dateTime') && { operator: '' }),
      value: value === 'dateTime' ? '' : []
    };
    setFilters(temp);
  };

  const handleOperatorChange = (value, i) => {
    const temp = [...filters];
    temp[i] = {
      ...temp[i],
      operator: value,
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
    setFilters([...filters, { property: '' }]);
  };

  const handleReset = () => {
    setFilters([{ property: '' }]);
  };

  const handleRemoveField = (index) => {
    if (filters?.length > 1) {
      const tempField = [...filters];
      tempField.splice(index, 1);
      setFilters(tempField);
    } else {
      setFilters([{ property: '', operator: '', value: '' }]);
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
        </Box>
      </DialogTitle>
      <DialogContent style={{ border: '2px solid rgba(255,255,255,0.2)', margin: '4px 40px 24px', padding: '30px 24px 0px' }}>
        {
          filters?.map((e, i) => (
            <NotifyFilterDialogItem
              index={i}
              filter={e}
              properties={properties}
              operators={operators}
              onPropertyChange={handlePropertyChange}
              onOperatorChange={handleOperatorChange}
              onValueChange={handleValueChange}
              handleRemoveField={handleRemoveField}
              allFilters={filters}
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
            disabled={filters?.some((e) => e?.property === '' || !e?.value?.length)}
            onClick={() => addFilter()}
          >
            Add Filter
          </Button>
        </Box>
        <Button disabled={filters?.some((e) => e?.property === '' || !e?.value?.length) || isApplyLoading} onClick={() => { handleApplyFilter(); }}>Apply</Button>
      </DialogActions>
    </Dialog>
  );
};
