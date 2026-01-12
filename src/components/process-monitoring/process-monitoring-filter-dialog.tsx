/* eslint-disable react/no-array-index-key */
/* eslint-disable react/jsx-no-duplicate-props */
/* eslint-disable react/prop-types */
/* eslint-disable no-empty-pattern */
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
  ButtonGroup,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  styled,
  Typography
} from '@material-ui/core';
import SaveIcon from '@mui/icons-material/Save';
import { SdInput } from 'src/shared/components/sd-input';
import { operatorsKey, storageFilterProperties, storageNumberKeys } from 'src/shared/utils/analysis-data';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { useMounted } from 'src/hooks/use-mounted';
import { usePopover } from 'src/hooks/use-popover';
import { darkSecondary } from 'src/colors';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { DateField } from 'src/components/date-field';
import { SdSelect } from 'src/shared/components/sd-select';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { X as XIcon } from '../../icons/x';
import type { Filter } from '../../types/filter';
// import { FilterDialogItem } from './filter-dialog-item';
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

const processStatus = ['Started', 'Waiting', 'Completed', 'Failed'];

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
export const ProcessCentralFilterDialog = (props: { open: any; onClose: any; checkStatus: any; setCheckStatus: any; isEditClick: any; setSavedFilterVal: any; editMode: any; editDataID: any; editDataName: any; setAllFilterData: any; allFilterData: any; setDefaultSelCondition: any; DefaultSelCondition: any, getSavedFilters: any, buildQuery: any, paginationModel: any }) => {
  const mounted = useMounted();
  const {
    open,
    onClose,
    checkStatus,
    setCheckStatus,
    isEditClick,
    setSavedFilterVal,
    editMode,
    editDataID,
    editDataName,
    setAllFilterData,
    allFilterData,
    setDefaultSelCondition,
    DefaultSelCondition,
    getSavedFilters,
    paginationModel,
    buildQuery,
  } = props;

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const parsedFilters = JSON.parse(localStorage.getItem('filters'));
  const [saveFilterDialog, setSaveFilterDialog] = useState(false);
  const [filterName, setFilterName] = useState(isEditClick ? editDataName?.length > 0 ? editDataName : '' : '');
  const [anchorFilterTypeRef, isFilterTypeopen, handleIsFilterTypeOpen, handleIsFilterTypeClose] = usePopover();
  const [defaultData, setDefaultData] = useState(isEditClick ? checkStatus : []);
  const [filterList, setFilterList] = useState(isEditClick ? [...allFilterData] : [{ filteredBy: '', status: [], from: '', to: '', processName: '', processType: '', hostname: '', operator: '' }]);
  const [isSaveClick, setIsSaveClick] = useState(false);
  const [selCondition, setSelCondition] = useState(isEditClick ? DefaultSelCondition : 'and');
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const handleFiltersClear = (): void => {
    setFilterList([{ filteredBy: '', status: [], from: '', to: '', processName: '', processType: '', hostname: '', operator: '' }]);
    // clearFilters();
    // onClear?.();
    // onClose?.();
  };

  const handleClose = () => {
    setFilterName('');
    setIsSaveClick(false);
    onClose();
  };

  const saveNewFilter = async () => {
    const statusFilter = filterList.find((item) => item.filteredBy === 'status');
    const dateFilter = filterList.find((item) => item.filteredBy === 'date');
    try {
      const tempPayload = {
        filterType: 'processRun',
        subFilterType: 'process',
        filterName,
        filterPayload: [{ condition: selCondition, payload: [filterList] }],
      };
      const result = await projectApi.saveGroupFilters(tempPayload);
      if (mounted.current) {
        // setReloadList(true);
        // setPayload({ filterName, id: result.savedFilter._id, filter: filters?.filter });
        handleToastOpen({
          status: true,
          message: result.message
        });
        setSaveFilterDialog(false);
        // onClose();
        getSavedFilters();
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    }
  };

  const updateFilter = async () => {
    try {
      const statusFilter = filterList.find((item) => item.filteredBy === 'status');
      const dateFilter = filterList.find((item) => item.filteredBy === 'date');
      const tempPayload = {
        filterType: 'processRun',
        subFilterType: 'process',
        filterName,
        filterPayload: [{ condition: selCondition, payload: [filterList] }],
      };
      const result = await projectApi.updateFilterDetail(editDataID, tempPayload);
      // if (mounted.current) {
      handleToastOpen({
        status: true,
        message: result.message
      });
      // setCheckStatus([...result?.savedFilter?.filterPayload[0]?.status]);
      setSaveFilterDialog(false);
      getSavedFilters();
      // setChangesSaved(true);
      // onClose();
      // }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.error
      });
    } finally {
      setIsSaveClick(false);
    }
  };

  const applyFilters = (isUpdate = false) => {
    saveNewFilter();
    // setCurrentMode('active');
    if (isUpdate) {
      updateFilter();
    }
    // getFilteredData();
    // onClose();
  };

  const onRemoveFilter = (idx) => {
    if (filterList?.length > 1) {
      const temp = filterList?.filter((_, index) => index !== idx);
      setFilterList([...temp]);
    }
  };

  const canAddNewFilter = () => {
    if (filterList?.length === 0) return true;
    const last = filterList[filterList.length - 1];
    if (!last.filteredBy) return false;
    if (last.filteredBy === 'status') return last.status?.length > 0;
    if (last.filteredBy === 'date') return last.from && last.to;
    if (['processName', 'processType', 'hostname'].includes(last?.filteredBy)) {
      return (
        last?.operator?.trim()?.length > 0
      && last?.[last?.filteredBy]?.toString()?.trim()?.length > 0
      );
    }
    return false;
  };

  return (
    <>
      <Toast />
      <Dialog
        onClose={() => handleClose()}
        open={open}
        PaperProps={{
          sx: {
            maxWidth: 980,
            width: '100%'
          }
        }}
        // {...other}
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
              {/* {filters?.filterName || 'Filter'} */}
            </Typography>
            {/* {
              filters?.filterName && (
                <Button
                  color="primary"
                  size="small"
                  startIcon={<SaveIcon />}
                  sx={{ mr: 2, ml: 2 }}
                  variant="outlined"
                  onClick={() => updateFilter()}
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
              onClick={() => setSaveFilterDialog(true)}
            >
              Save as New Filter
            </Button>
          </Box>
          <Box display="flex">
            <Box display="flex">
              <Box display="flex" marginRight="10px">
                <Button size="small" onClick={() => setSelCondition('and')} variant={selCondition === 'and' ? 'contained' : 'outlined'}>AND</Button>
                <Button size="small" onClick={() => setSelCondition('or')} variant={selCondition === 'or' ? 'contained' : 'outlined'}>OR</Button>
              </Box>
            </Box>
            <IconButton
              onClick={() => handleClose()}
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
          <Box border="2px solid rgba(255,255,255,0.2)" borderRadius="5px" flexDirection="column" margin="10px" padding="20px" display="flex">
            {filterList?.map((data, index) => (
              <Box key={`${data?.filteredBy} + ${index}`} sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
                <Box display="flex">
                  <Box width="250px" minWidth="250px" sx={{ display: 'flex', height: 'min-content', marginTop: 'auto', mr: '10px' }}>
                    <FormControl sx={{ flexGrow: 1, ml: '10px' }} variant="outlined">
                      <Typography>Filter By</Typography>
                      <SdSelect
                        placeholder="Filter By"
                        width="100%"
                        value={data?.filteredBy || ''}
                        onChange={(e: any) => {
                          setFilterList((prev) => prev.map((item, i) => (i === index ? { ...item, filteredBy: e.target.value } : item)));
                        }}
                      >

                        <MenuItem disabled={filterList?.some((item) => item.filteredBy === 'status')} value="status">Status</MenuItem>
                        <MenuItem disabled={filterList?.some((item) => item.filteredBy === 'date')} value="date">Date</MenuItem>
                        <MenuItem value="processName">Process Name</MenuItem>
                        <MenuItem value="processType">Process Type</MenuItem>
                        <MenuItem value="hostname">Host Name</MenuItem>

                      </SdSelect>
                    </FormControl>
                  </Box>
                  {data?.filteredBy === 'status' && (
                  <Box width="240px" minWidth="240px" sx={{ display: 'flex', flexDirection: 'column', marginTop: 'auto', ml: '10px' }}>
                    <FormControl sx={{ flexGrow: 1 }}>
                      {/* <Typography sx={{ mb: '4px' }}>Status</Typography> */}
                      {' '}
                      <Box
                        ref={anchorFilterTypeRef}
                        sx={{
                          width: '100%',
                          padding: '6px 12px',
                          backgroundColor: '#1E212A',
                          border: '1px solid rgba(124, 133, 162, 0.5)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderRadius: '6px'
                        }}
                        onClick={handleIsFilterTypeOpen}
                      >
                        <Box sx={{ display: 'flex', gap: '10px' }}>
                          <Typography variant="subtitle2" fontWeight={400}>Status</Typography>
                          {data?.status?.length > 0 && <StyledBadge>{data?.status?.length}</StyledBadge>}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IconButton sx={{ p: 0 }} onClick={handleIsFilterTypeOpen}>
                            <KeyboardArrowDownIcon sx={{ color: '#506176' }} />
                          </IconButton>
                        </Box>
                      </Box>
                    </FormControl>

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
                      sx={{ '& .MuiPaper-root': { width: '250px' } }}
                    >
                      {processStatus.map((item) => (
                        <MenuItem
                          key={item}
                          value={item}
                          onClick={() => {
                            const updatedFilters: any[] = data?.status?.includes(item)
                              ? data?.status.filter((elem: string) => elem !== item)
                              : [...data?.status, item];

                            setDefaultData(updatedFilters);
                            setFilterList((prev) => prev.map((val, i) => (i === index ? { ...val, status: updatedFilters } : val)));
                          }}
                          sx={{ gap: '10px' }}
                        >
                          <Checkbox sx={{ p: '6px' }} checked={data?.status?.includes(item)} />
                          {item}
                        </MenuItem>
                      ))}
                    </Menu>
                  </Box>
                  )}

                  {(data?.filteredBy === 'processName'
                  || data?.filteredBy === 'processType'
                  || data?.filteredBy === 'hostname') && (
                    <Box width="250px" minWidth="250px" sx={{ display: 'flex', height: 'min-content', marginTop: 'auto', mr: '10px' }}>
                      <FormControl sx={{ flexGrow: 1, ml: '10px' }} variant="outlined">
                        <Typography />
                        <SdSelect
                          // placeholder="Filter By"
                          width="100%"
                          value={data?.operator || ''}
                          onChange={(e: any) => {
                            setFilterList((prev) => prev?.map((item, i) => (i === index ? { ...item, operator: e?.target?.value } : item)));
                          }}
                        >
                          <MenuItem value="eq">equal</MenuItem>
                          <MenuItem value="ne">not equal</MenuItem>
                          <MenuItem value="contains">contains</MenuItem>
                          <MenuItem value="notContains">not contains</MenuItem>
                          <MenuItem value="startsWith">starts with</MenuItem>
                          <MenuItem value="endsWith">ends with</MenuItem>

                        </SdSelect>
                      </FormControl>
                    </Box>
                  )}
                  {(data?.filteredBy === 'processName'
                  || data?.filteredBy === 'processType'
                  || data?.filteredBy === 'hostname') && (
                    <Box width="250px" minWidth="250px" sx={{ display: 'flex', height: 'min-content', marginTop: 'auto', mr: '10px' }}>
                      <FormControl sx={{ flexGrow: 1, ml: '10px' }} variant="outlined">
                        <Typography />
                        <SdInput
                          variant="outlined"
                          value={data[data?.filteredBy]}
                          onChange={(e: any) => {
                            setFilterList((prev) => prev?.map((item, i) => {
                              if (i === index) {
                                return { ...item, [data?.filteredBy]: e?.target?.value
                                };
                              }
                              return item;
                            }));
                          }}
                          size="small"
                        />
                      </FormControl>
                    </Box>
                  )}

                  {data?.filteredBy === 'date' && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: '240px',
                        minWidth: '240px',
                        ml: '10px'
                      }}
                    >
                      <FormControl sx={{ flexGrow: 1 }} variant="outlined">
                        <Typography>From</Typography>
                        <DateField
                          mask="____-__-__"
                          fullWidth
                   // label="From"
                          format="yyyy-MM-dd"
                          onChange={(date: any) => setFilterList((prev) => prev.map((val, i) => (i === index ? { ...val, from: date?.toISOString() } : val)))}
                          error={isSaveClick && (data?.to?.length > 0 && !data?.from?.length)}
                          helperText={isSaveClick && (data?.to?.length > 0 && !data?.from?.length) && 'This field is required.'}
                          value={data?.from}
                        />
                      </FormControl>

                    </Box>
                  )}
                  {data?.filteredBy === 'date' && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: '240px',
                        minWidth: '240px',
                        ml: '10px'
                      }}
                    >
                      <FormControl sx={{ flexGrow: 1, ml: '10px' }} variant="outlined">
                        <Typography>To</Typography>
                        <DateField
                          mask="____-__-__"
                          fullWidth
                  // label="To"
                          format="yyyy-MM-dd"
                          onChange={(date: any) => setFilterList((prev) => prev.map((val, i) => (i === index ? { ...val, to: date?.toISOString() } : val)))}
                          value={data?.to}
                          minDate={new Date(data?.from)}
                          error={isSaveClick && (data?.from?.length > 0 && !data?.to?.length)}
                          helperText={isSaveClick && (data?.from?.length > 0 && !data?.to?.length) && 'This field is required.'}
                        />
                      </FormControl>

                    </Box>
                  )}
                </Box>
                <Box
                  sx={{
                    width: '40px',
                    height: 'auto',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    ml: '20px' // spacing from other boxes
                  }}
                >
                  <Button
                    onClick={() => onRemoveFilter(index)}
                    size="small"
                    sx={{ color: 'text.secondary', marginTop: '10px', marginLeft: '7px' }}
                    variant="text"
                  >
                    <RemoveCircleOutlineRoundedIcon sx={{ color: '#7C85A2' }} />
                  </Button>
                </Box>
              </Box>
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
          onConfirm={() => { filterName?.length > 0 && applyFilters(editMode); }}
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
                // error={saveFilterDialog && (filterName?.length === 0 || !filterName.match(/^[a-zA-Z0-9\s-_]+$/) || (existingNames?.includes(filterName.trim())))}
                // helperText={(saveFilterDialog && filterName?.length === 0) ? 'Filter is required' : (existingNames?.includes(filterName.trim())) ? 'This name already exists' : (saveFilterDialog && !filterName.match(/^[a-zA-Z0-9\s-_]+$/) && 'Name Error')}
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
                // setFilterDetail();
              }}
              variant="text"
              sx={{ mr: 2 }}
            >
              Reset
            </Button>
            <Button
              color="primary"
              onClick={() => {
                if (canAddNewFilter()) {
                  setFilterList([...filterList,
                    { filteredBy: '', status: [], from: '', to: '', processName: '', processType: '', hostname: '', operator: '' }
                  ]);
                }
              }}
              // disabled={filterList?.length >= 5}
              size="small"
              startIcon={<PlusIcon />}
              variant="outlined"
              sx={{ mr: 2 }}
            >
              Add Dimension
            </Button>

          </Box>
          <ButtonGroup sx={{ mr: '10px' }}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                setIsSaveClick(true);
                if (filterList?.every((f) => (f?.filteredBy === 'status' && Array.isArray(f?.status) && f?.status?.length > 0)
                || (f?.filteredBy === 'date' && f?.from?.trim() && f?.to?.trim())
              || (['processName', 'processType', 'hostname'].includes(f?.filteredBy) && f?.operator?.trim()?.length > 0 && f[f?.filteredBy]?.toString()?.trim()?.length > 0))) {
                  // (f.filteredBy? === 'processName' && f?.operator?.length > 0 && f.[filteredBy]?.length > 0)
                  if (!editMode) {
                    setDefaultSelCondition(selCondition);
                    setAllFilterData([...filterList]);
                    setCheckStatus(defaultData);
                    if (filterName?.length > 0) {
                      setSavedFilterVal(filterName);
                    }
                  } else {
                    updateFilter();
                  }
                  handleClose();
                }
              }}
            >
              {(!editMode && !filterName?.length) ? 'Apply' : 'Save and Apply'}
            </Button>
            <Button
              onClick={() => setShowJsonPayload(true)}
            >
              <GetJsonIcon sx={{ 'svg path': { fill: 'white' } }} />
            </Button>
          </ButtonGroup>
        </DialogActions>
      </Dialog>
      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[{
          jsonData: {
            conditionType: selCondition,
            query: {
              ...buildQuery(filterList),
              startFrom: paginationModel?.page * paginationModel?.pageSize,
              rowsPerPage: paginationModel?.pageSize
            }
          },
          url: '/processCentral/run/advancedSearch',
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
