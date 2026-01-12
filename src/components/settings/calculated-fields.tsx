/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { useState, useEffect, FC } from 'react';
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  List,
  ListItemButton,
  TextField,
  Tooltip,
  Typography,
  styled,
} from '@material-ui/core';
import { darkBackground, darkPrimary, darkSecondary, darkWarning, darkSuccess, } from 'src/colors';
import { DeleteOutlined, Edit } from '@material-ui/icons';
import SearchIcon from '@mui/icons-material/Search';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { FormControl, FormControlLabel, FormGroup, Link, ListItemIcon, Zoom } from '@mui/material';
import { SdInput } from 'src/shared/components/sd-input';
import { GridColDef, GridValueGetterParams } from '@mui/x-data-grid-pro';
import PersonIcon from '@mui/icons-material/Person';
import { SdTable } from 'src/shared/components/sd-table';
import { useMounted } from 'src/hooks/use-mounted';
import GroupsIcon from '@mui/icons-material/Groups';
import { AddFieldDialog } from 'src/shared/components/addMetadataField';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { AddCircleOutline } from '@mui/icons-material';
import { ApplyToAllTemplate } from 'src/icons/applyToAllTemplate';
import moment from 'moment';
import { AddCalculatedField } from 'src/shared/components/addCalculatedField';
import { CalculatedTypeIcon } from 'src/icons/calculated-type-icon';
import AddIcon from '@mui/icons-material/Add';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ResourceUnavailable } from '../resource-unavailable';

interface CalculatedFieldsProps {
  templateList: any;
  setTemplateList: (data: any) => void;
  isLoading: boolean;
  setNewTempDialog: (data: boolean) => void
}

function TransitionZoom(props) {
  return <Zoom style={{ transformOrigin: 'top right' }} timeout="1" {...props} />;
}

const HiddenScrollDiv = styled('div')(() => ({
  overflow: 'auto',
  '&::-webkit-scrollbar': {
    width: 0,
  },
}));

