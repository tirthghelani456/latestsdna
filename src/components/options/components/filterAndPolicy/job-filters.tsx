import React, { useEffect, useRef, useState, useContext } from 'react';
import { Box, Typography, FormControl, MenuItem, Select, FormGroup, Grid, Button, OutlinedInput, InputAdornment, IconButton, styled, Table, TableHead, TableRow, TableCell, Checkbox, TableBody, ListItemIcon, ListItemButton, Tooltip, ListItemText } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import { projectApi } from 'src/api/project';
import { darkPrimary, lightNeutral } from 'src/colors';
import debounce from 'src/shared/utils/debounce';
import SearchIcon from '@mui/icons-material/Search';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { ProjectContext } from 'src/contexts/project-context';
import useToast from 'src/hooks/use-toast';
import { SdInput } from 'src/shared/components/sd-input';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';

const SectionDiv = styled('div')(
  (() => ({
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
const JobFilters = ({ data, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData, setIsRightSideTableHasData }: any) => {
  const [rightSideTableData, setRightSideTableData] = useState([]);
  const [filterInfoOpen, handleOpenFilterInfo, handleCloseFilterInfo] = useDialog();
  const [selectJobFile, setSelectJobFile] = useState(data?.filtersetting || '');
  const [selectFileType, setSelectFileType] = useState(0);
  const [allData, setAllData] = useState([]);
  const [searchedValue, setSearchedValue] = useState('');
  const [filterGroup, setFilterGroup] = useState([]);
  const [leftChecked, setLeftChecked] = useState([]);
  const [rightChecked, setRightChecked] = useState([]);
  const [customExtensions, setCustomExtensions] = useState('');
  const { setFilterExists, filterExists } = useContext(ProjectContext);
  const [initialRightSideData, setInitialRightSideData] = useState([]);
  const [initialLeftSideTableData, setInitialLeftSideTableData] = useState([]);
  const [leftSideTableData, setLeftSideTableData] = useState([]);
  const [addCustomExtensionOpen, handleOpenCustomExtension, handleCloseCustomExtension] = useDialog();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [customExtError, setCustomExtError] = useState(null);

  const handleChangeData = (value, display) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === display ? { name: display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: display, value }]);
    }
  };

  const isInitial = useRef(false);

  const handleSortData = (tableData: any) => {
    tableData.sort((a, b) => {
      const extensionA = a?.extension?.replace(/^\./, '').toLowerCase();
      const extensionB = b?.extension?.replace(/^\./, '').toLowerCase();

      if (extensionA < extensionB) {
        return -1;
      } if (extensionA > extensionB) {
        return 1;
      }
      return 0;
    });
  };

  useEffect(() => {
    if (selectJobFile !== (data?.filtersetting || '')) {
      if ((selectJobFile === 'INCLUDE' || 'EXCLUDE') && (rightSideTableData?.length <= 0)) {
        setIsRightSideTableHasData(true);
        setFilterExists(true);
      }
      if ((selectJobFile === 'INCLUDE' || 'EXCLUDE') && (rightSideTableData?.length)) {
        setIsRightSideTableHasData(false);
        setFilterExists(false);
      }
      if (selectJobFile === 'NONE') {
        setIsRightSideTableHasData(false);
        setFilterExists(false);
      }
      handleChangeData(false, 'Filters');
    } else if (isInitial.current
      // && (initialRightSideData.length !== rightSideTableData.length)
      && (JSON.stringify(initialRightSideData) !== JSON.stringify(rightSideTableData))) {
      if (rightSideTableData?.length > 0) {
        setIsRightSideTableHasData(false);
        setFilterExists(false);
      }
      handleChangeData(false, 'Filters');
    } else {
      handleChangeData(true, 'Filters');
    }
  }, [selectJobFile, selectFileType, rightSideTableData, filterExists]);

  useEffect(() => {
    if (initialLeftSideTableData?.length) {
      if (selectJobFile !== 'NONE' && (rightSideTableData?.length <= 0)) {
        setIsRightSideTableHasData(true);
        setFilterExists(true);
      }
    }
  }, [rightSideTableData, initialLeftSideTableData]);

  const getFilterGroups = async () => {
    try {
      const resp = await projectApi.getFilterGroups();
      setFilterGroup(resp);
    } catch (error) {
      console.log(error);
    }
  };
  const getFilterFileExtensions = async (current = 0) => {
    setSearchedValue('');
    try {
      const resp = await projectApi.getFilterFileExtensions(current);
      if (current === 0) {
        const rightTableData = data?.['job-filter'] ? data?.['job-filter']?.map((i) => (current === 0 ? [...resp] : [...allData]).find((item) => item.extension === i)).filter((i) => i) : [];
        handleSortData(rightTableData);
        setAllData(resp);
        setRightSideTableData(rightTableData);
        setInitialRightSideData(rightTableData);
        isInitial.current = true;
      }
      setInitialLeftSideTableData(resp);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getFilterGroups();
    getFilterFileExtensions();
  }, []);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        filterType: selectJobFile,
        filters: rightSideTableData.map((i) => i.extension)
      };
      if ((selectJobFile === 'INCLUDE' || 'EXCLUDE') && (rightSideTableData?.length)) {
        getData(optionData);
      }
      if (selectJobFile === 'NONE') {
        getData(optionData);
      }
    }
  }, [isSaveChangesClicked]);

  const handleToggle = (value, position) => () => {
    if (position === 'left') {
      const isCheckedItem = leftChecked.find((i) => i.id === value.id);
      if (isCheckedItem) {
        setLeftChecked(leftChecked.filter((i) => i.id !== value.id));
      } else {
        setLeftChecked([...leftChecked, value]);
      }
    } else {
      const isCheckedItem = rightChecked.find((i) => i.id === value.id);
      if (isCheckedItem) {
        setRightChecked(rightChecked.filter((i) => i.id !== value.id));
      } else {
        setRightChecked([...rightChecked, value]);
      }
    }
  };
  const handleToggleAll = (items, position) => () => {
    if (position === 'left') {
      if (items.length === leftChecked.length) {
        setLeftChecked([]);
      } else {
        setLeftChecked(items);
      }
    } else if (items.length === rightChecked.length) {
      setRightChecked([]);
    } else {
      setRightChecked(items);
    }
  };

  const handleAllRight = () => {
    const result = leftSideTableData.map((i) => {
      if (rightSideTableData.find((item) => item.extension === i.extension)) {
        return null;
      }
      return i;
    }).filter((i) => i);
    const sortData = [...rightSideTableData, ...result];
    handleSortData(sortData);
    const removeCheckedItem = initialLeftSideTableData.filter((i) => {
      if (sortData.find((item) => item.extension === i.extension)) {
        return false;
      }
      return true;
    });
    setRightSideTableData([...sortData]);
    setInitialLeftSideTableData(removeCheckedItem);
    setLeftChecked([]);
  };
  const handleAddCustomExtension = async () => {
    try {
      const result = await projectApi.addCustomFileExtensions(customExtensions);
      // if (selectFileType === 4) {
      getFilterFileExtensions(0);
      // }
      if (result?.success === 1) {
        handleToastOpen({
          status: true,
          message: result.message
        });
      }
    } catch (error) {
      handleToastOpen({
        status: false,
        message: 'Something went wrong'
      });
    }
    handleCloseCustomExtension();
    setCustomExtensions('');
    setSearchedValue('');
  };

  const handleCheckedRight = () => {
    const result = leftChecked.map((i) => {
      if (rightSideTableData.find((item) => item.extension === i.extension)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = initialLeftSideTableData.filter((i) => {
      if (leftChecked.find((item) => item.extension === i.extension)) {
        return false;
      }
      return true;
    });

    const sortData = [...rightSideTableData, ...result];
    handleSortData(sortData);
    setRightSideTableData([...sortData]);
    setInitialLeftSideTableData(removeCheckedItem);
    setLeftChecked([]);
  };

  const handleCheckedLeft = () => {
    const result = rightChecked.map((i) => {
      if (initialLeftSideTableData.find((item) => item.extension === i.extension)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = rightSideTableData.filter((i) => {
      if (rightChecked.find((item) => item.extension === i.extension)) {
        return false;
      }
      return true;
    });

    setInitialLeftSideTableData([...initialLeftSideTableData, ...result]);
    handleSortData(removeCheckedItem);
    setRightSideTableData(removeCheckedItem);
    setRightChecked([]);
  };

  const handleAllLeft = () => {
    const result = rightSideTableData.map((i) => {
      if (initialLeftSideTableData.find((item) => item.extension === i.extension)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    setInitialLeftSideTableData([...initialLeftSideTableData, ...result]);
    setRightSideTableData([]);
    setRightChecked([]);
  };

  // const handleSearchedFileType = (event) => {
  //   setSearchedValue(event.target.value);
  //   if (event.target.value) {
  //     debounce(() => {
  //       const filterItem = leftSideTableData.filter((i) => (i.extension).toLowerCase().includes((event.target.value).toLowerCase()));
  //       setLeftSideTableData(filterItem);
  //     }, 1000);
  //   } else {
  //     getFilterFileExtensions(selectFileType);
  //   }
  // };

  useEffect(() => {
    if (searchedValue?.length > 0) {
      debounce(() => {
        const filterItem = initialLeftSideTableData.filter((i) => (i.extension).toLowerCase().includes((searchedValue).toLowerCase()));
        setLeftSideTableData(filterItem);
      }, 1000);
    } else {
      setLeftSideTableData(initialLeftSideTableData);
    }
  }, [searchedValue, initialLeftSideTableData]);

  // useEffect(() => {

  // }, [customExtensions]);
  const customList = (title: React.ReactNode, items, position) => (
    <Box>
      <Table size="small">
        <TableHead sx={{ position: 'sticky', top: 0, zIndex: 1 }}>
          <TableRow sx={{ backgroundColor: darkPrimary.dark }}>
            <TableCell sx={{ p: 0 }} colSpan={2}>
              <Checkbox
                onClick={handleToggleAll(items, position)}
                data-testid="fileTypeExtension"
                checked={
                  position === 'left' ? leftSideTableData.length && leftChecked.length === items.length : rightSideTableData.length && rightChecked.length === items.length
                }
                disabled={items.length === 0}
                inputProps={{
                  'aria-label': 'all items selected'
                }}
              />
              &nbsp; &nbsp;&nbsp;
              Extension
            </TableCell>
            <TableCell sx={{ p: 0 }} align="center">
              Description
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody
          sx={{
            bgcolor: 'background.paper',
            overflow: 'auto'
          }}
        >
          {items.map((value) => {
            const labelId = `transfer-list-all-item-${value?.id}-label`;
            const selected = position === 'left' ? !!leftChecked.find((i) => i?.id === value?.id) : !!rightChecked.find((i) => i?.id === value?.id);
            return (
              <TableRow
                hover
                onClick={handleToggle(value, position)}
                selected={selected}
              >
                <TableCell sx={{ p: 0 }} colSpan={2} align="left">
                  <ListItemIcon>
                    <Checkbox
                      checked={selected}
                      tabIndex={-1}
                      disableRipple
                      inputProps={{
                        'aria-labelledby': labelId
                      }}
                    />
                    <ListItemButton sx={{ p: 0 }}>
                      <InsertDriveFileIcon sx={{ minWidth: 'auto', mx: 2, color: lightNeutral[600] }} />
                      {/* <ListItemIcon sx={{ minWidth: 'auto', mr: 1.5 }} dangerouslySetInnerHTML={{ __html: value?.imgLocation }} /> */}
                      <Tooltip title={value?.extension}>
                        <ListItemText
                          id={labelId}
                          primary={<Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100px' }}>{value?.extension}</Typography>}
                        // primary={value?.extension}
                        />
                      </Tooltip>
                    </ListItemButton>
                  </ListItemIcon>
                </TableCell>

                <TableCell sx={{ p: 0 }} align="left">
                  <Tooltip title={value?.description}>
                    <Typography variant="body2" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }}>
                      {value?.description}
                    </Typography>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );

  const handleDisableCustomExtension = (custExt) => {
    const dotNotIncluded = !custExt.includes('.');
    const alreadyExist = allData.some((itm) => itm.extension === custExt);
    if (dotNotIncluded || alreadyExist) {
      setCustomExtError(dotNotIncluded ? 'Extension should start with (.)' : 'Extension already exists.');
    } else {
      setCustomExtError(null);
    }
  };
  return (
    <SectionDiv id={data?.key}>
      <Toast />
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Filter by Extensions
          <IconButton onClick={handleOpenFilterInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Add filters to include or exclude files by extensions</Typography>
      </Box>
      <Box sx={{ mt: '20px' }}>
        <FormGroup>
          <Typography variant="subtitle2" fontWeight="light">Please specify the filtering option you would like to use for this job </Typography>
          <FormControl sx={{ width: '507px', mt: '4px' }}>
            <Select
              size="small" data-testid="jobFilter" value={selectJobFile} onChange={(e) => {
                if ((e.target.value === 'NONE' || 'INCLUDE' || 'EXCLUDE') && (e.target.value !== data?.filtersetting)) {
                  setRightSideTableData([]);
                } else {
                  handleSortData(initialRightSideData);
                  setRightSideTableData(initialRightSideData);
                }
                setSelectJobFile(e.target.value);
              }}
            >
              <MenuItem value="NONE" data-testid="noFilter">No Filters (Select all files)</MenuItem>
              <MenuItem value="INCLUDE" data-testid="include">INCLUDE  (Select only files that match the selected extentions)</MenuItem>
              <MenuItem value="EXCLUDE" data-testid="exclude">EXCLUDE (Do not select files that match the selected extentions)</MenuItem>
            </Select>
          </FormControl>
        </FormGroup>
        <FormGroup sx={{ mt: '10px' }}>
          <Typography variant="subtitle2" fontWeight="light">File type filter</Typography>
          <FormControl sx={{ width: '507px', mt: '4px' }}>
            <Select
              size="small"
              value={selectFileType}
              data-testid="fileTypeFilter"
              onChange={(e) => {
                getFilterFileExtensions(+e.target.value);
                setSelectFileType(+e.target.value);
                setSearchedValue('');
              }}
            >
              {
                filterGroup.map((item) => (
                  <MenuItem value={item.id} data-testid={`filter-${item.value}`} key={item.id}>{item.value}</MenuItem>
                ))
              }
            </Select>
          </FormControl>
        </FormGroup>
      </Box>

      <Box sx={{ ml: '10px' }}>
        <Grid container>
          <Grid item xs={5}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mt="25px">
              <Typography variant="subtitle2" fontWeight="light">Choose file type(s) </Typography>
              <FormControl sx={{ width: '242px' }} variant="outlined">
                {/* <OutlinedInput spellCheck={false} size="small" endAdornment={<InputAdornment position="end"><SearchIcon /></InputAdornment>} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} value={searchedValue} id="count" onChange={(e) => handleSearchedFileType(e)} /> */}
                <OutlinedInput spellCheck={false} size="small" endAdornment={<InputAdornment position="end"><SearchIcon /></InputAdornment>} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} value={searchedValue} id="count" onChange={(e) => setSearchedValue(e.target.value)} />
              </FormControl>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: '14px' }}>
          <Grid container justifyContent="space-evenly" alignItems="center">
            <Grid
              item
              style={{
                padding: '0px 2px',
              }}
              xs={5}
              sx={{
                // width: '100%',
                // maxWidth: '462px',
                height: '420px',
                bgcolor: 'background.paper',
                '&::-webkit-scrollbar': {
                  width: 0,
                },
                overflow: 'auto',
                borderRadius: '4px',
                boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)'
              }}
            >
              {customList('Choices', leftSideTableData, 'left')}
            </Grid>
            <Grid
              item
              style={{
                padding: '0px',
              }}
              xs={2}
            >
              <Grid container direction="column" alignItems="center">
                <Button
                  sx={{ my: 0.5, minWidth: '14px', border: (leftSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (leftSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                  variant="outlined"
                  size="small"
                  onClick={handleAllRight}
                  disabled={(leftSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE')}
                  aria-label="move all right"
                  data-testid="filterMoveAllRight"
                >
                  <KeyboardDoubleArrowRightIcon sx={{ color: (leftSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                </Button>
                <Button
                  sx={{ my: 0.5, minWidth: '14px', border: (leftChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (leftChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                  variant="outlined"
                  size="small"
                  onClick={handleCheckedRight}
                  disabled={(leftChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE')}
                  aria-label="move selected right"
                  data-testid="filterSelectedRight"
                >
                  <KeyboardArrowRightIcon sx={{ color: (leftChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                </Button>
                <Button
                  sx={{ my: 0.5, minWidth: '14px', border: (rightChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (rightChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                  variant="outlined"
                  size="small"
                  onClick={handleCheckedLeft}
                  disabled={(rightChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE')}
                  aria-label="move selected left"
                  data-testid="filterMoveSelectedLeft"
                >
                  <KeyboardArrowLeftIcon sx={{ color: (rightChecked.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                </Button>
                <Button
                  sx={{ my: 0.5, minWidth: '14px', border: (rightSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: (rightSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                  variant="outlined"
                  size="small"
                  onClick={handleAllLeft}
                  disabled={(rightSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE')}
                  aria-label="move all left"
                  data-testid="filterMoveAllLeft"
                >
                  <KeyboardDoubleArrowLeftIcon sx={{ color: (rightSideTableData.length !== 0 ? selectJobFile === 'ALLFILES' : true) || (selectJobFile === 'NONE') ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                </Button>
              </Grid>
            </Grid>
            <Grid
              item
              style={{ padding: '0px 2px' }}
              xs={5}
              sx={{
                width: '100%',
                maxWidth: '462px',
                height: '420px',
                bgcolor: 'background.paper',
                '&::-webkit-scrollbar': {
                  width: 0,
                },
                overflow: 'auto',
                borderRadius: '4px',
                boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)'
              }}
            >
              {customList('Chosen', rightSideTableData, 'right')}
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ mt: '18px' }}>
          <Button
            startIcon={<AddRoundedIcon />}
            onClick={handleOpenCustomExtension}
            variant="outlined"
            data-testid="CustomExtension"
          >
            Add custom extension
          </Button>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Enter custom extension(s) with comma separated values if entering multiple extensions at once (Eg: .jpg,.txt)"
        onCancel={() => {
          handleCloseCustomExtension();
          setCustomExtensions('');
        }}
        onConfirm={handleAddCustomExtension}
        open={addCustomExtensionOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        disabled={customExtError?.length > 0}
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title={window.location.hostname}
        variant="warning"
        extensionField={(
          <FormControl fullWidth variant="outlined" sx={{ mt: 2.5 }}>
            <SdInput
              variant="outlined"
              spellCheck={false} size="small" data-testid="extension" value={customExtensions} onChange={(e) => {
                setCustomExtensions(e.target.value);
                handleDisableCustomExtension(e.target.value);
              }} helperText={customExtError || ''} error={customExtError?.length > 0}
            />
          </FormControl>
        )}
      />
      <ConfirmationDialog
        message="This options allows file extention filters to be specified. The filters allows for files of a certain extension to be included or excluded from the run."
        open={filterInfoOpen}
        onCancel={handleCloseFilterInfo}
      />
    </SectionDiv>
  );
};

export default React.memo(JobFilters);
