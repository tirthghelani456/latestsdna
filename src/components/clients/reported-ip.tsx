/* eslint-disable no-nested-ternary */
import { Box, List, ListItem, Typography } from '@material-ui/core';
import { darkBackground, darkSecondary } from 'src/colors';
import { ResourceUnavailable } from '../resource-unavailable';

interface IReportedIpList {
  isLoading: boolean,
  selectedClientInfo : any
}

export const ReportedIpList = (props:IReportedIpList) => {
  const { selectedClientInfo, isLoading } = props;

  const ipList = selectedClientInfo?.auto_lan_mappings !== '' ? selectedClientInfo?.auto_lan_mappings?.split(';') : [];

  return (
    <Box
      height="100%" sx={{ display: 'flex',
        minWidth: '290px',
        flexDirection: 'column',
        backgroundColor: darkBackground.paper, }}
    >
      <Typography
        sx={{ display: 'flex',
          justifyContent: 'start',
          alignItems: 'center',
          p: '6px 24px',
          backgroundColor: `${darkSecondary.main}80`,
          borderTop: '1px solid rgba(124, 133, 162, 0.5)',
          borderBottom: '1px solid rgba(124, 133, 162, 0.5)' }} variant="subtitle1"
      >
        {selectedClientInfo?.clientdesc || ''}
        {' '}
        IP List
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'row', backgroundColor: 'rgba(40, 48, 59, 1)', justifyContent: 'space-between' }}>
        <Typography sx={{ display: 'flex', alignItems: 'center', p: '6px 24px', fontSize: '12px' }} variant="subtitle1">
          IP
        </Typography>
        <Typography sx={{ display: 'flex', alignItems: 'center', p: '6px 30px', fontSize: '12px' }} variant="subtitle1">
          Port
        </Typography>
      </Box>

      {
        !isLoading ? ipList?.length ? (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ p: '6px 18px' }}>
              {ipList?.map((item, index) => (
                <List disablePadding>
                  <ListItem
                    key={`${index.toString()}${item}key`}
                    sx={{
                      p: '4px',
                      fontSize: '13px',
                    }}
                  >
                    {item?.split(':')[0]}
                  </ListItem>
                </List>
              ))}
            </Box>
            <Box sx={{ p: '6px 18px' }}>
              {ipList?.map((item, index) => (
                <List disablePadding>
                  <ListItem
                    key={`${index.toString()}${item}key`}
                    sx={{
                      p: '4px',
                      fontSize: '13px',
                    }}
                  >
                    {item?.split(':')[1]}
                  </ListItem>
                </List>
              ))}
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', p: '6px 24px' }}>
            <Typography variant="subtitle2">No IP List</Typography>
          </Box>
        )
          : <ResourceUnavailable />
      }
    </Box>
  );
};
