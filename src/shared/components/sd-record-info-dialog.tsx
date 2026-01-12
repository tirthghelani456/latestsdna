/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Close, ContentCopy, Search } from '@mui/icons-material';
import { Box, Dialog, DialogContent, DialogTitle, Divider, IconButton, List, ListItem, ListItemText, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { SdInput } from './sd-input';

export const RecordInfoDialog = (props) => {
  const { open, handleClose, data, handleToastOpen } = props;
  const [searchText, setSearchText] = useState('');
  const [currentRecords, setCurrentRecords] = useState(data);

  const copyContentToClipboard = async (val) => {
    try {
      await navigator.clipboard.writeText(val);
      handleToastOpen({
        status: true,
        message: 'Copied',
      });
    } catch (err) {
      console.error('Failed to copy: ', err);
      handleToastOpen({
        status: false,
        message: 'Failed to copy',
      });
    }
  };

  useEffect(() => {
    if (searchText) {
      const lowerSearch = searchText.toLowerCase();

      const filteredData = Object.keys(data).reduce((acc, key) => {
        const valueStr = data[key]?.toString().toLowerCase();

        if (key.toLowerCase().includes(lowerSearch) || (valueStr && valueStr !== '-' && valueStr.includes(lowerSearch))) {
          acc[key] = data[key];
        }
        return acc;
      }, {});

      setCurrentRecords(filteredData);
    } else {
      setCurrentRecords(data);
    }
  }, [searchText, data]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { maxWidth: '1000px', width: '1000px', maxHeight: '720px' } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          Record Details
          <Typography sx={{ fontSize: '16px', fontWeight: 300 }}>
            {data?.jobName}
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
          border: '1px solid #65676E',
          borderRadius: '6px',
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
            <Box sx={{ overflow: 'auto', height: '445px' }}>
              {Object.keys(currentRecords)?.length > 0 ? Object.keys(currentRecords)?.map((ele, i) => (
                <>
                  <ListItem
                    sx={{ display: 'flex',
                      p: '4px 16px',
                      ':hover': {
                        boxShadow: 'inset 2px 1px #7b61ff,inset -2px -1px #7b61ff',
                      }
                    }}
                  >
                    <ListItemText sx={{ width: '30%' }}>
                      <Typography variant="body2">
                        {ele}
                      </Typography>
                    </ListItemText>
                    <ListItemText sx={{ width: '70%', '& .MuiListItemText-primary': { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }}>
                      <Typography variant="body2">
                        {currentRecords[ele]?.toString() || '-'}
                      </Typography>
                      {currentRecords[ele]?.toString() && currentRecords[ele]?.toString() !== '-'
                && (
                <IconButton
                  size="small"
                  onClick={() => copyContentToClipboard(currentRecords[ele]?.toString())}
                  // sx={{ p: 0 }}
                >
                  <ContentCopy fontSize="small" />
                </IconButton>
                )}
                    </ListItemText>
                  </ListItem>
                  <Divider sx={{ borderColor: '#65676E' }} />
                </>
              )) : <Box sx={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No results found</Box>}
            </Box>
          </List>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
