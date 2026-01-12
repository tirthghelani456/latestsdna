import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Box, Grid } from '@material-ui/core';
import { Client } from 'src/types/client';
import { ResourceError } from '../components/resource-error';
import { ResourceLoading } from '../components/resource-loading';
// import { clientApi } from '../api/client';
import { useMounted } from '../hooks/use-mounted';
import gtm from '../lib/gtm';

interface ClientState {
  data?: Client;
  error?: string;
  isLoading: boolean;
}

export const ClientSummary: FC = () => {
  const mounted = useMounted();
  const [clientState, setClientState] = useState<ClientState>({ isLoading: true });
  const { clientGuid } = useParams();

  const getClient = async () => {
    setClientState(() => ({ isLoading: true }));

    if (mounted.current) {
      setClientState(() => ({
        isLoading: false,
        data: {
          clientid: '1',
          clientdesc: 'my client.',
          clientguid: 'asdfsf',
          opersystem: ''
        }
      }));
    }
  };

  useEffect(() => {
    getClient().catch(console.error);
  }, []);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  const renderContent = () => {
    // Wait for all resources to load
    if (clientState.isLoading) {
      return (
        <ResourceLoading />
      );
    }

    // If any resource has an error, display only 1 error message
    if (clientState.error) {
      return (
        <ResourceError />
      );
    }

    return (
      <>
        <Grid
          container
          spacing={3}
        >
          <Grid
            container
            item
            lg={4}
            spacing={3}
            sx={{ height: 'fit-content' }}
            xs={12}
          >
            <Grid
              item
              xs={12}
            >
              {clientState.data.clientdesc}
            </Grid>
            <Grid
              item
              xs={12}
            >
              {clientGuid}
            </Grid>
          </Grid>
          <Grid
            container
            item
            lg={8}
            spacing={3}
            sx={{ height: 'fit-content' }}
            xs={12}
          >
            <Grid
              item
              xs={12}
            >
              {/* <ClientFolders folders={clientState.data.folders} /> */}
            </Grid>
            <Grid
              item
              xs={12}
            >
              {/* <ClientCheckboxes client={clientState.data} /> */}
            </Grid>
          </Grid>
        </Grid>
        {/* <ClientDialog
          client={clientState.data}
          onClose={() => setOpenInfoDialog(false)}
          open={openInfoDialog}
        /> */}
      </>
    );
  };

  return (
    <>
      <Helmet>
        <title>Client: Summary | Carpatin Dashboard</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          flexGrow: 1
        }}
      >
        {renderContent()}
      </Box>
    </>
  );
};
