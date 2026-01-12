/* eslint-disable no-param-reassign */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Checkbox, Chip, CircularProgress, FormControl, FormControlLabel, IconButton, MenuItem, Popper, Radio, RadioGroup, TextField, Tooltip, Typography, Zoom } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridPagination, GridValueGetterParams } from '@mui/x-data-grid-pro';
import { darkPrimary, lightNeutral } from 'src/colors';
import { ArrowDropDown, Close, DeleteOutlined, Edit, Search } from '@material-ui/icons';
import useToast from 'src/hooks/use-toast';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import { SdSelect } from 'src/shared/components/sd-select';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import AddCircleOutline from '@mui/icons-material/AddCircleOutline';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import debounce from 'src/shared/utils/debounce';
import { GetJsonIcon } from 'src/icons/get-json';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { colorArray } from 'src/shared/utils/filter-operators';
import { ConfirmationDialog } from '../confirmation-dialog';
import { ActionTriggerJumpDialog } from './action-trigger-jump-dialog';
import { AutocompleteField } from '../autocomplete-field';

const Types = [
  {
    label: 'Export CSV',
    value: 'csv_export'
  },
  {
    label: 'Add tag',
    value: 'addTag'
  },
  {
    label: 'Remove tag',
    value: 'removeTag'
  },
  {
    label: 'Export JSON',
    value: 'json_export'
  },
  {
    label: 'Meta Move',
    value: 'meta_move'
  },
  {
    label: 'Meta Clone',
    value: 'meta_clone'
  }
];

const Tags = [
  {
    label: 'Testing',
    value: 'testing'
  },
  {
    label: 'New tag',
    value: 'newtag'
  },
];

const metadataTypeList = [
  { label: 'Application', value: 'application' },
  { label: 'User Defined', value: 'user' },
  { label: 'Extended', value: 'extended' },
  { label: 'AI Enriched', value: 'aiEnriched' },
];

function TransitionZoomCenter(props) {
  return <Zoom style={{ transformOrigin: 'center' }} timeout="1" {...props} />;
}

type FieldType = {
  type: string;
  tag?: string;
  totalCSVExport?: string;
  metadataSchemaId?: string;
  metaConfig?: any;
  listOfProvider?: string;
  listOfAiEnrichedProvider?: string;
};

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

