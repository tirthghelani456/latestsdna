/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/prop-types */
import { Box, IconButton, ListItemText, Menu, MenuItem, Slider, Typography } from '@mui/material';
import { ExactMatch } from 'src/icons/exactMatch';
import { FuzzyMatch } from 'src/icons/fuzzyMatch';
import { duplicationTypeInfo } from 'src/shared/utils/duplicationTypes';
import { useState } from 'react';
import { usePopover } from 'src/hooks/use-popover';
import { SdInput } from 'src/shared/components/sd-input';
import { ChevronDown } from 'src/icons/chevron-down';
import { ChecksumIcon } from 'src/icons/checksum';
import { FileNameIcon } from 'src/icons/filename';
import FilePresentIcon from '@mui/icons-material/FilePresent';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import { ConfirmationDialog } from './confirmation-dialog';

export const analysisTypes1 = {
  checksum: 'Checksum',
  'fuzzy-file-name': 'Fuzzy File Name',
  'fuzzy-clip-name': 'Fuzzy Clip Name'
};

const DuplicationAlgorithm = ({ duplicationType, setDuplicationType, fuzzyValue = 6, setFuzzyValue, analysisTypes = [], type = 'createFlow' }) => {
  const [selectedType, setSelectedType] = useState('');
  const [anchorRef, openMenu, handleOpenMenu, handleCloseMenu] = usePopover();
  const getJobrunTimeIcon = (analysisType) => {
    if (analysisType === 'checksum') {
      return <ChecksumIcon sx={{ mr: 1 }} />;
    } if (analysisType === 'fuzzy-clip-name') {
      return <FilePresentIcon sx={{ mr: 1, color: '#FFFFFFB2' }} />;
    } if (analysisType === 'fuzzy-file-name') {
      return <FileNameIcon sx={{ mr: 1 }} />;
    }
  };
  return (
    <Box>
      <Box width="400px" display="flex" flexDirection="column" justifyContent="center" padding={type === 'options' ? '0px' : '30px'} paddingBottom="10px" paddingLeft="12px">
        <Box width="300px">
          <Box
            display="flex"
            gap="20px"
            sx={{ width: '100%' }}
            marginBottom="30px"
          >
            <Box sx={{ width: '100%' }}>
              <Box ref={anchorRef}>
                <SdInput
                  variant="outlined"
                  value={analysisTypes1[duplicationType] || null}
                  // onChange={(event) => {}}
                  onClick={handleOpenMenu}
                  InputProps={{
                    readOnly: true,
                    endAdornment: (
                      <IconButton sx={{ p: 0 }} onClick={handleOpenMenu}>
                        <ChevronDown fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                      </IconButton>
                    ),
                    startAdornment: getJobrunTimeIcon(duplicationType)
                  }}
                  sx={{ width: '100%' }}
                />
              </Box>
              <Menu
                anchorEl={anchorRef.current}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                open={openMenu}
                onClose={handleCloseMenu}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
                sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
              >
                {
                  analysisTypes?.map(({ text, value }, ind) => (
                    <MenuItem key={value} value={value} style={{ display: 'flex', alignItems: 'center', paddingLeft: '20px' }}>
                      {getJobrunTimeIcon(value)}
                      <Box width="80%" onClick={() => { setDuplicationType(value); handleCloseMenu(); }}>
                        {text}
                      </Box>
                      <IconButton sx={{ position: 'absolute', right: 0, marginRight: '12px' }} onClick={() => setSelectedType(value)}>
                        <HelpOutlineRoundedIcon sx={{ color: '#FFFFFFB2' }} />
                      </IconButton>
                    </MenuItem>
                  ))
                }
              </Menu>
            </Box>
          </Box>
          {
            duplicationType !== 'checksum' && (
              <Box>
                <Slider
                  valueLabelDisplay="auto"
                  sx={{ marginBottom: '10px', width: '295px' }}
                  size="small"
                  value={fuzzyValue}
                  onChange={(e: any) => setFuzzyValue(e.target.value)}
                  marks
                  step={1}
                  min={1}
                  max={10}
                />
                <Box display="flex" justifyContent="space-between">
                  <FuzzyMatch />
                  <ExactMatch />
                </Box>
              </Box>
            )
          }
        </Box>
      </Box>
      {
        duplicationType !== 'checksum'
        && (
          <Box width="320px" display="flex" justifyContent="space-between">
            <Typography>
              Fuzzy
            </Typography>
            <Typography>
              Exact
            </Typography>
          </Box>
        )
      }
      {
        selectedType?.length > 0
        && (
          <ConfirmationDialog
            message=""
            open={selectedType?.length > 0}
            onCancel={() => setSelectedType('')}
            extensionField={(
              <Box onMouseLeave={() => setSelectedType('')}>
                {
                  duplicationTypeInfo[selectedType].map((item) => (
                    <li>{item}</li>
                  ))
                }
              </Box>
            )}
          />
        )
      }
    </Box>
  );
};

export default DuplicationAlgorithm;
