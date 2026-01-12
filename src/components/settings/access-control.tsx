/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useMemo, useContext } from 'react';
import {
  Box,
  Button,
  Switch,
} from '@material-ui/core';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { Grid, IconButton, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { darkPrimary, darkSecondary } from 'src/colors';
import { AddAccessDialog } from 'src/shared/components/addAccessDialog';
import { DeleteOutlined, Edit, Cloud, Storage, Settings } from '@material-ui/icons';
import moment from 'moment';
import PersonIcon from '@mui/icons-material/Person';
import GroupsIcon from '@mui/icons-material/Groups';
import { Clients } from 'src/icons/clients';
import { StorageService } from 'src/api/storage-service';
import { formatStatus } from 'src/shared/utils/commonFunctions';
import { FileSystemAccessIcon } from 'src/icons/file-system-icon';
import { RemoteAccessIcon } from 'src/icons/remote-access-icon';
import { useMounted } from 'src/hooks/use-mounted';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import { DataManagerAccessIcon } from 'src/icons/data-manager-icon';
import axios from 'axios';
import { DataManagerAccessIconDefault } from 'src/icons/data-manager-icon-default';
import { FileSystemAccessIconDefault } from 'src/icons/file-system-icon-default';
import { RemoteAccessIconDefault } from 'src/icons/remote-access-icon-default';
import { useLocation } from 'react-router-dom';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { ConfirmationDialog } from '../confirmation-dialog';
import { DataManagersList } from './data-manager-list';

const filterTabs = [
  {
    label: 'Data Manager',
    value: 'Data Manager'
  },
  {
    label: 'File System',
    value: 'File System'
  },
  {
    label: 'Remote',
    value: 'Remote'
  },
];

const getTooltip = {
  fstrue: 'If global restriction is ON, only admin users will have unrestricted access to all mounted file-systems. Normal users will need an access entry created to get access for read or write purposes.',
  fsfalse: 'If global restriction is OFF, all admin and users will have unrestricted access to all mounted file-systems.',
  remotetrue: 'If global restriction is ON, only admin users will have unrestricted access to all connected remote stores. Normal users will need an access entry created to get access for read or write purposes.',
  remotefalse: 'If global restriction is OFF, all admin and users will have unrestricted access to all connected remote stores.'
};

const AccessList: GridColDef[] = [
  {
    field: 'icon',
    headerName: '',
    width: 10,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { type } = row;

      return (
        <Tooltip title={(type === 'selectedClient' || type === 'users') ? 'Users' : 'Groups'} arrow>
          {(type === 'selectedClient' || type === 'users') ? (
            <PersonIcon sx={{ minWidth: 'auto' }} />
          ) : (
            <GroupsIcon sx={{ minWidth: 'auto' }} />
          )}
        </Tooltip>
      );
    },
  },
  {
    field: 'userName',
    headerName: 'Username',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { userName } = row;

      return (
        <Tooltip title={userName || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {userName}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    field: 'fullName',
    headerName: 'Full Name',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { fullName } = row;

      return (
        <Tooltip title={fullName || ''} arrow>
          <Typography variant="subtitle2" fontWeight={300} noWrap>
            {fullName}
          </Typography>
        </Tooltip>
      );
    },
  },
];

const tabIcons = {
  'Data Manager': <DataManagerAccessIcon sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
  'File System': <FileSystemAccessIcon sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
  Remote: <RemoteAccessIcon sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
};
const tabIconsDefault = {
  'Data Manager': <DataManagerAccessIconDefault sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
  'File System': <FileSystemAccessIconDefault sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
  Remote: <RemoteAccessIconDefault sx={{ fontSize: '32px' }} viewBox="0 0 24 24" />,
};

export const AccessControl = () => {
  const mounted = useMounted();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [tab, setTab] = useState<any>('Data Manager');
  const [isLoading, setIsLoading] = useState(false);
  const [fsAccessList, setFSAccessList] = useState([]);
  const [remoteAccessList, setRemoteAccessList] = useState([]);
  const [addDialog, setAddDialog] = useState(false);
  const [editData, setEditData] = useState({});
  const [deleteId, setDeleteId] = useState('');
  const [userGroups, setUserGroups] = useState<any>({
    users: [],
    groups: []
  });
  const [dataManagers, setDataManagers] = useState([]);
  const [dataManager, setDataManager]: any = useState({});
  const [fsGlobalAccess, setFsGlobalAccess] = useState(false);
  const [remoteGlobalAccess, setRemoteGlobalAccess] = useState(false);
  const [globalAccess, setGlobalAccess] = useState(false);

  const [leftSideListData, setLeftSideListData] = useState(null);
  const [rightSideListData, setRightSideListData] = useState(null);
  const [initialRightSideListData, setInitialRightSideListData] = useState(null);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [userGroupData, setUserGroupData] = useState({
    users: [],
    groups: [],
  });
  const leftSideData = [];
  const rightSideData = [];
  const [allData, setAllData] = useState([]);
  const [isSavechanges, setIsSavechanges] = useState(false);
  const [configList, setConfigList] = useState([]);

  const location: any = useLocation();
  const tabFromNotifications = localStorage.getItem('selectedAccessTab');

  useEffect(() => {
    if (tab === 'File System') {
      setGlobalAccess(fsGlobalAccess);
    } else {
      setGlobalAccess(remoteGlobalAccess);
    }
  }, [tab, fsGlobalAccess, remoteGlobalAccess]);

  // Apis

  const getDataManagers = async () => {
    try {
      const res = await StorageService.getClientMachine();
      setDataManagers(res);
      if (!localStorage.getItem('clientMachine')) {
        localStorage.setItem('clientMachine', res[0]?.clientdesc);
        setDataManager(res[0]);
      } else {
        const currentDataManager = localStorage.getItem('clientMachine');
        setDataManager(res?.find((e) => e?.clientdesc === currentDataManager));
      }
      // editData?.name ?? setFieldValue('dataManager', res[0].clientdesc);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };
  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const res = await projectApi.getGlobalAccess();
        setFsGlobalAccess(res.settings.fsAccessEnabled);
        setRemoteGlobalAccess(res.settings.remoteAccessEnabled);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      } finally {
        setIsLoading(false);
      }
    })();

    (async () => {
      try {
        setIsLoading(true);
        const res = await projectApi.getAccessList();
        setFSAccessList(res.filter((e) => e.configType === 'fileSystem'));
        setRemoteAccessList(res.filter((e) => e.configType === 'remote'));
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      } finally {
        setIsLoading(false);
      }
    })();

    (async () => {
      try {
        const res = await projectApi.getUserGroups();
        setUserGroupData({ users: res.users, groups: res.groups });
        const users = [];
        res.users.forEach((e) => {
          if (e.role.includes('Normal')) {
            users.push({ name: e.username, type: 'user' });
          }
          return null;
        });
        const groups = res.groups.map((e) => ({ name: e.groupname, type: 'group' }));
        setUserGroups({ groups, users });
      } catch (err) {
        console.log('error : ', err);
      }
    })();

    getDataManagers();
  }, []);

  const addNewAccess = async (payload) => {
    try {
      setIsLoading(true);
      const res = await projectApi.addAccess(payload);
      handleToastOpen({
        status: true,
        message: res.message
      });
      if (payload.configType === 'fileSystem') {
        setFSAccessList([...fsAccessList, { ...payload, _id: res.data._id }]);
      } else {
        setRemoteAccessList([...remoteAccessList, { ...payload, _id: res.data._id }]);
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateAccess = async (id, payload) => {
    try {
      setIsLoading(true);
      const res = await projectApi.updateAccess(id, payload);
      if (tab === 'File System') {
        setFSAccessList(fsAccessList.map((e) => (e._id === id ? { ...e, ...payload } : e)));
      } else {
        setRemoteAccessList(remoteAccessList.map((e) => (e._id === id ? { ...e, ...payload } : e)));
      }
      handleToastOpen({
        status: true,
        message: res.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccess = async (id) => {
    const selectedAccess = remoteAccessList.find((e) => e._id === id);
    const selectedRemoteConfig = configList.find((e) => e.name === selectedAccess?.remoteConfig);
    try {
      setIsLoading(true);
      const res = await projectApi.deleteAccess(id);
      handleToastOpen({
        status: true,
        message: res.message
      });
      if (tab === 'File System') {
        setFSAccessList(fsAccessList.filter((e) => e._id !== id));
      } else {
        const result = await StorageService.loadSelectedConfig(selectedAccess?.remoteConfig, selectedRemoteConfig?.id, '');
        await StorageService.updateConfig('edit', selectedAccess?.remoteConfig, result?.remotConfig, selectedRemoteConfig?.id, selectedRemoteConfig?.userids?.replace(`${selectedAccess?.usersGroups},`, ''));
        setRemoteAccessList(remoteAccessList.filter((e) => e._id !== id));
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const setConfigGlobalAccess = async (value) => {
    try {
      const res = await projectApi.setGlobalAccess({ configType: tab === 'File System' ? 'fileSystem' : 'remote', enabled: value });
      if (tab === 'File System') {
        setFsGlobalAccess(value);
      } else {
        setRemoteGlobalAccess(value);
      }
      handleToastOpen({
        status: true,
        message: res.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  // useEffect(() => {
  //   const getUserGroups = async () => {
  //     try {
  //       const result = await projectApi.getUserGroups();
  //       if (mounted.current) {
  //         setUserGroupData({
  //           users: result?.users,
  //           groups: result?.groups,
  //         });
  //       }
  //     } catch (err) {
  //       console.error(err.message);
  //       if (mounted) {
  //         setUserGroupData({
  //           users: [],
  //           groups: [],
  //         });
  //       }
  //     }
  //   };
  // }, []);

  const updatedData = () => {
    userGroupData?.users?.forEach((item, index) => leftSideData.push({
      userName: item?.username,
      fullName: `${item?.firstname}, ${item?.lastname}`,
      type: 'users',
      id: `user${index}`,
    }));

    userGroupData?.groups?.forEach((item, index) => leftSideData.push({
      userName: item?.groupname,
      fullName: `${item?.groupname} group`,
      type: 'groups',
      id: `group${index}`,
    }));

    dataManager?.users?.forEach((item, index) => rightSideData.push({
      userName: item?.split('|')?.[0],
      fullName: item?.split('|')?.[1] !== 'null' ? item?.split('|')?.[1] : `${item?.split('|')?.[0]} group`,
      type: item?.split('|')?.[1] !== 'null' ? 'selectedClient' : 'groups',
      id: `selectedClient${index}`,
    }));

    const lsData = [];

    if (leftSideData?.length > 0) {
      leftSideData.forEach((item) => {
        const present = rightSideData.some((item1) => item.userName === item1.userName);
        if (!present) {
          lsData.push(item);
        }
      });
    }

    setAllData(leftSideData);
    setLeftSideListData(lsData);
    setRightSideListData(rightSideData);
    setInitialRightSideListData(rightSideData);
  };

  useEffect(() => {
    updatedData();
  }, [userGroupData, dataManager]);

  useEffect(() => {
    if (tab === 'Remote') {
      (async () => {
        try {
          const res = await StorageService.getObjectConfigsList();
          setConfigList([...res.filter((e) => e?.provider !== 'sdna-rest-api').map((e) => ({ name: e.name, provider: e.provider, id: e.id, userids: e.userids }))]);
        } catch (err) {
          handleToastOpen({
            status: false,
            message: err.data.message
          });
        }
      })();
    }
  }, [tab, remoteAccessList]);

  const getColumns = useMemo(() => {
    const columns: GridColDef[] = [
      {
        field: 'name',
        headerName: 'Name',
        width: 200,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <span style={{ color: globalAccess === false && 'gray' }}>{row.name}</span>
          );
        }
      },
      {
        field: 'usersGroups',
        headerName: 'User/Group',
        width: 200,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { usersGroups } = row;
          const usersGroupsType = [...userGroups?.groups, ...userGroups?.users]?.find((e) => e?.name === usersGroups)?.type;
          return (
            <Box sx={{ fontWeight: 300, display: 'flex', alignItems: 'center', gap: '6px', }}>
              <IconButton disabled={!globalAccess} sx={{ padding: '0px' }}>
                {usersGroupsType === 'user' ? <PersonIcon sx={{ color: globalAccess === false ? '#585858' : '#7C85A2' }} /> : <GroupsIcon sx={{ color: globalAccess === false ? '#585858' : '#7C85A2' }} />}
              </IconButton>
              <span style={{ fontSize: '14px', color: globalAccess === false && 'gray' }}>{usersGroups}</span>
            </Box>
          );
        },
      },
      {
        field: 'dataManager',
        headerName: 'Data Manager',
        width: 150,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { dataManager: dm } = row;
          return (
            <Box sx={{ fontWeight: 300, display: 'flex', alignItems: 'end', gap: '6px' }}>
              <Clients fontSize="small" sx={{ color: globalAccess === false ? '#585858' : '#7C85A2' }} />
              <span style={{ fontSize: '14px', paddingLeft: '2px', color: globalAccess === false && 'gray' }}>{dm}</span>
            </Box>
          );
        },
      },
      {
        field: 'remoteConfig',
        headerName: 'Remote Config',
        width: 150,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <span style={{ color: globalAccess === false && 'gray' }}>{row.remoteConfig}</span>
          );
        }
      },
      {
        field: 'remoteBucket',
        headerName: 'Remote Bucket',
        width: 150,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <span style={{ color: globalAccess === false && 'gray' }}>{row.remoteBucket?.length > 0 ? row.remoteBucket?.join(', ') : '-'}</span>
          );
        }
      },
      ...(tab === 'File System' ? [{
        field: 'paths',
        headerName: 'Authorized Paths',
        flex: 1,
        renderCell: (params) => {
          const { row: { paths = [] } } = params;
          return (
            <Tooltip title={paths.length > 1 ? (
              <pre style={{ fontSize: '11px', margin: '0px', fontFamily: 'Inter,sans-serif' }}>
                {paths?.join('\n')}
              </pre>
            ) : null}
            >
              <span style={{ color: globalAccess === false && 'gray' }}>
                {paths.length === 0 ? '-' : (paths.length > 1 ? `${paths.length} paths` : paths[0])}
              </span>
            </Tooltip>
          );
        }
      }] : []),
      {
        field: 'expiration',
        headerName: 'Expiration',
        width: 150,
        renderCell: (params) => {
          const { row } = params;
          return (
            <span style={{ color: globalAccess === false && 'gray' }}>{row.expiration ? moment(row.expiration).format('yyyy-MM-DD') : '-'}</span>
          );
        }
      },
      {
        field: 'enable',
        headerName: 'Enable',
        width: 100,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <Switch
              disabled={!globalAccess}
              size="small" checked={row.enabled}
              onChange={(event, value) => updateAccess(row._id, { enabled: value })}
              onClick={(e) => e.stopPropagation()}
            />
          );
        },
      },
      {
        field: 'action',
        headerName: 'Action',
        width: 140,
        sortable: false,
        disableColumnMenu: true,
        renderCell: (params: GridValueGetterParams) => (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton disabled={!globalAccess} sx={{ cursor: 'pointer' }} size="small" color="success" onClick={() => { setEditData({ ...params.row, paths: params?.row?.paths?.map((e, i) => ({ id: i, name: e })) }); setAddDialog(true); }}>
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton disabled={!globalAccess} sx={{ cursor: 'pointer' }} size="small" color="error" onClick={() => setDeleteId(params.row._id)}>
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ];

    if (tab === 'File System') return columns.filter((e) => !['remoteConfig', 'remoteBucket'].includes(e.field));
    return columns;
  }, [tab, fsAccessList, remoteAccessList, userGroups, globalAccess]);

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ width: '515', height: '420px' }}>
      <SdTable
        // loading={loading}
        columns={AccessList}
        rows={items}
        headerColor={darkPrimary.dark}
        rowUniqFieldName="userName"
        checkboxSelection
        autoHeight={false}
        density="compact"
        hideFooter
        pagination={false}
        onRowSelectionModelChange={(ids) => {
          const selectedIDs = new Set(ids);

          if (isLeft) {
            const selectedLeftRows = leftSideListData.filter((row) => selectedIDs.has(row.userName));
            setLeftSelectedData(selectedLeftRows);
            setRightSelectedData([]);
          } else {
            const selectedRightRows = rightSideListData.filter((row) => selectedIDs.has(row.userName));
            setRightSelectedData(selectedRightRows);
            setLeftSelectedData([]);
          }
        }}
      />
    </Box>
  );

  const handleAllRight = () => {
    const result = leftSideListData.map((i) => {
      if (rightSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    setRightSideListData([...rightSideListData, ...result]);
    setLeftSideListData([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideListData.map((i) => {
      if (leftSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    })
      .filter((i) => i);

    setLeftSideListData([...leftSideListData, ...result]);
    setRightSideListData([]);
    setRightSelectedData([]);
  };

  const handleCheckedRight = () => {
    const result = leftSelectedData.map((i) => {
      if (rightSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = leftSideListData.filter((i) => {
      if (leftSelectedData.find((item) => item.userName === i.userName)) {
        return false;
      }
      return true;
    });

    setRightSideListData([...rightSideListData, ...result]);
    setLeftSideListData(removeCheckedItem);
    setLeftSelectedData([]);
  };

  const handleCheckedLeft = () => {
    const result = rightSelectedData.map((i) => {
      if (leftSideListData.find((item) => item.userName === i.userName)) {
        return null;
      }
      return i;
    }).filter((i) => i);

    const removeCheckedItem = rightSideListData.filter((i) => {
      if (rightSelectedData.find((item) => item.userName === i.userName)) {
        return false;
      }
      return true;
    });

    setLeftSideListData([...leftSideListData, ...result]);
    setRightSideListData(removeCheckedItem);
    setRightSelectedData([]);
  };

  const updateDataManager = async () => {
    try {
      const payload = {
        clientName: dataManager.clientdesc,
        clientOS: dataManager.ostype,
        defaultUser: dataManager.defaultuser,
        clientEnabled: dataManager.isenabled,
        clientIPMapping: '',
        defaultPortalFolder: '',
        notifyEmailAddress: '',
        clientUsers: [...rightSideListData.map((e) => e.userName)]
      };
      const res = await projectApi.updateClient(dataManager.clientguid, payload);
      if (mounted.current) {
        handleToastOpen({
          status: true,
          message: res.message
        });
      }
      getDataManagers();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  useEffect(() => {
    if (location?.state && location?.state?.from === 'Remote') {
      setTab(location?.state?.from ?? 'Data Manager');
    }
    if (location?.state && location?.state.from === 'File System') {
      setTab(location?.state?.from ?? 'Data Manager');
    }
  }, [location]);

  useEffect(() => {
    if (tabFromNotifications && tabFromNotifications?.length > 0) {
      setTab(tabFromNotifications);
      localStorage.removeItem('selectedAccessTab');
    }
  }, []);

  useEffect(() => {
    if (JSON.stringify(initialRightSideListData) !== JSON.stringify(rightSideListData)) {
      setIsSavechanges(true);
    } else {
      setIsSavechanges(false);
    }
  }, [initialRightSideListData, rightSideListData]);

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Access Control"
        subHeader="This section will allow you to control/restrict access to the data managers, file system configs, and remote configs for users/groups."
        padding="18px 24px 20px"
      />
      {/* Filter Tabs */}
      <Box sx={{ display: 'flex', gap: '10px', paddingLeft: '24px' }}>
        <Tabs
          value={tab}
          onChange={(e: any, newValue) => setTab(newValue)}
          textColor="primary"
          indicatorColor="primary"
          aria-label="secondary tabs example"
        >
          {
            filterTabs?.map(({ label, value }, index) => (
              <Tab
                icon={tab === label ? tabIcons[label] : tabIconsDefault[label]}
                sx={{ minHeight: 'unset' }}
                key={value} value={value}
                label={`${label} Access`}
                iconPosition="start"
              />
            ))
          }
        </Tabs>
      </Box>

      <Box display="flex">
        <SdPageContainer
          sx={{
            maxHeight: 'calc(100vh - 205px)',
            height: 'calc(100vh - 205px)',
            padding: 0
          }}
        >
          <Box
            sx={{
              width: '100%',
              overflow: 'auto',
              gap: '10px',
              display: 'flex',
              flexDirection: 'column',
              height: '100%'
            }}
          >
            {
              tab !== 'Data Manager'
              && (
                <Box sx={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Button sx={{ width: '180px' }} startIcon={<Settings />} onClick={() => { setAddDialog(true); setEditData({}); }}>Add New Access</Button>
                    <Tooltip title={getTooltip[`${tab === 'File System' ? 'fs' : 'remote'}${globalAccess}`]}>
                      <Box width="inherit" display="flex" gap="7px" alignItems="center">
                        <Switch color="success" checked={globalAccess === true} value={globalAccess} onChange={(e) => { setGlobalAccess(e?.target?.checked); setConfigGlobalAccess(e?.target?.checked); }} />
                        <span style={{ fontSize: '14px', fontWeight: 400 }}>
                          {`Restrict ${globalAccess ? 'ON' : 'OFF'}`}
                        </span>
                      </Box>
                    </Tooltip>
                  </Box>
                  <Box height="calc(100vh - 305px)">
                    <SdTable
                      sdTableStyle={{ color: !globalAccess && 'gray' }}
                      rowUniqFieldName="_id"
                      columns={getColumns}
                      rows={tab === 'File System' ? fsAccessList : remoteAccessList}
                      headerColor={globalAccess ? darkPrimary.dark : '#252546'}
                      loading={isLoading}
                      autoHeight={false}
                      disableRowSelectionOnClick
                      checkboxSelection={false}
                      onRowDoubleClick={(params) => {
                        if (globalAccess) {
                          setEditData({ ...params.row, paths: params?.row?.paths?.map((e, i) => ({ id: i, name: e })) });
                          setAddDialog(true);
                        }
                      }}
                    />
                  </Box>
                </Box>
              )
            }
            {
              tab === 'Data Manager'
              && (
                <Box sx={{ display: 'flex', flexDirection: 'row', height: '100%' }}>
                  <Box display="flex" sx={{ width: '100%', padding: '24px' }}>
                    <Box sx={{ width: '100%' }}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography
                          variant="h4"
                          fontWeight="600"
                        >
                          User/Group Access List
                        </Typography>
                        <Box display="flex" gap="44px">
                          <Button
                            size="small"
                            onClick={() => updateDataManager()}
                            disabled={!isSavechanges}
                          >
                            Save changes
                          </Button>
                        </Box>
                      </Box>

                      <Box>
                        <Grid container>
                          <Grid item xs={7}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                              <Typography variant="subtitle2" fontWeight="light">
                                Available users/groups
                                {' '}
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={5}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt="15px">
                              <Typography variant="subtitle2" fontWeight="light">
                                Authorized users for selected data manager:
                                {' '}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                        <Box sx={{ mt: '15px' }}>
                          <Grid container>
                            <Grid
                              item
                              xs={5}
                              md={5}
                              lg={5}
                              sx={{
                                width: '100%',
                                maxWidth: '502px',
                                height: '420px',
                                bgcolor: 'background.paper',
                                '&::-webkit-scrollbar': {
                                  width: 0,
                                },
                                overflow: 'auto',
                                borderRadius: '4px',
                                boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                              }}
                            >
                              {customList('Choices', leftSideListData, true)}
                            </Grid>
                            <Grid
                              item
                              style={{
                                padding: '0px',
                                display: 'flex',
                              }}
                              xs={2}
                              md={2}
                              lg={2}
                              direction="row"
                              alignItems="center"
                            >
                              <Grid container direction="column" alignItems="center">
                                <Button
                                  sx={{ my: 0.5, minWidth: '14px', border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                                  variant="outlined"
                                  size="small"
                                  onClick={handleAllRight}
                                  disabled={leftSideListData?.length === 0}
                                  aria-label="move all right"
                                >
                                  <KeyboardDoubleArrowRightIcon sx={{ color: leftSideListData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                                </Button>
                                <Button
                                  sx={{ my: 0.5, minWidth: '14px', border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                                  variant="outlined"
                                  size="small"
                                  onClick={handleCheckedRight}
                                  disabled={leftSelectedData?.length === 0}
                                  aria-label="move selected right"
                                >
                                  <KeyboardArrowRightIcon sx={{ color: leftSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                                </Button>
                                <Button
                                  sx={{ my: 0.5, minWidth: '14px', border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSelectedData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                                  variant="outlined"
                                  size="small"
                                  onClick={handleCheckedLeft}
                                  aria-label="move selected left"
                                  disabled={rightSelectedData?.length === 0}
                                >
                                  <KeyboardArrowLeftIcon sx={{ color: rightSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                                </Button>
                                <Button
                                  sx={{ my: 0.5, minWidth: '14px', border: rightSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: rightSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                                  variant="outlined"
                                  size="small"
                                  onClick={handleAllLeft}
                                  disabled={rightSideListData?.length === 0}
                                  aria-label="move all left"
                                >
                                  <KeyboardDoubleArrowLeftIcon sx={{ color: rightSideListData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                                </Button>
                              </Grid>
                            </Grid>
                            <Grid
                              item
                              xs={5}
                              md={5}
                              lg={5}
                              sx={{
                                width: '100%',
                                maxWidth: '502px',
                                height: '420px',
                                bgcolor: 'background.paper',
                                '&::-webkit-scrollbar': {
                                  width: 0,
                                },
                                overflow: 'auto',
                                borderRadius: '4px',
                                boxShadow: '0px 0px 0px 1px rgba(255, 255, 255, 0.12)',
                              }}
                            >
                              {customList('Chosen', rightSideListData, false)}
                            </Grid>
                          </Grid>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ height: '100%' }}>
                    <DataManagersList
                      isLoading={isLoading}
                      dataManagers={dataManagers}
                      dataManager={dataManager}
                      setDataManager={setDataManager}
                    />
                  </Box>
                </Box>
              )
            }
          </Box>

        </SdPageContainer>
      </Box>
      {
        addDialog
        && (
          <AddAccessDialog
            open={addDialog}
            configType={tab}
            setAddDialog={setAddDialog}
            addNewAccess={addNewAccess}
            editData={editData}
            handleToastOpen={handleToastOpen}
            updateAccess={updateAccess}
            userGroups={userGroups}
            dataManagers={dataManagers}
            accessRecords={tab === 'File System' ? fsAccessList : remoteAccessList}
            configList={tab === 'File System' ? [] : configList}
          />
        )
      }

      <ConfirmationDialog
        message="Are you sure you want to delete selected access?"
        onCancel={() => setDeleteId('')}
        onConfirm={() => {
          setDeleteId('');
          deleteAccess(deleteId);
        }}
        open={deleteId.length > 0}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
