/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { useState, useEffect, useContext } from 'react';
import {
  AppBar,
  Box,
  IconButton,
  List,
  ListItemButton,
  TextField,
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import { darkBackground, darkPrimary } from 'src/colors';
import { Close } from '@material-ui/icons';
import SearchIcon from '@mui/icons-material/Search';
import debounce from 'src/shared/utils/debounce';
import { ResourceUnavailable } from '../resource-unavailable';
import { StatusBadge } from '../status-badge';

interface IClientMachineList {
  dataManagers: any;
  dataManager:string,
  setDataManager: (dataManagerName: string) => void,
  isLoading: boolean
}

const HiddenScrollDiv = styled('div')(() => ({
  overflow: 'auto',
  '&::-webkit-scrollbar': {
    width: 0,
  },
}));

export const DataManagersList = (props: IClientMachineList) => {
  const {
    dataManagers,
    dataManager,
    setDataManager,
    isLoading = false,
  } = props;
  const [clientMachineList, setClientMachineList] = useState([]);
  const [searchedValue, setSearchedValue] = useState('');

  const handleSelectedMachine = (dm) => {
    setDataManager(dm);
    // console.log('Text Content', event.target.textContent);
    localStorage.setItem('clientMachine', dm.clientdesc);
  };

  const handleSearchedClientMachine = (search) => {
    if (search?.length) {
      setSearchedValue(search);
      debounce(() => {
        const searchedData = dataManagers?.filter((item) => item?.clientdesc?.toLowerCase().includes(search.toLowerCase()));
        setClientMachineList(searchedData);
      }, 1000);
    } else {
      debounce(() => {
        setClientMachineList(dataManagers);
      }, 1000);
      setSearchedValue('');
    }
  };

  const handleColor = (item) => {
    let color = '';
    if (item?.isenabled === 'true' && item?.connected === 'true') {
      color = 'rgba(39, 171, 110, 0.5)';
    } else if (item?.isenabled === 'false') {
      color = '#506176';
    } else if (item?.isenabled === 'true' && item?.connected === 'false') {
      color = 'rgba(236, 76, 71, 0.5)';
    }
    return color;
  };

  return (
    <>
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          minWidth: '276px',
          flexDirection: 'column',
          backgroundColor: darkBackground.paper,
        }}
      >
        <HiddenScrollDiv sx={{ backgroundColor: '#1E212A', height: '100%' }}>
          <AppBar component="nav" position="sticky" sx={{ boxShadow: 'none' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                lineHeight: 'unset',
                p: '6px 24px',
                backgroundColor: 'rgba(80, 97, 118, 0.5)',
              }}
            >
              <Typography variant="subtitle1">Data Managers List</Typography>
            </Box>

            <TextField
              placeholder="Search..."
              fullWidth
              size="small"
              variant="outlined"
              value={searchedValue}
              onChange={(event) => handleSearchedClientMachine(event.target.value)}
              InputProps={{
                sx: { borderRadius: '0px', height: '32px', fontSize: '14px', fontWeight: '300' },
                startAdornment: (
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchedValue && (
                  <IconButton
                    sx={{ p: 0 }}
                    onClick={() => {
                      setClientMachineList(dataManagers);
                      setSearchedValue('');
                    }}
                  >
                    <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                  </IconButton>
                ),
              }}
            />

            {isLoading ? (
              <ResourceUnavailable />
            ) : dataManagers?.length ? (
              <>
                <Box sx={{ p: '6px 18px' }}>
                  {dataManagers?.map((item, index) => (
                    <List disablePadding>
                      <ListItemButton
                        data-testid={`cm${index}`}
                        key={`${index.toString()}${item?.clientdesc}key`}
                        sx={{
                          p: '4px',
                          fontSize: '13px',
                          ...(((localStorage.getItem('clientMachine') === item?.clientdesc) || (dataManager === item?.clientdesc)) && {
                            outline: `2px solid ${darkPrimary.main}`,
                          }),
                        }}
                        onClick={(event) => handleSelectedMachine(item)}
                      >
                        <StatusBadge
                          color={handleColor(item)}
                          sx={{
                            mr: 1.5,
                          }}
                        />
                        {item?.clientdesc}
                      </ListItemButton>
                    </List>
                  ))}
                </Box>
              </>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
                <Typography variant="subtitle2">No Data Manager</Typography>
              </Box>
            )}
          </AppBar>
        </HiddenScrollDiv>
      </Box>
    </>
  );
};
