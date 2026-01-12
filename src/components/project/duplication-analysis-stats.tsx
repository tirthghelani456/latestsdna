/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useEffect, useState } from 'react';
import { Box, Grid, IconButton, styled, Typography } from '@material-ui/core';
import PropTypes from 'prop-types';
import { lightNeutral } from 'src/colors';
import { projectApi } from 'src/api/project';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { ResourceUnavailable } from '../resource-unavailable';

interface DuplicationAnalysisStatsProps {
  isLoading? : boolean;
  summary?: any;
  sourceProject?: any
}

const StatsCards = styled('div')(
  () => ({
    display: 'flex',
    gap: '10px',
    marginTop: '10px'
  })
);

export const DuplicationAnalysisStats: FC<DuplicationAnalysisStatsProps> = ({ isLoading, summary, sourceProject }) => {
  const bytesToGbValue = 1024 * 1024 * 1024;
  const titleForStats = [
    {
      label: 'SOURCE PROJECT',
      value: sourceProject?.displayName,
      icon: '/static/duplication-source-project.png',
      width: '25px',
      height: '25px',
    },
    {
      label: 'TOTAL FILES / SIZE',
      value: `${new Intl.NumberFormat('en-US').format(summary?.totalFiles)} files / ${(summary?.totalSizeInBytes / bytesToGbValue).toFixed(2)} GB` || 0,
      icon: '/static/pAScanLogo.png',
      width: '20px',
      height: '20px'
    },
    {
      label: 'DUPLICATE FILES / SIZE',
      value: `${new Intl.NumberFormat('en-US').format(summary?.duplicateFiles)} files / ${(summary?.duplicateSizeInBytes / bytesToGbValue).toFixed(2)} GB` || 0,
      icon: '/static/pASelectedLogo.png',
      width: '20px',
      height: '20px'
    },
    {
      label: 'UNIQUE FILES / SIZE',
      value: `${new Intl.NumberFormat('en-US').format(summary?.totalFiles - summary?.duplicateFiles)} files / ${((summary?.totalSizeInBytes - summary?.duplicateSizeInBytes) / bytesToGbValue).toFixed(2)} GB` || 0,
      icon: '/static/pAMd5Logo.png',
      width: '20px',
      height: '20px'
    },
  ];

  const handleJumpToSourceProject = () => {
    window.open(`/dashboard/projects/${sourceProject?.storeGuid}/Folders`, '_blank');
  };

  const dataArray = titleForStats.map((box) => (
    <Grid item md={4} sm={4} xs={12} key={box.label}>
      <Box
        display="flex"
        sx={{
          backgroundColor: lightNeutral[900],
          border: 'none',
          alignItems: 'center',
          borderRadius: 1,
          px: 2,
          py: 2,
          height: '130px'
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          sx={{
            height: 54,
            width: 54,
            backgroundColor: 'info.main',
            borderRadius: '50%',
            marginRight: 2
          }}
        >
          <Box
            component="img"
            sx={{
              width: box.width,
              height: box.height,
            }}
            alt="The house from the offer."
            src={box.icon}
          />
        </Box>

        <Box display="flex" flexDirection="column">
          <Typography
            color="info.main"
            variant="overline"
            fontSize={16}
          >
            {box.label}
          </Typography>
          <Typography
            color="textPrimary"
            variant="h6"
            fontSize={16}
            sx={box.label === 'SOURCE PROJECT' && {
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            {(summary || box.label === 'SOURCE PROJECT') ? box.value : 'No Data'}
            {box.label === 'SOURCE PROJECT' && (
              <IconButton onClick={() => handleJumpToSourceProject()} sx={{ padding: '0px' }}>
                <OpenInNewRoundedIcon fontSize="small" color="primary" />
              </IconButton>
            )}
          </Typography>
        </Box>
      </Box>

    </Grid>
  ));

  return (
    <StatsCards>
      {
        isLoading ? <ResourceUnavailable sx={{ margin: 'auto auto', backgroundColor: 'black' }} />
          : dataArray
      }
    </StatsCards>
  );
};

DuplicationAnalysisStats.propTypes = {
  isLoading: PropTypes.bool,
  summary: PropTypes.object,
  sourceProject: PropTypes.string
};
