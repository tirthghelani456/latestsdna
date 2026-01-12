/* eslint-disable no-nested-ternary */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, IconButton, InputBase, MenuItem, Select, Typography, styled } from '@material-ui/core';
import { GridFooterContainer } from '@mui/x-data-grid-pro';
import React, { useState } from 'react';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';

export const SdGridFooter = (props) => {
  const { startCount, endCount, pagination, handlePaginationModelChange, isNextDisable, hidePageSizeSelection = false, totalCount = '', countLoading = false } = props;

  const handlePageChange = (next) => {
    if (next) {
      handlePaginationModelChange(pagination?.page + 1, pagination?.pageSize);
    } else {
      handlePaginationModelChange(pagination?.page - 1, pagination?.pageSize);
    }
  };

  const handlePageSizeChange = (e) => {
    handlePaginationModelChange(0, e?.target?.value);
  };

  const CustomInput = styled(InputBase)(({ theme }) => ({
    'label + &': {
      marginTop: theme.spacing(3),
    },
    '& .MuiInputBase-input': {
      borderRadius: 4,
      position: 'relative',
      border: 'none',
      fontSize: '14px',
      fontWeight: 400,
      padding: '10px 26px 10px 12px',
      transition: theme.transitions.create(['border-color', 'box-shadow']),
      '&:focus': {
        borderRadius: 4,
        borderColor: 'transparent',
        boxShadow: 'none',
      },
    },
  }));

  //   const startCount = page * pageSize + 1;
  //   const endCount = Math.min((page + 1) * pageSize, rows.length);

  return (
    <GridFooterContainer sx={{ display: 'flex', justifyContent: 'flex-end', minHeight: '52px !important', height: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', height: '100%' }}>
        {!hidePageSizeSelection && (
          <Typography variant="body2">
            Rows per page:
            <Select
              value={pagination?.pageSize}
              onChange={handlePageSizeChange}
              sx={{ marginLeft: '8px',
                mr: '24px',
                fontSize: '0.875rem',
                minWidth: '16px',
              }}
              input={<CustomInput />}
            >
              {[25, 50, 100, 250, 500, 1000]?.map((e) => <MenuItem value={e}>{e}</MenuItem>)}
            </Select>
          </Typography>
        )}
        <Typography variant="body2" style={{ marginRight: 'auto', display: 'flex' }}>
          {new Intl.NumberFormat('en-US').format(startCount)}
          -
          {new Intl.NumberFormat('en-US').format(endCount)}
          {hidePageSizeSelection && (
            <>
              {' '}
              of
              {' '}
              {countLoading ? (
                <Typography
                  color="#7B61FF"
                  variant="h6"
                  className="dot-pulse"
                  sx={{ ml: '25px', mt: '8px', mr: '10px', alignItems: 'center' }}
                />
              ) : (
                new Intl.NumberFormat('en-US').format(totalCount)
              )}
              {' '}
            </>
          )}
        </Typography>
        <Box sx={{ ml: !hidePageSizeSelection && '20px', pr: '2px' }}>
          <IconButton onClick={() => handlePageChange(false)} disabled={pagination?.page === 0}>
            <KeyboardArrowLeftIcon />
          </IconButton>
          <IconButton onClick={() => handlePageChange(true)} disabled={isNextDisable}>
            <KeyboardArrowRightIcon />
          </IconButton>
        </Box>
      </Box>
    </GridFooterContainer>
  );
};
