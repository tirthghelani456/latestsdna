/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { AppBar, Box, ButtonGroup, FormControl, FormControlLabel, FormGroup, MenuItem, Popover, Typography, styled, RadioGroup, Radio, Tooltip } from '@material-ui/core';
import { useEffect, useState } from 'react';
import { darkBackground, darkDisabled, darkSecondary } from 'src/colors';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SensorsRoundedIcon from '@mui/icons-material/SensorsRounded';
import { Generations } from 'src/icons/generations';
import { StorageService } from 'src/api/storage-service';
import { SdSelect } from 'src/shared/components/sd-select';
import { Projects } from 'src/icons/projects';
import { TapeIcon } from 'src/icons/tape-icon';
import { projectApi } from 'src/api/project';
import { FileDuplicateIcon } from 'src/icons/file-duplicate';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import SystemUpdateAltIcon from '@mui/icons-material/SystemUpdateAlt';
import { AutocompleteField } from 'src/components/autocomplete-field';

interface IFilterTapes {
  filterTapes?: any,
  setFilterTapes?: (clientMachineDesc: object) => void,
  setSubFilters?: (id: any) => void,
  subFilters?: any,
  setSelectedTag?: (id: string) => void,
  selectedTag?: string
}

const HiddenScrollDiv = styled('div')(
  () => ({
    overflow: 'auto',
    '&::-webkit-scrollbar': {
      width: 0
    },
  })
);

const handleSortData = (data) => {
  data.sort((a, b) => {
    const temp1 = a?.projectName?.toLowerCase();
    const temp2 = b?.projectName?.toLowerCase();

    if (temp1 < temp2) {
      return -1;
    } if (temp1 > temp2) {
      return 1;
    }
    return 0;
  });
};

