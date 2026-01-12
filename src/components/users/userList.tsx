/* eslint-disable no-nested-ternary */
import { useState, useEffect } from 'react';
import { AppBar, Box, IconButton, List, ListItemButton, TextField, Tooltip, Typography, styled } from '@material-ui/core';
import SearchIcon from '@mui/icons-material/Search';
import { AddCircleOutline, Close } from '@material-ui/icons';
import { darkBackground, darkPrimary } from 'src/colors';
import debounce from 'src/shared/utils/debounce';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import CachedIcon from '@mui/icons-material/Cached';
import { ResourceUnavailable } from '../resource-unavailable';

interface IUserList {
  usersList: Array<{ apikey: any; firstname: string; lastname: string; username: string }>,
  setSelectedUserFromList: (id: string) => void;
  handleOpenAddUser: () => void;
  handleOpenDeleteUser: () => void;
  handleRefreshUser: () => void;
  setIsAddUser: (id: boolean) => void;
  isLoading: boolean;
  handleOpenConfirmChange?: () => void;
  isSaveChanges?: boolean;
  isDiscardChanges?: boolean;
  setIsDiscardChanges?: (id: boolean) => void
}

const HiddenScrollDiv = styled('div')(
  () => ({
    overflow: 'auto',
    '&::-webkit-scrollbar': {
      width: 0
    },
  })
);

export const UserList = (props: IUserList) => {
  const { usersList, setSelectedUserFromList, handleOpenAddUser, handleOpenDeleteUser, handleRefreshUser, isLoading, setIsAddUser, handleOpenConfirmChange, isSaveChanges, isDiscardChanges, setIsDiscardChanges } = props;
  const [searchedValue, setSearchedValue] = useState('');
  const [userList, setUserList] = useState([]);
  const [selectCurrentUser, setSelectCurrentUser] = useState(localStorage.getItem('Users') || 'admin');

  useEffect(() => {
    setUserList(usersList);
  }, [usersList]);

  useEffect(() => {
    if (!isSaveChanges && isDiscardChanges) {
      localStorage.setItem('Users', selectCurrentUser);
      setSelectedUserFromList(localStorage.getItem('Users'));
      setIsDiscardChanges(false);
    }
  }, [isSaveChanges, isDiscardChanges]);

  const handleSelectedMachine = (event) => {
    setSelectCurrentUser(event.target.textContent);
    if (isSaveChanges) {
      handleOpenConfirmChange();
    } else {
      localStorage.setItem('Users', event.target.textContent);
      const selectedUser = localStorage.getItem('Users');
      setSelectedUserFromList(selectedUser);
    }
  };

  const handleSearchedUser = (search) => {
    if (search?.length) {
      setSearchedValue(search);
      debounce(() => {
        const searchedData = usersList?.filter((item) => item?.username?.toLowerCase().includes(search.toLowerCase()));
        setUserList(searchedData);
      }, 1000);
    } else {
      debounce(() => {
        setUserList(usersList);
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
              User List
            </Typography>
            <Box display="flex" gap="10px">
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => {
                  handleOpenAddUser();
                  setIsAddUser(true);
                }}
              >
                <Tooltip title="Add User" arrow>
                  <AddCircleOutline />
                </Tooltip>
              </IconButton>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => handleOpenDeleteUser()}
              >
                <Tooltip title="Delete User" arrow>
                  <RemoveCircleOutlineIcon />
                </Tooltip>
              </IconButton>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                onClick={() => handleRefreshUser()}
              >
                <Tooltip title="Refresh User" arrow>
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
            onChange={(event) => handleSearchedUser(event.target.value)}
            InputProps={{
              sx: { borderRadius: '0px', height: '32px', fontSize: '14px', fontWeight: '300' },
              startAdornment: (
                <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
              ),
              endAdornment: searchedValue && (
              <IconButton
                sx={{ p: 0 }}
                onClick={() => {
                  setUserList(usersList);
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
          : userList?.length ? (
            <>
              <Box sx={{ p: '6px 24px' }}>
                {
                 userList?.length && userList?.map((item, index) => {
                   const isSelected = localStorage?.getItem('Users') ? localStorage?.getItem('Users') === item?.username : !!usersList[0]?.username;

                   return (
                     <List
                       disablePadding
                     >
                       <ListItemButton
                         key={`${index.toString()}${item?.username}key`}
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
                         {item?.username}
                       </ListItemButton>
                     </List>
                   );
                 })
                }
              </Box>
            </>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
              <Typography variant="subtitle2">No User List</Typography>
            </Box>
          )
      }
        </AppBar>
      </HiddenScrollDiv>

    </Box>
  );
};
