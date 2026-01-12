/* eslint-disable no-nested-ternary */
import { useState, useEffect } from 'react';
import { AppBar, Box, IconButton, List, ListItemButton, TextField, Tooltip, Typography, styled } from '@material-ui/core';
import { darkBackground, darkPrimary } from 'src/colors';
import SearchIcon from '@mui/icons-material/Search';
import { AddCircleOutline, Close } from '@material-ui/icons';
import debounce from 'src/shared/utils/debounce';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import CachedIcon from '@mui/icons-material/Cached';
import { ResourceUnavailable } from '../resource-unavailable';

interface IGroupList {
  groupList?: Array<{ groupname: string; groupdesc: string; }>,
  handleOpenAddGroups?: () => void,
  handleOpenDeleteGroups?: () => void,
  refreshGroup?: () => void,
  handleSelectedMachine?: (item: any) => void;
  isLoading: boolean;
}

const HiddenScrollDiv = styled('div')(
  () => ({
    overflow: 'auto',
    '&::-webkit-scrollbar': {
      width: 0
    },
  })
);

export const GroupsList = (props: IGroupList) => {
  const { groupList, handleOpenAddGroups, handleOpenDeleteGroups, handleSelectedMachine, refreshGroup, isLoading } = props;
  const [searchedValue, setSearchedValue] = useState('');
  const [groupsList, setGroupsList] = useState([]);

  useEffect(() => {
    setGroupsList(groupList);
  }, [groupList]);

  const handleSearchedGroup = (search) => {
    if (search?.length) {
      setSearchedValue(search);
      debounce(() => {
        const searchedData = groupList?.filter((item) => item?.groupname?.toLowerCase().includes(search.toLowerCase()));
        setGroupsList(searchedData);
      }, 1000);
    } else {
      debounce(() => {
        setGroupsList(groupList);
      }, 1000);
      setSearchedValue('');
    }
  };

  return (
    <Box sx={{ display: 'flex', minWidth: '276px', flexDirection: 'column', backgroundColor: darkBackground.paper }}>
      <HiddenScrollDiv sx={{ backgroundColor: '#1E212A', height: '100%' }}>
        <AppBar component="nav" position="sticky" sx={{ boxShadow: 'none' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', lineHeight: 'unset', p: '6px 24px', backgroundColor: 'rgba(80, 97, 118, 0.5)' }}>
            <Typography variant="subtitle1">
              Group List
            </Typography>
            <Box display="flex" gap="10px">
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => handleOpenAddGroups()}
              >
                <Tooltip title="Add Group" arrow>
                  <AddCircleOutline />
                </Tooltip>
              </IconButton>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => handleOpenDeleteGroups()}
              >
                <Tooltip title="Delete Group" arrow>
                  <RemoveCircleOutlineIcon />
                </Tooltip>
              </IconButton>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => refreshGroup()}
              >
                <Tooltip title="Refresh Group" arrow>
                  <CachedIcon />
                </Tooltip>
              </IconButton>
            </Box>
          </Box>
          <TextField
            placeholder="Search..."
            fullWidth
            size="small"
            variant="outlined"
            value={searchedValue}
            onChange={(event) => handleSearchedGroup(event.target.value)}
            InputProps={{
              sx: { borderRadius: '0px', height: '32px', fontSize: '14px', fontWeight: '300' },
              startAdornment: (
                <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
              ),
              endAdornment: searchedValue && (
              <IconButton
                sx={{ p: 0 }}
                onClick={() => {
                  setGroupsList(groupList);
                  setSearchedValue('');
                }}
              >
                <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
              </IconButton>
              )
            }}
          />
          {
        isLoading ? <ResourceUnavailable />
          : groupsList?.length ? (
            <>
              <Box sx={{ p: '6px 24px' }}>
                {
                groupsList?.map((item, index) => {
                  const isSelected = localStorage?.getItem('Groups') ? localStorage?.getItem('Groups') === item?.groupname : !!groupList[0]?.groupname;
                  return (
                    <List
                      disablePadding
                    >
                      <ListItemButton
                        key={`${index.toString()}${item?.groupname}key`}
                        sx={{
                          p: '4px',
                          fontSize: '13px',
                          ...(isSelected
                          && {
                            outline: `2px solid ${darkPrimary.main}`
                          })
                        }}
                        onClick={(event) => handleSelectedMachine(event)}
                      >
                        {item?.groupname}
                      </ListItemButton>
                    </List>
                  );
                })
              }
              </Box>
            </>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
              <Typography variant="subtitle2">No Group List</Typography>
            </Box>
          )
      }
        </AppBar>
      </HiddenScrollDiv>
    </Box>
  );
};
