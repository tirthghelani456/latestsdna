import React, { useState, useEffect, useContext } from 'react';
import { Box, Card, FormControl, IconButton, List, ListItem, ListItemButton, ListItemIcon, MenuItem, Select, styled, Tooltip, Typography } from '@material-ui/core';
import { darkPrimary } from 'src/colors';
import { FolderSelect } from 'src/components/misc/folder-select';
import { AddCircleOutline, DeleteOutline, Folder, RemoveCircleOutline } from '@material-ui/icons';
import { ProjectContext } from 'src/contexts/project-context';

const ITEM_HEIGHT = 30;
const ITEM_PADDING_TOP = 5;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: '100px',
    },
  },
};

const SectionCard = styled(Card)(
  () => ({
    height: '296px',
    width: '100%',
    border: '1px solid #43434B'
  })
);

const CardHeader = styled('div')(
  () => ({
    display: 'flex',
    justifyContent: 'space-between',
    height: 50,
    backgroundColor: darkPrimary.dark,
    alignItems: 'center',
    padding: '24px 16px'
  })
);
const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C',
    flexDirection: 'column',
    rowGap: '10px'
  }))
);
const HeaderOptions = styled('div')(
  () => ({
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap'
  })
);

const SkipFoundHere = ({ data, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [openSelectSource, setOpenSelectSource] = useState<boolean>(false);
  const { project } = useContext(ProjectContext);

  const [removeOnDemandFiles, setRemoveOnDemandFiles] = useState([]);
  const [modifiedList, setModifiedList] = useState(data?.folder);

  const finalSourceData = (id, path) => {
    if (modifiedList.includes(id)) {
      if (path?.includes('.')) {
        const targetModification = path.split('.').filter((e) => e !== '/');

        return targetModification?.length > 1 ? `${targetModification[0]}${targetModification[1]?.replace('/', '')}` : `${targetModification[0]}`;
      }

      if (!path?.includes('.')) {
        return path;
      }
    }
    if (!modifiedList?.includes(id)) {
      return path;
    }
    return null;
  };

  const handleListData = (listId) => {
    if (!removeOnDemandFiles.includes(listId)) {
      setRemoveOnDemandFiles([...removeOnDemandFiles, listId]);
    } else {
      const deselectFile = removeOnDemandFiles.filter((item) => item !== listId);
      setRemoveOnDemandFiles(deselectFile);
    }
  };

  const handleRemoveFiles = (): void => {
    const removedList = modifiedList?.map((e) => {
      if (!removeOnDemandFiles.includes(e.id)) {
        return e;
      }
      return null;
    }).filter((item) => item);
    setModifiedList(removedList);
  };

  const handleDeleteFiles = () => {
    setModifiedList([]);
  };
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, }]);
    }
  };

  useEffect(() => {
    if (JSON.stringify(modifiedList) !== JSON.stringify(data?.folder)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [modifiedList]);

  const handleChange = (value, id) => {
    const modifiedData = modifiedList.map((item) => (item.id === id ? { ...item, depth: value } : item));
    setModifiedList(modifiedData);
  };

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        duplicateFolders: modifiedList?.map((item) => ({ path: item.path, depth: item.depth })) ?? []
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Skip, if Found Here</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Skips the file if it is found in any of the following paths at the specified depth</Typography>
      </Box>
      <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
        <SectionCard>
          <CardHeader>
            <Typography component="div" variant="body2" fontWeight="light">
              Skip selected folders
            </Typography>
            <HeaderOptions>
              <IconButton
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
                data-testid="deleteSkipAdd"
                onClick={() => {
                  setOpenSelectSource(true);
                }}
              >
                <AddCircleOutline />
              </IconButton>
              <IconButton
                onClick={handleRemoveFiles}
                disabled={removeOnDemandFiles?.length <= 0}
                data-testid="deleteSkipRemove"
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
              >
                <RemoveCircleOutline />
              </IconButton>
              <IconButton
                onClick={handleDeleteFiles}
                data-testid="deleteSkipDelete"
                sx={{
                  cursor: 'pointer',
                  p: 0
                }}
              >
                <DeleteOutline />
              </IconButton>
            </HeaderOptions>
          </CardHeader>
          <List>
            <ListItem
              disablePadding
            >
              <ListItemButton
                sx={{ p: 0, m: 0, bgcolor: '#2B2F3C', height: '25px' }}
              >
                <Box display="flex" justifyContent="space-between" width="100%" bgcolor="#2B2F3C" px="15px">
                  <Box display="flex" alignItems="center" width="70%" fontSize="12px" bgcolor="#2B2F3C">
                    <span> Folder Name</span>
                  </Box>
                  <Box fontSize="12px" bgcolor="#2B2F3C" display="flex" alignItems="center">
                    <span>Search Depth</span>
                  </Box>
                </Box>
              </ListItemButton>
            </ListItem>
          </List>
          <Box height="calc(100% - 90px)" overflow="scroll">

            {
              modifiedList?.map((folder, index) => (
                <ListItem
                  disablePadding
                  key={folder?.path + folder?.id?.toString()}
                  onClick={() => handleListData(folder.id)}
                  sx={{ height: '25px', mt: index === 0 ? '0px' : '8px' }}
                >
                  <ListItemButton
                    sx={{ p: 0, height: '100%', width: '100%' }}
                    selected={removeOnDemandFiles.includes(folder?.id)}
                    data-testid="skipFolder"
                  >
                    <Box display="flex" justifyContent="space-between" width="100%" height="100%">

                      <Box width="70%" height="100%" fontSize="12px" padding="10px" display="flex" alignItems="center">
                        <ListItemIcon sx={{ minWidth: '35px' }}><Folder style={{ color: '#658FFE' }} /></ListItemIcon>
                        <Tooltip title={finalSourceData(folder.id, folder.path)}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{finalSourceData(folder.id, folder.path)}</span>
                        </Tooltip>
                      </Box>
                      <Box height="100%">
                        <FormControl sx={{
                          width: '100px',
                          height: '100%',
                          '& .MuiOutlinedInput-root': {
                            height: '100%',
                            '& .MuiSelect-select': {
                              fontSize: '12px !important'
                            }
                          }
                        }}
                        >
                          <Select
                            labelId="demo-simple-select-label"
                            id="demo-simple-select"
                            value={+folder.depth}
                            onChange={(e) => handleChange(e.target.value, folder.id)}
                            size="small"
                            onClick={(e) => e.stopPropagation()}
                            MenuProps={MenuProps}
                            sx={{ width: '100px', fontSize: '12px' }}
                            variant="outlined"
                            data-testid="folderDepth"
                          >
                            {
                              ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'].map((i) => (
                                <MenuItem value={i} data-testid={`depth-${i}`}>{i}</MenuItem>
                              ))
                            }
                          </Select>
                        </FormControl>
                      </Box>
                    </Box>
                  </ListItemButton>
                </ListItem>
              ))
            }
          </Box>
        </SectionCard>
        {openSelectSource && (
        <FolderSelect
          open={openSelectSource}
          onClose={() => setOpenSelectSource(() => false)}
          onSubmit={(newFolders: string[]) => {
            setOpenSelectSource(false);
            const addData = newFolders.map((item) => ({
              path: item,
              id: Math.abs((Math.random() * 100000)),
              depth: 1
            }));
            const newData = modifiedList || [];

            setModifiedList([...newData, ...addData]);
          }}
          pathParts={[]}
          clientMachine={project.clientmachineId}
        />
        )}
      </Box>
    </SectionDiv>
  );
};

export default SkipFoundHere;