const blankTypeTagList = { type: '', tag: '' };
export const MetaDataTriggerAction = (props) => {
  const { setTab } = props;
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [loading, setLoading] = useState(false);
  const [addActionDialog, setAddActionDialog] = useState(false);
  const [newActionName, setNewActionName] = useState('');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [multipleFields, setMultipleFields] = useState<FieldType[]>([{ type: '', tag: '' }]);
  const [isSaveClicked, setSaveClicked] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [selectedField, setSelectedField] = useState<Record<string, any>>({});
  const [actionsList, setActionsList] = useState([]);
  const [deleteAction, setDeleteAction] = useState('');
  const [searchedValue, setSearchedValue] = useState('');
  const [isJumpToPage, setIsJumpToPage] = useState(false);
  const [SubmitLoader, setSubmitLoader] = useState(false);
  const [getActionId, setGetActionId] = useState('');
  const [newColorTags, setNewColorTags] = useState({ label: '', color: '#A9B4BE' });
  const [colorPicker, setColorPicker] = useState(false);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [editingTag, setEditingTag] = useState(null);
  const [defaultColorPicker, setDefaultColorPicker] = useState<string>(newColorTags?.color || '#A9B4BE');
  const [defaultColorLabel, setDefaultColorLabel] = useState<string>(newColorTags?.label || '');
  const [isConfirmDialog, setIsConfirmDialog] = useState(false);
  const [colorLabelList, setColorLabelList] = useState(null);
  const [selectedColorLabelId, setSelectedColorLabelId] = useState([]);
  const [groupselection, setGroupSelection] = useState('new');
  const [schemaList, setSchemaList] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [isSChemaListLoading, setIsSchemaListloading] = useState(false);
  const [editSchemaData, setEditSchemaData] = useState<any>({});
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const navigate = useNavigate();

  const getActionsData = async (searchText = searchedValue) => {
    setLoading(true);
    try {
      const res = await projectApi.getActions(searchText, paginationModel?.page * paginationModel?.pageSize, paginationModel?.pageSize);
      setActionsList(res?.result);
      setTotalCount(res?.totalCount);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSchemaData = async () => {
    setIsSchemaListloading(true);
    try {
      const res = await projectApi.getMetaDataSchemaList(page, 25);
      if (res?.result?.length === 0) {
        setHasMore(false); // ✅ Stop infinite scroll
      } else {
        setSchemaList((prev) => {
          const combined = [...prev, ...res?.result];
          const unique = Array.from(new Map(combined?.map((item) => [item?._id, item]))?.values());
          return unique;
        });
      }
    } catch (err) {
      console.error(err.message);
    } finally {
      setIsSchemaListloading(false);
    }
  };

  const handleClose = () => {
    setNewActionName('');
    setNewActionDesc('');
    setMultipleFields([{ type: '', tag: '', totalCSVExport: '' }]);
    setAddActionDialog(false);
    setSaveClicked(false);
    setSelectedField({});
    setNewColorTags({ label: '', color: '#A9B4BE' });
    setGroupSelection('new');
    setSelectedColorLabelId([]);
    setEditSchemaData({});
  };

  function normalizePayload(input) {
    const result = { ...input };

    if (result?.type !== 'addTag' && result?.type !== 'removeTag') {
      delete result?.tag;
    }

    if (result?.type !== 'json_export') {
      delete result?.metadataSchemaId;
    }

    if (result?.type !== 'csv_export') {
      delete result?.totalCSVExport;
    }

    return result || {};
  }

  const transformed = () => multipleFields?.map((item) => {
    if (!item.metaConfig) return normalizePayload(item);
    let data = {};
    const transformedMetaConfig = item?.metaConfig?.reduce((acc, cfg) => {
      acc[cfg?.value] = true;
      return {
        ...(acc),
        ...(item?.metaConfig?.some((cfg) => cfg?.value === 'extended') && (item?.listOfProvider?.length > 0) ? { listOfProvider: item?.listOfProvider?.split(',')?.map((v) => v?.trim())?.filter(Boolean) } : {}),
        ...(item?.metaConfig?.some((cfg) => cfg?.value === 'aiEnriched') && (item?.listOfAiEnrichedProvider?.length > 0) ? { listOfAiEnrichedProvider: item?.listOfAiEnrichedProvider?.split(',')?.map((v) => v?.trim())?.filter(Boolean) } : {}),
      };
    }, {});
    data = {
      metaConfig: transformedMetaConfig,
    };

    const { listOfAiEnrichedProvider, listOfProvider, metaConfig, ...newItem } = item;

    return {
      ...((listOfAiEnrichedProvider || listOfAiEnrichedProvider === '' || listOfProvider === '' || listOfProvider) ? normalizePayload(newItem) : normalizePayload(item)),
      ...(item?.type === 'meta_move' || item?.type === 'meta_clone' ? data : {}),
    };
  });

  const saveNewAction = async () => {
    const payload = {
      actionName: newActionName,
      description: newActionDesc,
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      actions: transformed(),
    };
    try {
      setSubmitLoader(true);
      const res = await projectApi.addNewAction(payload);
      setGetActionId(res?.newAction?._id);
      getActionsData();
      handleToastOpen({
        message: res?.message,
        status: true
      });
      setIsJumpToPage(true);
      handleClose();
    } catch (error) {
      console.error(error);
      handleToastOpen({
        message: error?.data?.error,
        status: false
      });
    } finally {
      setSubmitLoader(false);
    }
  };

  const UpdateAction = async () => {
    const payload = {
      actionName: newActionName,
      description: newActionDesc,
      ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
      actions: transformed(),
    };

    try {
      setSubmitLoader(true);
      const res = await projectApi.updateActions(selectedField?._id, payload);
      getActionsData();
      handleToastOpen({
        message: res?.message,
        status: true
      });
      handleClose();
    } catch (error) {
      handleToastOpen({
        message: error?.data?.error,
        status: false
      });
      console.error(error);
    } finally {
      setSubmitLoader(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await projectApi.deleteAction(id);
      getActionsData();
      handleToastOpen({
        message: res?.message,
        status: true
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddFileds = () => {
    const lastElement = multipleFields[multipleFields.length - 1];
    const isValid = lastElement?.metaConfig?.length > 0;
    if (lastElement?.type?.length > 0 && (lastElement?.type === 'csv_export' ? lastElement?.totalCSVExport?.toString()?.length > 0 : lastElement?.type === 'json_export' ? lastElement?.metadataSchemaId?.toString()?.length > 0 : lastElement?.type === 'meta_move' || lastElement?.type === 'meta_clone' ? isValid : lastElement?.tag?.length > 0)) {
      setMultipleFields((prev) => ([...prev, blankTypeTagList]));
    }
  };

  const handleValue = (ind, name, strValue) => {
    const value = (name === 'tag' && strValue !== '') ? strValue?.split(',')?.map((e) => e?.trim()) : strValue;
    const newArr = multipleFields.map((item, i) => {
      if (i === ind) {
        return { ...item, type: item?.type, [name]: value };
      }
      return item;
    });
    setMultipleFields(newArr);
  };

  const getSchemaById = async (id) => {
    try {
      const res = await projectApi.getSchemaById(id);
      setEditSchemaData(res?.metadataSchema);
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditMetaConfigData = (row) => {
    const data = row?.map((item) => {
      if (item?.type === 'meta_move' || item?.type === 'meta_clone') {
        const updatedItem = {
          ...item,
          metaConfig: metadataTypeList
            .filter((val) => item?.metaConfig[val?.value])
            .map((val) => ({ label: val?.label, value: val?.value })),
          listOfProvider: item?.metaConfig?.listOfProvider?.length > 0 ? item?.metaConfig?.listOfProvider?.join(',') : '',
          listOfAiEnrichedProvider: item?.metaConfig.listOfAiEnrichedProvider?.length > 0 ? item?.metaConfig?.listOfAiEnrichedProvider?.join(',') : ''
        };
        return updatedItem;
      }
      return item;
    });
    return data;
  };

  const handleEditData = (row) => {
    setNewActionName(row?.actionName);
    setNewActionDesc(row?.description);
    setNewColorTags({ label: row?.colorLabels?.label, color: row?.colorLabels?.colorCode || '#A9B4BE' });
    setMultipleFields(handleEditMetaConfigData(row?.actions));
    setGroupSelection('new');
    const SchemaId = row?.actions?.find((item) => item?.metadataSchemaId);
    if (SchemaId?.metadataSchemaId?.length > 0) {
      getSchemaById(SchemaId?.metadataSchemaId);
    }
  };

  const getPayload = () => ({
    actionName: newActionName,
    description: newActionDesc,
    ...(groupselection === 'existing' ? { colorLabelId: selectedColorLabelId[0]?._id } : { colorLabels: { label: newColorTags?.label, colorCode: newColorTags?.color } }),
    actions: transformed(),
  });

  const getColorLabelList = async () => {
    try {
      setColorLabelList(null);
      const res = await projectApi.getColorLabelsList('action');
      setColorLabelList([...res?.result]);
    } catch (err) {
      setColorLabelList([]);
      console.error(err);
    }
  };

  useEffect(() => {
    getSchemaData();
  }, [page]);

  useEffect(() => {
    getActionsData();
  }, [paginationModel]);

  useEffect(() => {
    getColorLabelList();
  }, []);

  useEffect(() => {
    if (colorPicker) {
      setDefaultColorPicker(newColorTags?.color);
      setDefaultColorLabel(newColorTags?.label);
    }
  }, [colorPicker]);

  const handleSearchedClientMachine = (search) => {
    setSearchedValue(search);
    debounce(() => {
      getActionsData(search);
    }, 1000);
  };

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload('actionlist')} sx={{ ml: '12px' }}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
        <GridPagination />
      </Box>
    </GridFooterContainer>
  );

  const columns: GridColDef[] = [
    {
      field: 'actionName',
      headerName: 'Name',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { actionName } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{actionName}</Typography>;
      },
    },
    {
      field: 'description',
      headerName: 'Description',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { description } } = params;
        return <Typography fontSize="14px" fontWeight={300}>{description}</Typography>;
      },
    },
    {
      field: 'actions',
      headerName: 'Tag',
      flex: 3,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { actions } } = params;

        return (
          <QueryRoot>
            <div>
              <div style={{ display: 'flex', flexWrap: 'nowrap', gap: '5px', alignItems: 'center' }}>
                {/* Rendering addTag type */}
                {actions?.filter((item) => item?.type === 'addTag').map((item) => (
                  item?.tag?.map((tag, idx) => (
                    <Tooltip key={tag} title={item?.type || ''}>
                      <Chip style={{ cursor: 'pointer', marginTop: '10px', minWidth: '70px', border: '1px solid #00C3D0', borderRadius: '12px', backgroundColor: '#1070CA4D' }} label={tag} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                    </Tooltip>
                  ))
                ))}

                {/* Rendering removeTag type */}
                {actions?.filter((item) => item?.type === 'removeTag').map((item) => (
                  item?.tag?.map((tag, idx) => (
                    <Tooltip key={tag} title={item?.type || ''}>
                      <Chip style={{ cursor: 'pointer', marginTop: '10px', minWidth: '70px', border: '1px solid#F65AF2', borderRadius: '12px', backgroundColor: '#CB30E04D' }} label={tag} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                    </Tooltip>
                  ))
                ))}

                {/* Rendering csv_export type */}
                {actions?.filter((item) => item?.type === 'csv_export').map((item) => (
                  <Tooltip key={item.totalCSVExport} title={`CSV: ${item?.type}`}>
                    <Chip style={{ cursor: 'pointer', marginTop: '10px', minWidth: '70px', border: '1px solid #3CD6D6', borderRadius: '12px', backgroundColor: '#2E4D4D' }} label={`CSV: ${item.totalCSVExport}`} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                  </Tooltip>
                ))}
              </div>
            </div>
          </QueryRoot>
        );
      },
    },
    {
      field: 'colorLabels',
      headerName: 'Group',
      // width: 120,
      flex: 2,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row: { colorLabels } } = params;
        return (
          <Box sx={{ display: 'flex', gap: '10px' }}>
            <div
              role="button"
              tabIndex={0}
              aria-label="Change color"
              style={{
                width: '16px',
                height: '16px',
                // borderRadius: '20%',
                borderRadius: '50%',
                backgroundColor: colorLabels?.colorCode,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: '4px'
              }}
            />
            <Typography fontSize="14px" fontWeight={300}>{colorLabels?.label}</Typography>
          </Box>
        );
      },
    },
    {
      field: 'action',
      headerName: 'Controls',
      // width: 100,
      flex: 1,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: GridValueGetterParams) => {
        const { row } = params;
        const { _id } = row;
        return (
          <Box sx={{ display: 'flex', gap: '4px' }}>
            <Tooltip title="Edit">
              <IconButton onClick={(e) => { e.stopPropagation(); handleEditData(row); setSelectedField(row); setAddActionDialog(true); }} data-testid={`edit-${_id}`} size="small" color="success">
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Delete">
              <IconButton onClick={(e) => { e.stopPropagation(); setDeleteAction(row?._id); }} data-testid={`delete-${_id}`} size="small" color="error">
                <DeleteOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  const validateKey = (event) => {
    const { key } = event;
    const isAlphabet = /^[a-zA-Z]$/.test(key);
    const isNumeric = /^[0-9]$/.test(key);
    const controlKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    const isAllowedSymbol = key === ',';

    if (!isAlphabet && !isNumeric && !controlKeys.includes(key) && !isAllowedSymbol) {
      event.preventDefault();
    }
  };

  const handlePaste = (event) => {
    const paste = event.clipboardData.getData('text');
    const isValidPaste = /^[a-zA-Z0-9,]+$/.test(paste);
    if (!isValidPaste) {
      event.preventDefault();
    }
  };

  const handleLabelChange = (newLabel) => {
    setDefaultColorLabel(newLabel);
  };

  const handleColorChange = (newColorCode) => {
    setDefaultColorPicker(newColorCode);
    // setNewColorTags((prev) => ({ ...prev, color: newColorCode }));
  };

  const ListboxComponent = React.forwardRef((
    props: any,
    ref: React.Ref<HTMLUListElement>
  ) => {
    const { children, ...other } = props;

    const handleScroll = (event: React.UIEvent<HTMLElement>) => {
      const listboxNode = event.currentTarget;
      const bottom = listboxNode.scrollHeight - listboxNode.scrollTop
        <= listboxNode.clientHeight + 30;

      if (bottom && !isSChemaListLoading && hasMore) {
        setPage((prev) => prev + 1);
      }
    };

    return (
      <ul
        {...other}
        ref={ref}
        onScroll={handleScroll}
        style={{
          maxHeight: 300,
          overflow: 'auto',
          margin: 0,
          padding: 0,
          listStyle: 'none',
          backgroundColor: '#1b1b23',
          color: '#fff',
          borderRadius: 4,
        }}
      >
        {children}
        {isSChemaListLoading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 1.2,
              backgroundColor: '#1b1b23',
              borderTop: '1px solid #2b2b38',
            }}
          >
            <CircularProgress size={18} sx={{ color: '#32487f' }} />
          </Box>
        )}
      </ul>
    );
  });

  return (
    <>
      <Toast />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          overflow: 'auto',
          height: '100%'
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

          <Typography variant="h4" component="span">Actions</Typography>
          <Box sx={{ display: 'flex', gap: '10px' }}>
            <TextField
              placeholder="Search by Tag"
              fullWidth
              size="small"
              variant="outlined"
              value={searchedValue}
              onChange={(event) => handleSearchedClientMachine(event.target.value)}
              InputProps={{
                startAdornment: (
                  <Search fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchedValue && (
                <IconButton
                  sx={{ p: 0 }}
                  onClick={() => {
                    handleSearchedClientMachine('');
                    // setSearchedValue('');
                  }}
                >
                  <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                </IconButton>
                ),
              }}
            />
            <Button sx={{ width: '200px' }} variant="contained" size="small" onClick={() => setAddActionDialog(true)}>
              Add New Action
            </Button>
          </Box>
        </Box>
        <Box sx={{ height: '100%', margin: '16px 24px 24px' }}>
          <SdTable
            loading={loading}
            rows={actionsList}
            columns={columns}
            autoHeight={false}
            checkboxSelection={false}
            headerColor={darkPrimary.dark}
            rowUniqFieldName="_id"
            getRowId={(row) => row?._id}
            rowCount={totalCount}
            paginationModel={paginationModel}
            paginationMode="server"
            onPaginationModelChange={(e) => setPaginationModel(e)}
            slots={{
              footer: CustomFooter
            }}
          />
        </Box>
      </Box>
      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
                // TransitionComponent={TransitionZoom}
        title={Object.keys(selectedField)?.length ? 'Edit Action' : 'Add New Action'}
        message=""
                // disabled={!newActionName?.length || !newActionDesc?.length || multipleFields?.some((item) => !item?.type?.length || !item?.tag?.length)}
        onCancel={() => {
          handleClose();
        }}
        onConfirm={() => {
          setSaveClicked(true);

          if (newActionName?.length > 0 && newActionDesc?.length > 0 && multipleFields?.every((item) => item?.type?.length > 0 && (item?.type === 'csv_export' ? item?.totalCSVExport?.toString()?.length > 0 : item?.type === 'json_export' ? item?.metadataSchemaId?.toString()?.length > 0 : item?.type === 'meta_clone' || item?.type === 'meta_move' ? item?.metaConfig?.length > 0 : item?.tag?.length > 0) && (groupselection === 'new' ? newColorTags?.label?.length > 0 : selectedColorLabelId?.length > 0))) {
            if (Object.keys(selectedField)?.length > 0) {
              if (selectedField?.colorLabels?.colorCode === newColorTags?.color && selectedField?.colorLabels?.label === newColorTags?.label && JSON.stringify(multipleFields) === JSON.stringify(handleEditMetaConfigData(selectedField?.actions))) {
                UpdateAction();
              } else {
                setIsConfirmDialog(true);
              }
            } else {
              saveNewAction();
            }
          }
        }}
        open={addActionDialog}
        cancelText="Cancel"
        confirmText={Object.keys(selectedField)?.length ? 'Update Action' : 'Add Action'}
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="JSON"
        additionalBtnColor="primary"
        additionalBtnVariant="contained"
        handleAdditionalBtn={() => setShowJsonPayload(Object.keys(selectedField)?.length ? 'updateAction' : 'addAction')}
        loader={SubmitLoader}
        size="700px"
        maxWidth="700px"
        extensionField={(
          <Box
            id="alert-dialog-slide-title"
            sx={{
              display: 'flex',
              gap: '20px',
              flexDirection: 'column',
              // alignItems: 'center',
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
                    placeholder="Enter Action Name"
                    onChange={(event) => setNewActionName(event.target.value)}
                    value={newActionName}
                    size="small"
                    error={isSaveClicked && !newActionName?.length}
                    helperText={isSaveClicked && (!newActionName?.length && 'Action name is required')}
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
                    placeholder="Enter Action Description"
                    onChange={(event) => setNewActionDesc(event.target.value)}
                    value={newActionDesc}
                    size="small"
                    autoFocus={false}
                    error={isSaveClicked && !newActionDesc?.length}
                    helperText={isSaveClicked && !newActionDesc?.length && 'Action description is required'}
                  />
                </FormControl>
              )}
            />

            <Box sx={{ width: '100%' }}>
              <Box sx={{ width: '100%', display: 'flex', mb: '10px' }}>
                <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>Group:</Typography>
                <Box sx={{ width: '100%', pl: '80px' }}>
                  <RadioGroup
                    name="recordType"
                    sx={{ display: 'flex', flexDirection: 'row' }}
                    value={groupselection}
                    onChange={(e) => {
                      setGroupSelection(e?.target?.value);
                    }}
                  >
                    <FormControlLabel
                      value="new"
                      control={<Radio />}
                      label="Create New"
                    />
                    <FormControlLabel
                      value="existing"
                      control={<Radio />}
                      label="Select Existing"
                    />
                  </RadioGroup>
                </Box>
              </Box>

              {groupselection === 'new' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  width: '100%',
                }}
              >
                <Box
                  component="label"
                  htmlFor="action-desc"
                  sx={{
                    whiteSpace: 'nowrap',
                    fontWeight: 400,
                    color: 'white',
                    margin: 0,
                    fontSize: '14px',
                    letterSpacing: '0.15px',
                    lineHeight: 1.43,
                    fontFamily: 'Inter, sans-serif',
                    marginRight: '116px',
                  }}
                />

                <Tooltip title="Change color">
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Change color"
                    onClick={() => {
                      if (selectedColorLabelId?.length === 0) {
                        setColorPicker(true);
                      }
                    // setSelectedColorIndex(index);
                    // setColorPicker(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                      // setSelectedColorIndex(index);
                      // setColorPicker(true);
                      }
                    }}
                    style={{
                      width: '25px',
                      height: '18px',
                      // borderRadius: '20%',
                      borderRadius: '50%',
                      backgroundColor: newColorTags?.color,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  />
                </Tooltip>
                <Box sx={{ width: '100%' }}>
                  <SdInput
                    id="action-desc"
                    variant="outlined"
                    placeholder="Enter a color label"
                    onChange={(event) => setNewColorTags((prev) => ({ ...prev, label: event.target.value }))}
                    value={newColorTags?.label}
                    size="small"
                    autoFocus={false}
                    sx={{ '& .MuiBox-root': { width: '100%' } }}
                    error={isSaveClicked && !newColorTags?.label?.length}
                    helperText={isSaveClicked && (!newColorTags?.label?.length && 'Color label is required')}
                  />
                </Box>
              </Box>
              )}

              {/* {outlined}
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Button size="small" variant="contained">OR</Button>
              </Box> */}

              {groupselection === 'existing' && (
              <Box sx={{ width: '100%' }}>
                <FormControlLabel
                  label=""
                  labelPlacement="start"
                  style={{
                    margin: 0,
                    whiteSpace: 'nowrap',
                    width: '100%',
                    justifyContent: 'space-between',
                  }}
                  control={(
                    <Box sx={{ width: '100%', pl: '122px' }}>
                      <AutocompleteField
                        multiple
                        size="small"
                        name="color"
                        data-testid="create color"
                        placeholder="Select the Group"
                        options={colorLabelList?.length > 0 ? [...colorLabelList] : []}
                        getOptionLabel={(option: any) => option?.label || ''}
                        isOptionEqualToValue={(option: any, val: any) => option?.label === val?.label}
                        error={isSaveClicked && selectedColorLabelId?.length === 0}
                        value={selectedColorLabelId}
                        onChange={(event: any, newValue: any[]) => {
                          if (selectedColorLabelId?.length === 1) {
                            const data = newValue?.[newValue.length - 1] || null;
                            if (data === null || data === undefined) {
                              setSelectedColorLabelId([]);
                            } else {
                              setSelectedColorLabelId([data]);
                            }
                          } else {
                            setSelectedColorLabelId(newValue);
                          }
                        }}
                        MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                        renderOption={(propsData, option: any, { selected }) => (
                          <li {...propsData} style={{ display: 'flex' }}>
                            <Box sx={{ pr: '10px', display: 'flex', alignItems: 'center' }}>
                              <div
                                role="button"
                                tabIndex={0}
                                aria-label="Change color"
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  borderRadius: '50%',
                                  backgroundColor: option?.colorCode,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  paddingTop: '5px',
                                }}
                              />
                            </Box>
                            {option?.label}
                          </li>
                        )}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            placeholder={selectedColorLabelId?.length === 0 ? 'Select the Group' : ''}
                            error={isSaveClicked && selectedColorLabelId?.length === 0}
                            helperText={(isSaveClicked && selectedColorLabelId?.length === 0) && 'Please select Group'}
                            InputProps={{
                              ...params.InputProps,
                              readOnly: true,
                              style: {
                                whiteSpace: 'nowrap',
                                overflowX: 'auto',
                                textOverflow: 'ellipsis',
                              },
                              startAdornment: (
                                <Typography
                                  sx={{
                                    fontSize: 14,
                                    fontWeight: 300,
                                    whiteSpace: 'nowrap',
                                    overflowX: 'auto',
                                    '&::-webkit-scrollbar': { height: 0 },
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {Array.isArray(selectedColorLabelId)
                        && selectedColorLabelId.length > 0
                        && selectedColorLabelId.length < 18
                        && selectedColorLabelId.map((item, index) => (
                          <Tooltip key={item?.label} title={item?.label || ''}>
                            <Box sx={{ display: 'flex', gap: '5px' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <div
                                  role="button"
                                  tabIndex={0}
                                  aria-label="Change color"
                                  style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '50%',
                                    backgroundColor: item?.colorCode,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                />
                              </Box>
                              {item?.label}
                            </Box>
                          </Tooltip>
                        ))}
                                  </Box>
                                </Typography>
                              ),
                              ...(colorLabelList === null
                                ? {
                                  endAdornment: (
                                    <CircularProgress sx={{ color: darkPrimary?.main }} size={20} />
                                  ),
                                }
                                : {}),
                            }}
                          />
                        )}
                      />
                      {/* {(isSaveClicked && selectedColorLabelId?.length === 0) && (<Typography sx={{ marginTop: '0px', fontWeight: 200, fontSize: '13px', color: '#F44336', display: 'flex', justifyContent: 'end' }}>Please select Group</Typography>)} */}

                    </Box>
                  )}
                />
              </Box>
              )}
            </Box>

            <Box>
              {
                multipleFields?.map(({ type, tag, totalCSVExport, metadataSchemaId, metaConfig = [], listOfProvider, listOfAiEnrichedProvider }, index, arr) => {
                  const extendedIncluded = metaConfig?.some((item) => ['extended'].includes(item?.value));
                  const aiEnrichedIncluded = metaConfig?.some((item) => ['aiEnriched'].includes(item?.value));
                  return (
                    <Box sx={{ width: '100%', display: 'flex', gap: '20px', marginBottom: '20px' }}>
                      <Box sx={{ display: 'box', height: '100%', alignItems: 'top' }}>
                        <SdSelect
                          label="Acts"
                          name="targetType"
                          placeholder="Select Action Acts"
                          width="210px"
                          value={type}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'type', e.target.value)}
                          error={isSaveClicked && !type?.length}
                          helperText={isSaveClicked && !type?.length && 'Acts is required'}
                        >
                          {Types?.map((e, i) => <MenuItem disabled={multipleFields?.some((item) => item?.type === e?.value)} value={e?.value} key={e?.label}>{e?.label}</MenuItem>)}
                        </SdSelect>
                        {(type === 'meta_clone' || type === 'meta_move') && (
                        <Typography sx={{ width: '210px', fontSize: '13px', color: '#ffa500' }}>Note: Native and Inherited metadata are exluded from Meta Clone and Meta Move</Typography>
                        )}
                      </Box>
                      {type === 'csv_export' ? (
                        <SdSelect
                          label="Number"
                          name="totalCSVExport"
                          placeholder="Select Number"
                          width="308px"
                          value={totalCSVExport || ''}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'totalCSVExport', e.target.value)}
                          error={isSaveClicked && !totalCSVExport?.toString()?.length}
                          helperText={(isSaveClicked && !totalCSVExport?.toString()?.length) && 'Number is required'}
                        >
                          {[1, 2, 3, 4, 5].map((num) => (<MenuItem key={num} value={num}>{num}</MenuItem>))}
                        </SdSelect>
                      ) : type === 'json_export' ? (
                        <AutocompleteField
                        // multiple
                          size="small"
                          name="metadataSchemaId"
                          label="Schema"
                          data-testid="metadataSchemaId"
                          placeholder="Select Schema"
                          options={schemaList}
                          value={schemaList?.find((opt) => opt?._id === metadataSchemaId) || editSchemaData}
                          inputValue={(schemaList?.find((opt) => opt?._id === metadataSchemaId)?.name || editSchemaData?.name)}
                          error={isSaveClicked && !metadataSchemaId?.toString()?.length}
                          helperText={(isSaveClicked && !metadataSchemaId?.toString()?.length) && 'Schema is required'}
                          ListboxComponent={
                          ListboxComponent as React.ComponentType<React.HTMLAttributes<HTMLElement>>
                        }
                          getOptionLabel={(option: any) => option?.name || ''}
                          isOptionEqualToValue={(option: any, val: any) => option?._id === val}
                          width="308px"
                          sx={{
                            '& .css-wb57ya-MuiFormControl-root-MuiTextField-root': {
                              width: '308px'
                            },
                            '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                              padding: '0px'
                            }
                          }}
                          onChange={(event: any, newValue: any) => {
                            handleValue(index, 'metadataSchemaId', newValue?._id || '');
                            setEditSchemaData(newValue === null ? {} : newValue);
                          }}
                          MenuProps={{ PaperProps: { sx: { maxHeight: 300, maxWidth: 500 } } }}
                          renderOption={(propsData, option: any, { selected }) => (
                            <li {...propsData} style={{ display: 'flex' }}>
                              {option?.name}
                            </li>
                          )}
                          renderInput={(params) => (
                            <TextField
                              {...params} placeholder="Select Schema" size="small" variant="outlined"
                              error={isSaveClicked && !metadataSchemaId?.toString()?.length}
                              helperText={(isSaveClicked && !metadataSchemaId?.toString()?.length) && 'Schema is required'}
                              InputProps={{
                                ...params.InputProps,
                              }}
                            />
                          )}
                        />
                      ) : (type === 'meta_clone' || type === 'meta_move') ? (
                        <Box sx={{ mb: '10px', width: '308px' }}>
                          <AutocompleteField
                            id="metadata"
                            multiple
                            size="small"
                            name="metadata"
                            label="Metadata"
                            disableCloseOnSelect
                            placeholder={!metaConfig?.length ? 'Select one or more metadata category' : ''}
                            renderTags={() => null}
                            options={metadataTypeList}
                            getOptionLabel={(option: any) => option?.label || ''}
                            isOptionEqualToValue={(option: any, val: any) => option?.value === val?.value}
                            value={metaConfig}
                            onChange={(e, newValue) => {
                              handleValue(index, 'metaConfig', newValue);
                            }}
                            error={isSaveClicked && !metaConfig?.length}
                            helperText={isSaveClicked && (!metaConfig?.length && 'Please select metadata')}
                            renderOption={(prop, option: any, { selected }) => (
                              <MenuItem {...prop}>
                                <Checkbox
                                  checked={selected}
                                  sx={{ padding: '4px 9px' }}
                                />
                                {option?.label}
                              </MenuItem>
                            )}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                variant="outlined"
                                placeholder={!metaConfig?.length ? 'Select one or more metadata category' : ''}
                                error={isSaveClicked && !metaConfig?.length}
                                InputProps={{
                                  ...params.InputProps,
                                  style: { whiteSpace: 'nowrap', overflowX: 'auto', textOverflow: 'ellipsis' },
                                  startAdornment: (
                                    <Typography
                                      sx={{
                                        fontSize: 14,
                                        fontWeight: 300,
                                        whiteSpace: 'nowrap',
                                        overflowX: 'auto',
                                        width: '236px',
                                        maxWidth: 'fit-content',
                                        '&::-webkit-scrollbar': { height: 0 },
                                      }}
                                    >
                                      {metaConfig?.map((item) => item.label).join(', ')}
                                    </Typography>
                                  ),
                                }}
                              />
                            )}
                          />
                          {extendedIncluded && (
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', mt: '10px' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <SdInput
                                variant="outlined"
                                label="Extended Metadata Providers"
                                placeholder="Enter comma-delimited provider names"
                                width="308px"
                                value={listOfProvider}
                                onKeyDown={validateKey}
                                onPaste={handlePaste}
                                onChange={(e) => handleValue(index, 'listOfProvider', e.target.value)}
                              />
                            </Box>
                          </Box>
                          )}
                          {aiEnrichedIncluded && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', mt: '10px' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <SdInput
                                  variant="outlined"
                                  label="AI Enriched Metadata Providers"
                                  placeholder="Enter comma-delimited provider names"
                                  width="308px"
                                  value={listOfAiEnrichedProvider}
                                  onKeyDown={validateKey}
                                  onPaste={handlePaste}
                                  onChange={(e) => handleValue(index, 'listOfAiEnrichedProvider', e.target.value)}
                                />
                              </Box>
                            </Box>
                          )}
                        </Box>
                      ) : (

                        <SdInput
                          variant="outlined"
                          label="Tag"
                          name="tag"
                          placeholder="Add Action Tag"
                          width="308px"
                          disabled={type === 'csv_export'}
                          autoFocus={false}
                          value={tag}
                          onKeyDown={validateKey}
                          onPaste={handlePaste}
                          onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'tag', e.target.value)}
                          error={isSaveClicked && !tag?.length && type !== 'csv_export'}
                          helperText={isSaveClicked && !tag?.length && type !== 'csv_export' && 'Tag is required'}
                        />
                      )}
                      {/* <SdSelect
                      label="Tag"
                      name="targetType"
                      placeholder="Select Action Tag"
                      width="210px"
                      value={tag}
                      onChange={(e:React.ChangeEvent<HTMLInputElement>) => handleValue(index, 'tag', e.target.value)}
                      error={isSaveClicked && !tag?.length}
                      helperText={isSaveClicked && !tag?.length && 'Tag is required'}
                    >
                      {Tags?.map((e, i) => <MenuItem value={e?.value} key={e?.label}>{e?.label}</MenuItem>)}
                    </SdSelect> */}
                      {
                      arr.length !== 1
                      && (
                        <Box sx={{ display: 'flex', alignSelf: (type === 'meta_clone' || type === 'meta_move') ? 'center' : 'end', marginBottom: (type === 'meta_clone' || type === 'meta_move') ? (aiEnrichedIncluded && !extendedIncluded) ? '60px' : (extendedIncluded && !aiEnrichedIncluded) ? '60px' : (aiEnrichedIncluded && extendedIncluded) ? '130px' : '36px' : '10px' }}>
                          <Tooltip title="Remove">
                            <RemoveCircleOutlineIcon sx={{ cursor: 'pointer' }} color="disabled" onClick={() => setMultipleFields(multipleFields.filter((itm, ind) => ind !== index))} />
                          </Tooltip>
                        </Box>
                      )
                    }
                      {
                      (index === arr.length - 1)
                      && (
                      <Box sx={{ display: 'flex', alignSelf: (type === 'meta_clone' || type === 'meta_move') ? 'center' : 'end', marginBottom: (type === 'meta_clone' || type === 'meta_move') ? (aiEnrichedIncluded && !extendedIncluded) ? '60px' : (extendedIncluded && !aiEnrichedIncluded) ? '60px' : (aiEnrichedIncluded && extendedIncluded) ? '130px' : '36px' : '10px' }}>
                        <Tooltip title="Add">
                          <AddCircleOutline
                            sx={{ cursor: 'pointer' }} color="disabled"
                            onClick={() => handleAddFileds()}
                          />
                        </Tooltip>
                      </Box>
                      )
                    }
                    </Box>
                  );
                })
              }
            </Box>
          </Box>
                )}
      />
      <ConfirmationDialog
        message="Are you sure you want to delete selected Action?"
        onCancel={() => setDeleteAction('')}
        onConfirm={() => {
          handleDelete(deleteAction);
          setDeleteAction('');
        }}
        open={deleteAction?.length > 0}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="You have made changes to the Group, Acts, or Tag. Are you sure you want to update the action with these changes?"
        onCancel={() => setIsConfirmDialog(false)}
        onConfirm={() => {
          UpdateAction();
          setIsConfirmDialog(false);
        }}
        open={isConfirmDialog}
        cancelText="Cancel"
        confirmText="Ok"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      {isJumpToPage && (
      <ActionTriggerJumpDialog
        open={isJumpToPage}
        handleClose={() => setIsJumpToPage(false)}
        setTab={setTab}
        getActionId={getActionId}
      />
      )}

      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoomCenter}
        // maxWidth="xs"
        // size="25%"
        message=""
        title="Edit a color label"
        open={colorPicker}
        onCancel={() => { setColorPicker(false); setDefaultColorPicker('#A9B4BE'); setDefaultColorLabel(''); }}
        onConfirm={() => { setNewColorTags(({ label: defaultColorLabel, color: defaultColorPicker })); setColorPicker(false); }}
        confirmText="Ok"
        cancelText="Cancel"
        cancelVariant="text"
        extensionField={(
          <Box onClick={() => {}}>
            <FormControlLabel
              label="Name: "
              labelPlacement="start"
              sx={{
                ml: 0,
                whiteSpace: 'nowrap',
                width: '100%',
                cursor: 'default',
                justifyContent: 'space-between',
                alignItems: 'start',
                flexDirection: 'row-reverse',
              }}
              control={(
                <FormControl sx={{ flexGrow: 1, ml: '74px' }} variant="outlined">
                  <SdInput
                    name="name"
                    value={defaultColorLabel}
                    placeholder="Enter field name"
                    variant="outlined"
                    onChange={(e) => handleLabelChange(e.target.value)}
                    size="small"
                  />
                  {/* <FormControl sx={{ flexGrow: 1, ml: '104px' }} variant="outlined"> */}
                  <Box marginTop="30px">
                    {colorArray.map((row, rowIndex) => (
                      <div
                        key={row[0]}
                        style={{ display: 'flex' }}
                      >
                        {row.map((cc) => (
                          <Box
                            key={cc}
                            sx={{
                              width: '30px',
                              height: '30px',
                              backgroundColor: cc,
                              margin: '5px',
                              padding: '5px',
                              cursor: 'pointer',
                              borderRadius: '5px',
                              border: `2px solid ${defaultColorPicker === cc ? 'white' : 'transparent'}`,
                              transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(1)',
                              transition: 'all 0.2s ease-in-out',
                              '&:hover': {
                                transform: defaultColorPicker === cc ? 'scale(1.2)' : 'scale(0.9)',
                              },
                            }}
                            onClick={() => handleColorChange(cc)}
                          />
                        ))}
                      </div>
                    ))}
                  </Box>
                </FormControl>
        )}
            />
          </Box>
        )}
      />

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[{
          ...(showJsonPyload === 'addAction' ? { url: '/action/save', jsonData: getPayload() } : showJsonPyload === 'updateAction' ? { url: `/action/update/${selectedField?._id}`, jsonData: getPayload() } : { url: '/action', queryParams: { searchTerms: searchedValue } })
        }]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
