/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Box, Grid, styled, Typography } from '@material-ui/core';
import PropTypes from 'prop-types';
import { lightNeutral } from 'src/colors';
import { ResourceUnavailable } from '../resource-unavailable';

interface ProbeAnalysisStatsProps {
  summary? : any;
  isLoading? : boolean;
}

const StatsCards = styled('div')(
  () => ({
    display: 'flex',
    gap: '10px',
    marginTop: '10px'
  })
);

export const ProbeAnalysisStats: FC<ProbeAnalysisStatsProps> = ({ summary, isLoading }) => {
  const titleForStats = [
    { label: 'TOTAL SCANNED FILES', value: summary?.selectedPreEmptiveScan || 0, icon: '/static/pAScanLogo.png', width: '20px', height: '20px' },
    { label: 'TOTAL SELECTED FILES', value: summary?.totalFilesFound || 0, icon: '/static/pASelectedLogo.png', width: '20px', height: '20px' },
    { label: 'MD5 PROBE FAILED', value: summary?.md5ProbeFailed || 0, icon: '/static/pAMd5Logo.png', width: '20px', height: '20px' },
    { label: 'M-DATA PROBE FAILED', value: summary?.mDataProbeFailed || 0, icon: '/static/pAMDataLogo.png', width: '22px', height: '17px' },
  ];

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
          >
            {summary ? box.value : 'No Data'}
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

ProbeAnalysisStats.propTypes = {
  summary: PropTypes.object,
  isLoading: PropTypes.bool,
};