const AccessList: GridColDef[] = [
  {
    field: 'icon',
    headerName: '',
    width: 10,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { type } = row;

      return (
        <Tooltip title={type === 'selectedClient' || type === 'users' ? 'Users' : 'Groups'} arrow>
          {type === 'selectedClient' || type === 'users' ? (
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

const operatorSymbols = {
  SUM: '+',
  SUBTRACT: '-',
  MULTIPLY: '*',
  DIVISION: '/',
};

// const uniqueId = () => Date.now().toString(36);

export const CalculatedFields: FC<CalculatedFieldsProps> = (props) => {
  const { templateList, setTemplateList, isLoading, setNewTempDialog } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const mounted = useMounted();
  const [isTableLoading, setIsTableLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate]: any = useState({});
  const [templateName, setTemplateName] = useState(selectedTemplate?.templateName);
  const [description, setDescription] = useState(selectedTemplate?.description);
  const [leftSelectedData, setLeftSelectedData] = useState([]);
  const [rightSelectedData, setRightSelectedData] = useState([]);
  const [leftSideListData, setLeftSideListData] = useState(null);
  const [rightSideListData, setRightSideListData] = useState(null);
  const [templateToDelete, setTemplateToDelete] = useState([]);
  const [delFieldDialog, setDelFieldDialog] = useState(false);
  const [searchedText, setSearchedText] = useState('');
  const [selectedField, setSelectedField] = useState('');
  const [addFieldDialog, setAddFieldDialog] = useState(false);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const leftSideData = [];
  // const rightSideData = [];
  const [userGroupData, setUserGroupData] = useState({
    users: [],
    groups: [],
  });
  const [selectedUser, setSelectedUser]: any = useState({});
  const [calculatedFields, setCalculatedFields] = useState([]);
  const [initialCalculatedFields, setInitialCalculatedFields] = useState([]);
  const [authorisedList, setAuthorisedList] = useState([]);
  const [initialData, setInitialData] = useState({
    templateName: '',
    description: ''
  });
  const [isSaveChanges, setIsSaveChanges] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [isInfo, setInfo] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');

  useEffect(() => {
    if (templateList?.length > 0 && (!selectedTemplate?.templateName || !templateList?.some((e) => e?.templateName === selectedTemplate?.templateName))) {
      setSelectedTemplate(templateList[0]);
    } if (!templateList?.length) {
      setIsTableLoading(false);
      setSelectedTemplate({});
    }
  }, [templateList]);

  useEffect(() => {
    if (Object.keys(selectedTemplate)?.length > 0 && templateList.length > 0) {
      setIsTableLoading(true);
      (async () => {
        try {
          const result = await projectApi.getMdataTemplateDetails(selectedTemplate._id);
          if (mounted.current) {
            setTemplateName(selectedTemplate?.templateName);
            setDescription(result?.description);
            setInitialData({ templateName: selectedTemplate?.templateName, description: result?.description });
            setAuthorisedList(result.users);
            if (result?.calculatedFields) {
              setInitialCalculatedFields(result.calculatedFields.map((itm, index) => ({ ...itm, id: index })));
              result?.calculatedFields && setCalculatedFields(result.calculatedFields.map((itm, index) => ({ ...itm, id: index })));
            } else {
              setInitialCalculatedFields([]);
              setCalculatedFields([]);
            }
          }
        } catch (err) {
          if (mounted.current) {
            handleToastOpen({
              status: false,
              message: err?.data?.message
            });
          }
        } finally {
          setIsTableLoading(false);
        }
      })();
    } else {
      setInitialCalculatedFields([]);
      setCalculatedFields([]);
      setTemplateName('');
      setDescription('');
      setInitialData({ templateName: '', description: '' });
      setAuthorisedList([]);
    }
  }, [selectedTemplate]);

  // API : Save New Template
  // const saveNewTemplate = async () => {
  //   try {
  //     const payload = {
  //       templateName: newTempName,
  //       description: newTempDesc,
  //     };
  //     const result = await projectApi.saveMdataTemplate(payload);
  //     setNewTempName('');
  //     setNewDesc('');
  //     setNewTempDialog(false);
  //     // After Save, set saved item as selected template
  //     setSelectedTemplate(result?.data);
  //     setInitialData({ ...initialData, templateName: newTempName });
  //     handleToastOpen({
  //       status: true,
  //       message: result.message
  //     });
  //     getTemplateList();
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err.data.message,
  //     });
  //   }
  // };

  // Update Metadata Template
  const updateTemplate = async () => {
    try {
      setIsTableLoading(true);
      const payload = {
        templateId: selectedTemplate._id,
        templateName,
        description,
        templateType: 'calculatedFields',
        users: rightSideListData?.map((item) => item.userName),
        calculatedFields: calculatedFields.map(({ id, ...rest }) => rest),
      };
      const result = await projectApi.updateMdataTemplate(payload);
      handleToastOpen({
        status: true,
        message: result.message
      });
      setInitialData({ templateName, description });
      setInitialCalculatedFields([...calculatedFields]);
      setAuthorisedList(rightSideListData?.map((item) => item.userName));
      setIsSaveChanges(false);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
    setIsTableLoading(false);
  };

  // API : Delete Template
  const deleteTemplate = async () => {
    try {
      const result = await projectApi.deleteMdataTemplates([selectedTemplate?._id]);
      let curIndex = 0;
      const newTemList = templateList.filter((tem, ind) => {
        if (tem._id === selectedTemplate?._id) { curIndex = ind; }
        return (
          tem._id !== selectedTemplate?._id
        );
      });
      setTemplateToDelete([]);
      setTemplateList(newTemList);
      // After Delete, set the item at current index as selected template else set the 1st if length found
      if (newTemList.length > 0 && curIndex < newTemList.length) {
        setSelectedTemplate(newTemList[curIndex]);
      } else if (newTemList.length > 0) {
        setSelectedTemplate(newTemList[0]);
      }
      handleToastOpen({
        status: true,
        message: result.message,
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message,
      });
    }
  };

  // API : Assign Users to all Templates
  const assignUsersToAllTemplates = async () => {
    try {
      const userDetails = {
        users: rightSideListData?.map((item) => item.userName)
      };
      const result = await projectApi.assignUsersToAlltemplates(userDetails);
      handleToastOpen({
        status: true,
        message: result.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  useEffect(() => {
    const getUserGroups = async () => {
      try {
        const result = await projectApi.getUserGroups();
        if (mounted.current) {
          setUserGroupData({
            users: result?.users,
            groups: result?.groups,
          });
        }
      } catch (err) {
        console.error(err.message);
        if (mounted) {
          setUserGroupData({
            users: [],
            groups: [],
          });
        }
      }
    };
    getUserGroups();
  }, []);

  const updatedData = () => {
    if (userGroupData) {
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
      const rsData = [];
      const lsData = [];

      if (leftSideData?.length > 0) {
        authorisedList.forEach((user) => {
          leftSideData?.forEach((item) => {
            if (item.userName === user) {
              rsData.push(item);
            }
          });
        });
      }

      leftSideData.forEach((item) => {
        const present = rsData.some((item1) => item.userName === item1.userName);
        if (!present) {
          lsData.push(item);
        }
      });

      setLeftSideListData(lsData);
      setRightSideListData(rsData);
      // setInitialRightSideListData(rightSideData);
    }
  };

  useEffect(() => {
    updatedData();
  }, [userGroupData, authorisedList]);

  // Users/Groups Operations
  const handleAllRight = () => {
    const result = leftSideListData
      .map((i) => {
        if (rightSideListData.find((item) => item.userName === i.userName)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

    setRightSideListData([...rightSideListData, ...result]);
    setLeftSideListData([]);
    setLeftSelectedData([]);
  };

  const handleAllLeft = () => {
    const result = rightSideListData
      .map((i) => {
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
    const result = leftSelectedData
      .map((i) => {
        if (rightSideListData.find((item) => item.userName === i.userName)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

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
    const result = rightSelectedData
      .map((i) => {
        if (leftSideListData.find((item) => item.userName === i.userName)) {
          return null;
        }
        return i;
      })
      .filter((i) => i);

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

  const removeUserGroup = () => {
    const rsd = rightSideListData.filter((itm) => itm.userName !== selectedUser.userName);
    setRightSideListData(rsd);
    setLeftSideListData([...leftSideListData, selectedUser]);
  };

  const customList = (title: React.ReactNode, items, isLeft: boolean) => (
    <Box sx={{ height: '100%' }}>
      <SdTable
        // loading={isTableLoading}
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

  // SD TABLE for Current Metadata Fields
  const handleAddNewField = (newField, isUpdate = false) => {
    let newArr;
    if (isUpdate) {
      newArr = calculatedFields.map((fld) => {
        if (fld.id === newField.id) return newField;
        return fld;
      });
    } else {
      newArr = [...calculatedFields, newField];
      setRowSelectionModel([newField?.name]);
    }
    handleToastOpen({
      status: true,
      message: `Field ${isUpdate ? 'updated' : 'added'} successfully.`,
      duration: 2000
    });
    setCalculatedFields(newArr);
  };

  const deleteField = () => {
    setCalculatedFields((prev) => prev.filter((field) => field.id !== selectedField));
    handleToastOpen({
      status: true,
      message: 'Field deleted successfully.',
      duration: 2000
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'type',
      headerName: 'Type',
      width: 100,
      renderCell: () => (
        <CalculatedTypeIcon />
      ),
    },
    {
      field: 'name',
      headerName: 'Name',
      width: 150,
    },
    // {
    //   field: 'functionType',
    //   headerName: 'Function Type',
    //   width: 180,
    //   renderCell: (params: GridValueGetterParams) => {
    //     const { row: { value1 } } = params;

    //     return (
    //       <Tooltip title={value1?.functionType || ''} arrow>
    //         <Typography
    //           variant="subtitle2"
    //           fontWeight={300}
    //           noWrap
    //         >
    //           {value1.functionType}
    //         </Typography>
    //       </Tooltip>
    //     );
    //   },
    // },
    {
      field: 'formula',
      headerName: 'Formula',
      flex: 1,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { name, allValues, operators } } = params;
        const temp = allValues?.map((elem) => (elem.formulaType === 'function' ? elem.functionType : elem.metadataField));
        const formulaStringArray = [];
        for (let i = 0; i < temp?.length; i++) {
          formulaStringArray.push(temp[i]);
          if (temp.length - 1 !== i) {
            formulaStringArray.push(operatorSymbols[operators[i]]);
          }
        }
        return (
          <Tooltip title={name || ''} arrow>
            <Typography
              variant="subtitle2"
              fontWeight={300}
              noWrap
            >
              {`${name} = ${formulaStringArray.join(' ')}`}

            </Typography>
          </Tooltip>
        );
      },
    },

    {
      field: 'action',
      headerName: 'Action',
      width: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { id } = row;

        return (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton onClick={() => { setSelectedField(row); setAddFieldDialog(true); }} data-testid={`edit-${id}`} size="small" color="success">
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton onClick={() => { setSelectedField(id); setDelFieldDialog(true); }} data-testid={`delete-${id}`} size="small" color="error">
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  const compareUserGroupData = (prev, curr) => {
    // Step 1: Check lengths
    if (prev?.length !== curr?.length) {
      return false;
    }

    // Step 2: Compare each element
    for (let i = 0; i < prev?.length; i++) {
      const ele1 = prev[i];
      const ele2 = curr[i];

      // Compare path of the objects
      if (ele1 !== ele2) {
        return false;
      }
    }

    return true; // All elements are equal
  };

  const compareMetadataData = (prev, curr) => {
    // Step 1: Check lengths
    if (prev?.length !== curr?.length) {
      return false;
    }

    // Step 2: Compare each element
    if (prev?.length === curr?.length) {
      return prev?.every((e1) => curr?.some((e2) => Object.keys(e1)?.every((key) => e1[key] === e2[key])));
    }

    return true; // All elements are equal
  };

  // Autosaving for Save Changes button
  useEffect(() => {
    if (isSaveChanges) {
      const apiCall = setInterval(() => {
        updateTemplate();
      }, 120000);
      return () => {
        clearInterval(apiCall);
      };
    }
    return null;
  }, [isSaveChanges]);

  useEffect(() => {
    const isListChanges = compareUserGroupData(authorisedList, rightSideListData?.map((e) => e?.userName));
    const isMetadataChanges = compareMetadataData(calculatedFields, initialCalculatedFields);
    if (initialData?.templateName?.length > 0) {
      if (!isMetadataChanges) {
        setIsSaveChanges(true);
      } else if (initialData?.templateName !== templateName) {
        setIsSaveChanges(true);
      } else if (initialData?.description !== description) {
        setIsSaveChanges(true);
      } else if (!isListChanges) {
        setIsSaveChanges(true);
      } else {
        setIsSaveChanges(false);
      }
    }
  }, [initialData, templateName, calculatedFields, initialCalculatedFields, description, authorisedList, rightSideListData]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: isSaveChanges });

  return (
    <>
      <Toast />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {(templateList?.length > 0 && selectedTemplate?.templateName) ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: '100%',
                  overflow: 'auto',
                  marginBottom: '10px'
                }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  sx={{
                    position: 'sticky',
                    top: 0,
                    background: 'black',
                    zIndex: '1',
                    p: '24px 24px 0px 24px',
                  }}
                >
                  <Typography variant="h4" component="span">{`${selectedTemplate?.templateName || 'Template'} Details`}</Typography>
                  {/*
                  <Button onClick={updateTemplate} size="small" disabled={!isSaveChanges}>Save changes</Button>
                  */}
                  <SdButtonGroup
                    onClick={updateTemplate} size="small" disabled={!isSaveChanges} label="Save changes" handleJsonClick={() => setShowJsonPayload('save')}
                  />
                </Box>
                <Box height="100%" sx={{ p: '0px 24px 24px 24px' }}>
                  {/* Name And Description */}
                  <Box display="flex" justifyContent="space-between" gap="25px" marginBottom="20px">
                    <Box sx={{ width: '40%' }}>
                      <FormGroup
                        sx={{ display: 'flex', flexDirection: 'row', mt: '20px', rowGap: '20px' }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            width: '100%',
                          }}
                        >
                          <FormControlLabel
                            label="Name: "
                            labelPlacement="start"
                            sx={{
                              ml: 0,
                              whiteSpace: 'nowrap',
                              width: '100%',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexDirection: 'row-reverse',
                            }}
                            control={(
                              <FormControl sx={{ flexGrow: 1, ml: '20px' }} variant="outlined">
                                <SdInput
                                  variant="outlined"
                                  value={templateName || ''}
                                  size="small"
                                  onChange={(e) => setTemplateName(e.target.value)}
                                />
                              </FormControl>
                      )}
                          />
                        </Box>
                      </FormGroup>
                    </Box>
                    <Box sx={{ width: '60%' }}>
                      <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '20px' }}>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                            width: '100%',
                          }}
                        >
                          <FormControlLabel
                            label="Description: "
                            labelPlacement="start"
                            sx={{
                              ml: 0,
                              whiteSpace: 'nowrap',
                              width: '100%',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexDirection: 'row-reverse',
                            }}
                            control={(
                              <FormControl sx={{ flexGrow: 1, ml: '20px' }} variant="outlined">
                                <SdInput
                                  variant="outlined"
                                  value={description || ''}
                                  onChange={(e) => setDescription(e.target.value)}
                                  size="small"
                                />
                              </FormControl>
                      )}
                          />
                        </Box>
                      </FormGroup>
                    </Box>
                  </Box>

                  {/* Current Metadata Field List */}
                  <Box sx={{ height: 'calc(100% - 100px)', width: '100%', margin: '10px 0px' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom="5px">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="h5" fontWeight="600">
                          Calculated Fields
                        </Typography>
                        <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                          <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
                        </IconButton>
                      </Box>
                      <Button size="small" variant="outlined" onClick={() => { setAddFieldDialog(true); setSelectedField(''); }}>
                        Add New Field
                      </Button>
                    </Box>

                    <SdTable
                      dataTestId="metadataField"
                      loading={isTableLoading}
                      columns={columns}
                      density="compact"
                      rows={calculatedFields || []}
                      headerColor={darkPrimary.dark}
                      rowUniqFieldName="name"
                      checkboxSelection={false}
                      autoHeight={false}
                // isRowSelectable={(params) => !recordLoading.includes(params.row.name)}
                      onRowDoubleClick={(params: any) => { setSelectedField(params?.row); setAddFieldDialog(true); }}
                // onRowClick={(params: GridRowParams<any>) => { }}
                      onRowSelectionModelChange={(selectionModel) => setRowSelectionModel(selectionModel)}
                      rowSelectionModel={rowSelectionModel}
                      hideFooter
                      pagination={false}
                    />
                  </Box>
                  {/* <Divider /> */}
                </Box>
              </Box>
            ) : (
              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px', mb: '30px' }}>
                <Typography variant="h5" sx={{ color: 'silver' }}>
                  No Template(s) Available
                </Typography>
                <Button startIcon={<AddIcon />} variant="contained" size="small" onClick={() => setNewTempDialog(true)}>
                  Add New Template
                </Button>
              </Box>
            )}
          </>
        )}

        {/* Right Panel */}
        <Box display="flex" flexDirection="column">
          <Box height="50%">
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
                    <Typography variant="subtitle1">Template List</Typography>

                    <Box display="flex" gap="10px">
                      <IconButton
                        sx={{
                          cursor: 'pointer',
                          p: 0,
                        }}
                        onClick={() => setTemplateToDelete([selectedTemplate])}
                        disabled={!templateList?.length && !selectedTemplate?.templateName}
                      >
                        <Tooltip title="Delete Template" arrow>
                          <RemoveCircleOutlineIcon />
                        </Tooltip>
                      </IconButton>
                    </Box>
                  </Box>

                  <TextField
                    placeholder="Search..."
                    fullWidth
                    size="small"
                    variant="outlined"
                    value={searchedText}
                    onChange={(event) => setSearchedText(event.target.value)}
                    InputProps={{
                      sx: {
                        borderRadius: '0px',
                        height: '32px',
                        fontSize: '14px',
                        fontWeight: '300',
                      },
                      startAdornment: (
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                      ),
                    }}
                  />

                  {isLoading ? (
                    <ResourceUnavailable />
                  ) : templateList?.length ? (
                    <>
                      <Box sx={{ p: '6px 18px' }}>
                        <List disablePadding>
                          {templateList?.map(({ templateName: tName }, index) => (
                            <ListItemButton
                              data-testid={`cm${index}`}
                              key={`${index.toString()}${tName}key`}
                              sx={{
                                p: '4px',
                                fontSize: '13px',
                                marginBottom: '5px',
                                ...(selectedTemplate?.templateName === tName && {
                                  outline: `2px solid ${darkPrimary.main}`,
                                }),
                              }}
                              onClick={() => setSelectedTemplate(templateList[index])}
                            >
                              {tName}
                            </ListItemButton>
                          ))}
                        </List>
                      </Box>
                    </>
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
                      <Typography variant="subtitle2">No Calculated Template(s)</Typography>
                    </Box>
                  )}
                </AppBar>
              </HiddenScrollDiv>
            </Box>
          </Box>
          <Box maxHeight="50%" height="100%" display="flex" flexDirection="column" bgcolor={darkBackground.paper}>
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              p: '4px 10px',
              backgroundColor: `${darkSecondary.main}80`,
            }}
            >
              <Typography
                sx={{
                  fontSize: '13px',
                  fontWeight: '500',

                }}
              >
                Assigned Users/Groups
              </Typography>
              <Box display="flex" gap="5px" marginRight="5px">
                <IconButton
                  sx={{
                    cursor: 'pointer',
                    p: 0
                  }}
                  onClick={() => setShowUserDialog(true)}
                  disabled={!templateList?.length && !selectedTemplate?.templateName}
                >
                  <Tooltip title="Add Users/Groups" arrow>
                    <AddCircleOutline />
                  </Tooltip>
                </IconButton>
                <IconButton
                  disabled={(selectedUser?.length === 0) || (!templateList?.length && !selectedTemplate?.templateName)}
                  sx={{
                    cursor: 'pointer',
                    p: 0,
                  }}
                  onClick={() => removeUserGroup()}
                >
                  <Tooltip title="Delete User/Group" arrow>
                    <RemoveCircleOutlineIcon />
                  </Tooltip>
                </IconButton>
                <IconButton
                  sx={{
                    cursor: 'pointer',
                    p: 0
                  }}
                  onClick={() => setShowApplyDialog(true)}
                  disabled={!templateList?.length && !selectedTemplate?.templateName}
                >
                  <Tooltip title="Add to All Templates" arrow>
                    <ApplyToAllTemplate sx={{ 'svg path': { fill: 'silver' } }} />
                  </Tooltip>
                </IconButton>
              </Box>
            </Box>
            {/* <Box sx={{ display: 'flex' }}> */}
            <Box
              sx={{
                p: '12px 12px',
                overflowY: 'scroll',
                // display: 'flex',
                // flexWrap: 'wrap',
                maxWidth: '300px',
              }}
            >
              {rightSideListData?.map((item, index) => (
                <ListItemButton
                  data-testid={`cm${index}`}
                  key={`${index.toString()}${item?.userName}key`}
                  sx={{
                    p: '0px',
                    m: '0px',
                    fontSize: '13px',
                    marginBottom: '5px',
                    ...(selectedUser.userName === item?.userName && {
                      outline: `2px solid ${darkPrimary.main}`,
                    }),
                  }}
                  onClick={() => setSelectedUser(item)}
                >
                  <ListItemIcon sx={{ minWidth: '35px', margin: '0', padding: '0' }}>
                    <Tooltip title={item.type === 'users' ? 'User' : 'Group'}>
                      {
                        item.type === 'users'
                          ? <PersonIcon />
                          : <GroupsIcon />
                      }
                    </Tooltip>
                  </ListItemIcon>
                  {item?.userName}
                </ListItemButton>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* User Group Dialog */}
      {
        showUserDialog
        && (
          <ConfirmationDialog
            message=""
            open={showUserDialog}
            onCancel={() => setShowUserDialog(false)}
            maxWidth="lg"
            extensionField={(
              <Box>
                <Box display="flex" justifyContent="space-between">
                  {/* <Typography fontWeight="600">
                    User/Group Access Rights
                  </Typography> */}
                  <Typography variant="h5" fontWeight="600" marginBottom="5px">
                    User/Group Access Rights
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: '-10px' }}>
                  <Box width="100%">
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mt="10px"
                      mb="8px"
                    >
                      <Typography variant="subtitle2" fontWeight="light">
                        Available users/groups:
                        {' '}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        maxWidth: '515px',
                        height: '220px',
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
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      padding: '0px',
                      display: 'flex',
                      margin: '20px',
                      alignItems: 'center',
                    }}
                  >
                    <Box>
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
                        sx={{ my: 0.5, minWidth: '14px', border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleCheckedRight}
                        disabled={leftSelectedData?.length === 0}
                        aria-label="move selected right"
                      >
                        <KeyboardArrowRightIcon sx={{ color: leftSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleCheckedLeft}
                        aria-label="move selected left"
                        disabled={rightSelectedData?.length === 0}
                      >
                        <KeyboardArrowLeftIcon sx={{ color: rightSelectedData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                      <Button
                        sx={{ my: 0.5, minWidth: '14px', border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}`, '&:hover': { border: leftSideListData?.length === 0 ? '1px solid rgba(72, 72, 72, 1)' : `1px solid ${darkPrimary.contrast}` } }}
                        variant="outlined"
                        size="small"
                        onClick={handleAllLeft}
                        disabled={rightSideListData?.length === 0}
                        aria-label="move all left"
                      >
                        <KeyboardDoubleArrowLeftIcon sx={{ color: rightSideListData?.length === 0 ? 'rgba(72, 72, 72, 1)' : darkPrimary.main }} />
                      </Button>
                    </Box>
                  </Box>
                  <Box width="100%">
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      mt="10px"
                      mb="8px"
                    >
                      <Typography variant="subtitle2" fontWeight="light">
                        Authorized users/groups :
                        {' '}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: '100%',
                        maxWidth: '515px',
                        height: '220px',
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
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
          />
        )
      }

      {/* Add New Metadata Field */}
      {
        addFieldDialog
        && (
          <AddCalculatedField
            open={addFieldDialog}
            setAddFieldDialog={setAddFieldDialog}
            addNewField={handleAddNewField}
            editData={selectedField}
            existNames={calculatedFields?.map((fld) => fld?.name?.toLowerCase())}
          />
        )
      }

      {/* Add New Template Dialog */}
      {/* <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoom}
        title="Add a new Metadata Template"
        message=""
        disabled={!(newTempName.trim() && newTempDesc.trim())}
        onCancel={() => {
          setTemplateName('');
          setDescription('');
          setNewTempDialog(false);
        }}
        onConfirm={() => saveNewTemplate()}
        open={newTempDialog}
        cancelText="Cancel"
        confirmText="Add Template"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        extensionField={(
          <Box
            id="alert-dialog-slide-title"
            sx={{
              display: 'flex',
              gap: '20px',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '78px' }} variant="outlined">
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setNewTempName(event.target.value)}
                    value={newTempName}
                    size="small"
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Description: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '40px' }} variant="outlined">
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setNewDesc(event.target.value)}
                    value={newTempDesc}
                    size="small"
                    autoFocus={false}
                  />
                </FormControl>
              )}
            />
          </Box>
        )}
      /> */}

      {/* Delete Template Confirmation Dialog */}
      <ConfirmationDialog
        title="Warning"
        message="Are you sure you want to delete this template?"
        cancelText="Cancel"
        confirmText="Yes"
        variant="warning"
        open={templateToDelete.length > 0}
        onCancel={() => setTemplateToDelete([])}
        onConfirm={() => {
          deleteTemplate();
        }}
      />

      {/* Delete Field Confirmation dialog */}
      <ConfirmationDialog
        title="Warning"
        message="Are you sure you want to delete this template?"
        cancelText="Cancel"
        confirmText="Yes"
        variant="warning"
        open={delFieldDialog}
        onCancel={() => setDelFieldDialog(false)}
        onConfirm={() => {
          deleteField();
          setDelFieldDialog(false);
        }}
      />

      {/* Apply User/Group To All Templates Dialog */}
      <ConfirmationDialog
        title="Warning"
        message="Are you sure you want to apply listed users/groups to all templates?"
        cancelText="Cancel"
        confirmText="Yes"
        variant="warning"
        open={showApplyDialog}
        onCancel={() => setShowApplyDialog(false)}
        onConfirm={() => {
          assignUsersToAllTemplates();
          setShowApplyDialog(false);
        }}
      />

      {/* Info for metadata preview */}
      <ConfirmationDialog
        open={isInfo}
        title="Info"
        message="This is a preview of the metadata field and template. If you need to make changes to this field, then click on the edit button."
        confirmText="Ok"
        variant="info"
        onConfirm={() => {
          setInfo(false);
        }}
        onCancel={() => {
          setInfo(false);
        }}
      />

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload('')}
        data={[
          ...(showJsonPyload === 'get' ? [{
            url: '/metadata/templates',
            queryParams: {
              templateType: 'calculatedFields'
            },
            swaggerLink: '/metadata/getMetadataTemplates'
          }] : [{
            url: '/metadata/template',
            jsonData: {
              templateId: selectedTemplate._id,
              templateName,
              description,
              templateType: 'calculatedFields',
              users: rightSideListData?.map((item) => item.userName),
              calculatedFields: calculatedFields.map(({ id, ...rest }) => rest),
            }
          }]),
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}

      <ConfirmationBlockerDialog />
    </>
  );
};
