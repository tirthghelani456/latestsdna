/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Typography } from '@material-ui/core';

export const AnalysisChartHeader = ({ graphTitle, colors = [], legends = [] }) => (
  <Box width="100%" bgcolor="#1B1B23" borderRadius="7px 7px 0px 0px" display="flex" justifyContent="space-between" paddingLeft={3} paddingTop={1}>
    {
      graphTitle && (
        <>
          <Box>
            <Typography>{graphTitle}</Typography>
          </Box>
          <Box display="flex" alignItems="center" justifyContent="center" gap="5px" mr={1}>
            {
              legends && legends.length > 0 && legends.map((itm, ind) => (
                <Box marginRight={1} display="flex" alignItems="center" justifyContent="center">
                  <Box mt="2px" mr={1} bgcolor={colors[ind]} height="10px" width="10px" />
                  <Typography fontSize={14}>{itm}</Typography>
                </Box>
              ))
            }
          </Box>
        </>
      )
    }
    {
      !graphTitle && <Typography>No chart header</Typography>
    }
  </Box>
);