export const FilterTapes = (props: IFilterTapes) => {
  const { filterTapes, setFilterTapes, setSubFilters, subFilters, setSelectedTag, selectedTag } = props;

  const [dataManager, setDataManager] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const tapeFilterData = JSON.parse(localStorage.getItem('tapeFilters'));

  const generations = [
    // { icon: <Generations sx={{ marginTop: '9px', marginRight: '8px' }} />, name: 'All Generations', value: '' },
    { icon: '', name: 'All Generations', value: '' },
    { icon: '', name: 'L5', value: 'L5' },
    { icon: '', name: 'L6', value: 'L6' },
    { icon: '', name: 'L7', value: 'L7' },
    { icon: '', name: 'L8', value: 'L8' },
    { icon: '', name: 'L9', value: 'L9' },
  ];

  const [projects, setProjects] = useState([{ projectName: 'All Projects', repoName: '' }]);
  const [allTags, setAllTags] = useState([{ tag: 'All Tags', _id: '' }]);

  const open1 = Boolean(anchorEl);
  const id = open1 ? 'simple-popover' : undefined;

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose1 = () => {
    setAnchorEl(null);
  };

  const tapes = [
    // { icon: <TapeIcon sx={{ marginRight: '8px' }} />, name: 'All Tapes', value: 'ALL' },
    { icon: '', name: 'All Tapes', value: '' },
    { icon: '', name: 'Full Tapes', value: 'FULL' },
    { icon: '', name: 'Empty Tapes', value: 'EMPTY' },
    { icon: '', name: 'Unassigned Tapes', value: 'UNASSIGNED' },
  ];

  const verified = [
    // { icon: <CheckCircleOutlineRoundedIcon sx={{ 'svg path': { fill: darkDisabled.contrast } }} />, name: 'Verified/Unverified Tape', value: '', type: 'headerName' },
    { name: 'Verified', value: 'true' },
    { name: 'Unverified', value: 'false' },
    { name: 'Both Verified & Unverified', value: '' },
  ];

  const connectionStatus = [
    // { icon: <SensorsRoundedIcon sx={{ 'svg path': { fill: darkDisabled.contrast } }} />, name: 'Online/Offline Tape', value: '', type: 'headerName' },
    { name: 'Online', value: 'true' },
    { name: 'Offline', value: 'false' },
    { name: 'Both Online & Offline', value: '' },
  ];

  const duplicate = [
    // { icon: <FileDuplicateIcon sx={{ 'svg path': { fill: darkDisabled.contrast } }} />, name: 'Duplicate/Parent Tape', value: '', type: 'headerName' },
    { name: 'Duplicate', value: 'duplicate' },
    { name: 'Parent', value: 'parent' },
    { name: 'Both Duplicate & Parent', value: 'both' },
  ];

  const importStatus = [
    // { icon: <SensorsRoundedIcon sx={{ 'svg path': { fill: darkDisabled.contrast } }} />, name: 'Online/Offline Tape', value: '', type: 'headerName' },
    { name: 'Imported', value: 'true' },
    { name: 'Not Imported', value: 'false' },
    { name: 'Both Imported & Not Imported', value: '' },
  ];

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getClientMachine();
        // const machinesWithTapes = result?.filter((i) => i?.dnaltinstall === 'true' && i?.clienttype === 'EVO');
        const machinesWithTapes = result?.filter((i) => i?.clienttype === 'EVO');
        setDataManager(machinesWithTapes);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getTagList();
        setAllTags((prev) => ([...prev, ...res]));
      } catch (error) {
        console.error(error);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const result = await projectApi.getCollectionProject('false');
        const projectsWithLto = result?.filter((e) => e?.targetType === 'LTO' && e?.projectName?.length);
        handleSortData(projectsWithLto);
        setProjects((prev) => ([...prev, ...projectsWithLto]));
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  return (
    <Box sx={{ display: 'flex', minWidth: '250px', flexDirection: 'column', backgroundColor: darkBackground.paper, height: '100%' }}>
      <HiddenScrollDiv sx={{ backgroundColor: '#1E212A', height: '100%' }}>
        <AppBar component="nav" position="sticky" sx={{ boxShadow: 'none' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', lineHeight: 'unset', p: '6px 24px', backgroundColor: 'rgba(80, 97, 118, 0.5)' }}>
            <Typography variant="subtitle1">
              Filter Tapes
            </Typography>
          </Box>
          <Box>

            <Box padding="10px 12px">
              <SdSelect
                id="dataManager"
                name="dataManager"
                variant="outlined"
                size="small"
                value={subFilters?.dataManager}
                onChange={(event) => {
                  setSubFilters({ ...subFilters, dataManager: event?.target?.value?.toString() });
                  localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, dataManager: event?.target?.value?.toString() }));
                  // setFilterTapes({ ...filterTapes, clientNameFilter: event?.target?.value?.toString() });
                }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              >
                <MenuItem value="">
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>All Data Managers</Typography>
                </MenuItem>
                {
            dataManager?.length > 0
              && dataManager?.map((element) => (
                <MenuItem value={element.clientdesc}>
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element.clientdesc}</Typography>
                </MenuItem>
              ))
          }
              </SdSelect>
            </Box>

            <Box padding="10px 12px">
              <SdSelect
                id="generations"
                name="generations"
                variant="outlined"
                size="small"
                value={subFilters?.tapeGeneration}
                onChange={(event) => {
                  setSubFilters({ ...subFilters, tapeGeneration: event?.target?.value?.toString() });
                  localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, tapeGeneration: event?.target?.value?.toString() }));
                  // setFilterTapes({ ...filterTapes, tapeGeneration: event?.target?.value?.toString() });
                }}
              >
                {
            generations?.length > 0
              && generations.map((element) => (
                <MenuItem value={element?.value}>
                  {/* {element} */}
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element?.name}</Typography>
                </MenuItem>
              ))
          }
              </SdSelect>
            </Box>

            <Box padding="10px 12px">
              <AutocompleteField
                id="projects"
                name="projects"
                options={projects || []}
                getOptionLabel={(option: any) => option?.projectName || 'All Projects'}
                value={projects?.find((p: any) => p?.repoName === subFilters?.projects?.repoName) || null}
                onChange={(event, newValue: any) => {
                  setSubFilters({ ...subFilters, projects: { repoName: newValue?.repoName || '', projectName: newValue?.projectName?.toString() || '' } });
                  localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, projects: { repoName: newValue?.repoName || '', projectName: newValue?.projectName?.toString() || '' } }));
                  // setFilterTapes({
                  //   ...filterTapes,
                  //   tapeArchiveInput: newValue?.repoName || '',
                  // });
                }}
                renderOption={(prop, option: any) => (
                  <MenuItem {...prop} key={option?.repoName}>
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: 400 }}>
                      {option?.projectName}
                    </Typography>
                  </MenuItem>
                )}
              />
            </Box>

            <Box padding="10px 12px">
              <AutocompleteField
                id="tags"
                name="tags"
                options={allTags || []}
                getOptionLabel={(option: any) => option?.tag || 'All Tags'}
                value={allTags?.find((t: any) => t?._id === selectedTag) || null}
                onChange={(event, newValue: any) => {
                  setSelectedTag(newValue?._id || '');
                }}
                renderOption={(prop, option: any) => (
                  <MenuItem {...prop} key={option?._id}>
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: 400 }}>
                      {option?.tag}
                    </Typography>
                  </MenuItem>
                )}
              />
            </Box>

            <Box padding="10px 12px">
              <SdSelect
                id="tapes"
                name="tapes"
                variant="outlined"
                size="small"
                value={subFilters.tapes}
                onChange={(event) => {
                  setSubFilters({ ...subFilters, tapes: event?.target?.value?.toString() });
                  localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, tapes: event?.target?.value?.toString() }));
                  // setFilterTapes({ ...filterTapes, tapeFilterType: event?.target?.value?.toString() });
                }}
              >
                {
            tapes?.length > 0
              && tapes.map((element) => (
                <MenuItem value={element.value}>
                  {element.icon}
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element.name}</Typography>
                </MenuItem>
              ))
          }
              </SdSelect>
            </Box>

            <ButtonGroup aria-label="outlined primary button group" size="large" sx={{ width: '100%' }}>
              <Tooltip
                disableInteractive title={(
                  <div>
                    <div>
                      Verified/Unverified Tape:
                      {' '}
                      {subFilters?.isShowVerifiedTapes === 'true' ? 'Verified' : subFilters?.isShowVerifiedTapes === 'false' ? 'Unverified' : 'Both'}
                    </div>
                    <div>
                      Online/Offline Tape:
                      {' '}
                      {subFilters?.isShowOnlineTapes === 'true' ? 'Online' : subFilters?.isShowOnlineTapes === 'false' ? 'Offline' : 'Both'}
                    </div>
                    <div>
                      Duplicate/Parent Tape:
                      {' '}
                      {subFilters?.isDuplicate === 'duplicate' ? 'Duplicate' : subFilters?.isDuplicate === 'both' ? 'Both' : 'Parent' }
                    </div>
                    <div>
                      Imported/Not Imported Tape:
                      {' '}
                      {subFilters?.isShowImportedTapes === 'true' ? 'Imported' : subFilters?.isShowImportedTapes === 'false' ? 'Not Imported' : 'Both'}
                    </div>
                  </div>
              )}
              >
                <Box sx={{ cursor: 'pointer', width: '100%', padding: '6.5px 7px 6.5px 14px', margin: '10px 12px', backgroundColor: '#1E212A', border: '1px solid rgba(124, 133, 162, 0.5)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={handleClick}>
                  <Typography variant="body2">Show/Hide Tapes</Typography>
                  <ArrowDropDownIcon sx={{ color: darkSecondary.dark }} />
                </Box>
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
              PaperProps={{
                sx: {
                  maxHeight: 'calc(100% - 500px)',
                  border: '1px solid rgba(124, 133, 162, 0.5)',
                  borderRadius: '6px'
                }
              }}
            >

              {/* <Box padding="15px" width="350px" height="470px" border="1px solid rgba(124, 133, 162, 0.5)" borderRadius="6px"> */}
              <Box padding="15px" width="350px">
                <Box display="flex" margin="5px 0px 5px 0px">
                  <CheckCircleOutlineRoundedIcon sx={{ color: darkDisabled.contrast }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: '400', ml: '10px', color: darkDisabled.contrast }}>Verified/Unverified Tape</Typography>
                </Box>
                <FormGroup>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name="row-radio-buttons-group"
                      value={subFilters?.isShowVerifiedTapes}
                      onChange={(e) => {
                        setSubFilters({ ...subFilters, isShowVerifiedTapes: e?.target?.value?.toString() });
                        localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, isVerified: e?.target?.value?.toString() }));
                      }}

                    >
                      {
            verified?.length > 0
              && verified.map((element) => (

                <FormControlLabel
                  label={(<Typography variant="subtitle2" sx={{ fontWeight: '400' }}>{element.name}</Typography>)} value={element.value} control={(
                    <Radio
                      name={element.name}
                      sx={{ ml: '20px' }}
                    />
                       )}
                />

              ))
                  }
                    </RadioGroup>
                  </FormControl>
                </FormGroup>

                <Box display="flex" margin="5px 0px 5px 0px">
                  <SensorsRoundedIcon sx={{ color: darkDisabled.contrast }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: '400', ml: '10px', color: darkDisabled.contrast }}>Online/Offline Tape</Typography>
                </Box>
                <FormGroup>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name="row-radio-buttons-group"
                      value={subFilters?.isShowOnlineTapes}
                      onChange={(e) => {
                        setSubFilters({ ...subFilters, isShowOnlineTapes: e?.target?.value?.toString() });
                        localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, isOnline: e?.target?.value?.toString() }));
                      }}

                    >
                      {
            connectionStatus?.length > 0
              && connectionStatus.map((element) => (
                <FormControlLabel
                  label={(<Typography variant="subtitle2" sx={{ fontWeight: '400' }}>{element.name}</Typography>)} value={element.value} control={(
                    <Radio
                      name={element.name}
                      sx={{ ml: '20px' }}
                    />
)}
                />
              ))
                }
                    </RadioGroup>
                  </FormControl>
                </FormGroup>

                <Box display="flex" margin="5px 0px 5px 0px">
                  <FileDuplicateIcon sx={{ 'svg path': { fill: darkDisabled.contrast } }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: '400', ml: '10px', color: darkDisabled.contrast }}>Duplicate/Parent Tape</Typography>
                </Box>
                <FormGroup>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name="row-radio-buttons-group"
                      value={subFilters?.isDuplicate}
                      onChange={(e) => {
                        setSubFilters({ ...subFilters, isDuplicate: e?.target?.value?.toString() });
                        localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, isDuplicate: e?.target?.value?.toString() }));
                      }}
                    >
                      {
            duplicate?.length > 0
              && duplicate.map((element) => (
                <FormControlLabel
                  label={(<Typography variant="subtitle2" sx={{ fontWeight: '400' }}>{element.name}</Typography>)} value={element.value} control={(
                    <Radio
                      name={element.name}
                      sx={{ ml: '20px' }}
                    />
)}
                />
              ))
          }
                    </RadioGroup>
                  </FormControl>
                </FormGroup>

                <Box display="flex" margin="5px 0px 5px 0px">
                  <SystemUpdateAltIcon sx={{ color: darkDisabled.contrast, fontSize: '20px' }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: '400', ml: '14px', color: darkDisabled.contrast }}>Imported/Not Imported Tape</Typography>
                </Box>
                <FormGroup>
                  <FormControl>
                    <RadioGroup
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name="row-radio-buttons-group"
                      value={subFilters?.isShowImportedTapes}
                      onChange={(e) => {
                        setSubFilters({ ...subFilters, isShowImportedTapes: e?.target?.value?.toString() });
                        localStorage.setItem('tapeFilters', JSON.stringify({ ...tapeFilterData, isImported: e?.target?.value?.toString() }));
                      }}

                    >
                      {
            importStatus?.length > 0
              && importStatus.map((element) => (
                <FormControlLabel
                  label={(<Typography variant="subtitle2" sx={{ fontWeight: '400' }}>{element.name}</Typography>)} value={element.value} control={(
                    <Radio
                      name={element.name}
                      sx={{ ml: '20px' }}
                    />
)}
                />
              ))
          }
                    </RadioGroup>
                  </FormControl>
                </FormGroup>
              </Box>
            </Popover>

            {/* <Box padding="10px 12px">
              <SdSelect
                id="connectionStatus"
                name="connectionStatus"
                variant="outlined"
                size="small"
                value={filterTapes.tapeFilterInput}
                onChange={(event) => {
                  setFilterTapes({ ...filterTapes, tapeFilterInput: event?.target?.value?.toString() });
                }}
              >
                {
            connectionStatus?.length > 0
              && connectionStatus.map((element) => (
                <MenuItem value={element.value}>
                  {element.icon}
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300' }}>{element.name}</Typography>
                </MenuItem>
              ))
          }
              </SdSelect>
            </Box> */}

          </Box>
        </AppBar>
      </HiddenScrollDiv>
    </Box>
  );
};
