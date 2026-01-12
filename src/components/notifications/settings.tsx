/* eslint-disable array-callback-return */
import styled from '@emotion/styled';
import {
  Box,
  Checkbox,
  FormControlLabel,
  Switch,
  Typography,
} from '@material-ui/core';
import { darkText } from 'src/colors';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '17.5px 42px',
    borderBottom: '1px solid #2A2F3C',
    width: '100%'
  }))
);

const notifications = [
  { key: 'Job related', value: ['Job creation', 'Start job', 'Stop job', 'Delete job'] },
  { key: 'Access control related', value: ['Add access control', 'Delete access control', 'Global settings'] },
  { key: 'Queued tasks', value: ['Mark files', 'Export tickets', 'Calculated field calculation', 'Export reports'] },
  { key: 'Users', value: ['Add user', 'Delete user', 'Update user'] },
  { key: 'Scheduled Jobs', value: ['Start job', 'Stop job', 'Finished job', 'Failed job'] },
];

export const AlertsSettings = () => {
  const renderNotificationsType = (item) => (
    item?.value?.map((data) => (
      <Box display="flex">
        <FormControlLabel
          label={data} sx={{ color: darkText.secondary,
            fontSize: 14,
            fontWeight: 400,
            lineHeight: 1.6 }} control={(
              <Checkbox
                data-testid="notificationType"
              />
                )}
        />
      </Box>
    ))
  );

  return (
    <>
      <SdPageHeader
        header="Notifications Settings"
      />
      <SdPageContainer
        sx={{
          display: 'flex',
          flexDirection: 'row',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            overflow: 'auto',
            gap: '10px',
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
              p: '24px 42px 0px 42px',
            }}
          >
            <Typography variant="h4" color="primary">Set notification settings</Typography>
          </Box>
          <Box>
            {
                  notifications?.map((item) => (
                    <SectionDiv>
                      <Box display="flex" gap={2} width="40%">
                        <Switch
                          color="success"
                        />
                        <Typography variant="body2" color={darkText.secondary}>{item?.key}</Typography>
                      </Box>
                      <Box width="60%">
                        { renderNotificationsType(item)}
                      </Box>
                    </SectionDiv>
                  ))
            }
          </Box>
        </Box>
      </SdPageContainer>
    </>
  );
};
