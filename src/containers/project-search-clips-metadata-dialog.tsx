/* eslint-disable react/no-array-index-key */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Close, Search } from '@mui/icons-material';
import { Box, CircularProgress, Dialog, DialogContent, DialogTitle, Divider, IconButton, List, ListItem, ListItemText, Typography } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { projectApi } from 'src/api/project';
import { SdInput } from 'src/shared/components/sd-input';
import Mark from 'mark.js';

export const SearchClipsMetadataViewDialog = (props) => {
  const { open, handleClose, repoGuid, id, title, searchedClipText } = props;
  const [searchText, setSearchText] = useState(searchedClipText || '');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [initialData, setInitialData] = useState(null);
  // const markClass = document.querySelector('.markDiv'); // requires an element with class "context" to exist
  // const instance = new Mark(markClass);
  const contentRef = useRef(null);

  // // Mark text api
  // const markSearchText = () => {
  //   if (searchText) {
  //     setTimeout(() => {
  //       instance.unmark({
  //         done: () => {
  //           instance.mark(searchText, {
  //             element: 'span',
  //             className: 'highlight'
  //           });
  //         }
  //       });
  //     }, 0);
  //   } else {
  //     instance.unmark(); // Ensure highlights are cleared if searchText is empty
  //   }
  // };

  const getSearchClipsMetadata = async () => {
    setLoading(true);
    const payload = {
      repoGuid,
      clipId: id
    };
    try {
      const response = await projectApi.getSearchClipsMetadata(payload);
      setInitialData(response?.response?.clipMetadataList);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getSearchClipsMetadata();
  }, []);

  useEffect(() => {
    if (contentRef?.current && data && Object.keys(data)?.length > 0) {
      const markInstance = new Mark(contentRef?.current);
      markInstance.unmark();
      if (searchText) {
        markInstance.mark(searchText, {
          element: 'span',
          className: 'highlight'
        });
      }
    }
  }, [searchText, data, loading]);

  // useEffect(() => {
  //   markSearchText();
  // }, [searchText, data]);

  useEffect(() => {
    if (searchText?.length > 0) {
      const lowerSearch = searchText?.toLowerCase();

      const filteredData = initialData && Object.keys(initialData)?.reduce((acc, key) => {
        const valueStr = initialData[key]?.toString()?.toLowerCase();

        if (key?.toLowerCase()?.includes(lowerSearch) || (valueStr && valueStr !== '-' && valueStr?.includes(lowerSearch))) {
          acc[key] = initialData[key];
        }
        return acc;
      }, {});

      setData(filteredData);
    } else {
      setData(initialData);
    }
  }, [searchText, initialData]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { maxWidth: '1000px', width: '1000px', maxHeight: '720px' } }}
    >
      {loading ? (
        <Box sx={{ padding: '24px', height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              Metadata Details
              <Typography sx={{ fontSize: '16px', fontWeight: 300 }}>
                {title}
              </Typography>
            </Box>
            <SdInput
              variant="outlined"
              placeholder="Search..."
              width="40%"
              value={searchText}
              onChange={(e) => setSearchText(e?.target?.value)}
              InputProps={{
                startAdornment: <Search fontSize="small" sx={{ mr: '4px' }} />,
                endAdornment: (
                  <IconButton size="small" onClick={() => setSearchText('')}>
                    <Close />
                  </IconButton>
                )
              }}
              FormHelperTextProps={{ style: { left: 0, color: 'rgb(217, 130, 43)', fontSize: '13px', fontWeight: 600, bottom: '-22px' } }}
              helperText={
                searchText?.length > 0 && data
                  ? `${Object.keys(data)?.length} ${Object.keys(data)?.length === 1 ? 'entry' : 'entries'} found`
                  : ''
              }
            />
          </DialogTitle>
          <DialogContent
            style={{
              padding: '0px 32px 32px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <Box sx={{
              // border: '1px solid #65676E',
              // borderRadius: '6px',
              backgroundColor: '#1e212a',
              position: 'relative'
            }}
            >
              <List sx={{ py: 0 }}>
                <ListItem
                  sx={{ display: 'flex',
                    backgroundColor: '#363089',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1
                  }}
                >
                  <ListItemText sx={{ width: '30%' }}>Key</ListItemText>
                  <ListItemText sx={{ width: '70%' }}>Value</ListItemText>
                </ListItem>
                <Box sx={{ overflow: 'auto', height: '445px' }} className="markDiv" ref={contentRef}>
                  {data && Object.keys(data)?.length > 0 ? Object.keys(data)?.map((ele) => (
                    <>
                      <ListItem
                        sx={{ display: 'flex',
                          p: '4px 16px',
                          ':hover': {
                            boxShadow: 'inset 2px 1px #7b61ff,inset -2px -1px #7b61ff',
                          },
                          borderBottom: '1px solid #2b2f3c',
                        }}
                      >
                        <ListItemText sx={{ width: '30%' }}>
                          <Typography variant="body2">
                            {ele}
                          </Typography>
                        </ListItemText>
                        <ListItemText sx={{ width: '70%', '& .MuiListItemText-primary': { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }}>
                          <Typography variant="body2">
                            {data[ele]?.toString() || '-'}
                          </Typography>
                        </ListItemText>
                      </ListItem>
                      {/* <Divider sx={{ borderColor: '#65676E' }} /> */}
                    </>
                  )) : <Box sx={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No results found</Box>}
                </Box>
              </List>
            </Box>
          </DialogContent>
        </>
      )}
    </Dialog>
  );
};
