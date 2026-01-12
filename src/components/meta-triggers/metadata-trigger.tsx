/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box } from '@material-ui/core';
import { Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { MetaDataTriggerAction } from './metadata-trigger-actions';
import { MetadataTriggerActionsQueue } from './metadata-trigger-actions-queue';
import { TriggerAutomation } from './trigger-automation';
import { TriggerActionSchema } from './action-tigger-schema';

const tabs = [
  {
    label: 'Runs',
    value: 'action_queue'
  },
  {
    label: 'Actions',
    value: 'action'
  },
  {
    label: 'Automations',
    value: 'automation'
  },
  {
    label: 'Action Schema',
    value: 'schema'
  },
];

export const MetaDataTrigger = () => {
  const [tab, setTab] = useState('action_queue');
  const [highlightRecord, setHighlightRecord] = useState({ runs: '', automation: '' });

  return (
    <>
      <SdPageHeader
        header="Action Triggers"
      />
      <Box sx={{ display: 'flex', gap: '10px', paddingLeft: '24px' }}>
        <Tabs
          value={tab}
          onChange={(e: any, newValue) => setTab(newValue)}
          textColor="primary"
          indicatorColor="primary"
          aria-label="secondary tabs example"
        >
          {
            tabs?.map(({ label, value }) => (
              <Tab
                // icon={label === 'action' ? <AppliedMetadataIcon sx={{ 'svg path': { fill: tab === value ? '#7B61FF' : '#7E7F86' }, mt: '2px' }} /> : <CalculatedIcon sx={{ 'svg path': { fill: tab === value ? '#7B61FF' : '#7E7F86' }, fontSize: '26px' }} />}
                sx={{ minHeight: 'unset' }}
                key={value}
                value={value}
                label={label}
                iconPosition="start"
              />
            ))
          }
        </Tabs>
      </Box>
      <Box display="flex">
        <SdPageContainer
          sx={{
            maxHeight: 'calc(100vh - 200px)',
            height: 'calc(100vh - 200px)',
            padding: '0px'
          }}
        >
          <Box
            sx={{
              width: '100%',
              height: '100%',
              overflow: 'auto',
              gap: '10px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {
              tab === 'action_queue'
              && <MetadataTriggerActionsQueue highlightRecord={highlightRecord} setHighlightRecord={setHighlightRecord} setTab={setTab} />
            }
            {
              tab === 'action'
              && <MetaDataTriggerAction setTab={setTab} />
            }
            {
              tab === 'automation'
              && <TriggerAutomation highlightRecord={highlightRecord} setHighlightRecord={setHighlightRecord} setTab={setTab} />
            }
            {
              tab === 'schema'
              && <TriggerActionSchema highlightRecord={highlightRecord} setHighlightRecord={setHighlightRecord} setTab={setTab} />
            }
          </Box>

        </SdPageContainer>
      </Box>
    </>
  );
};
