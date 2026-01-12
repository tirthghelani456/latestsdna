import { useCallback, useEffect, useState } from 'react';
import type { FC } from 'react';
import { Helmet } from 'react-helmet-async';
import { Box, Button, Card, Container, Typography } from '@material-ui/core';
import { useAuth } from 'src/hooks/use-auth';
import { LoadingArray } from 'src/types/loading-array';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import type { Client } from '../types/client';
import { clientApi } from '../api/client';
import { ClientsTable } from '../components/client/clients-table';
import { useMounted } from '../hooks/use-mounted';
import { Plus as PlusIcon } from '../icons/plus';
import gtm from '../lib/gtm';

export const Clients: FC = () => {
  const mounted = useMounted();
  const [clientsState, setClientsState] = useState<LoadingArray<Client>>({ isLoading: true });
  const { logout } = useAuth();

  const getClients = useCallback(async () => {
    setClientsState(() => ({ isLoading: true }));

    try {
      const result = await clientApi.getClients(0);

      if (mounted.current) {
        setClientsState(() => ({
          isLoading: false,
          data: result,
          dataLen: result.length,
        }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setClientsState(() => ({
          isLoading: false,
          error: err.message
        }));
      }
    }
  }, []);

  useEffect(() => {
    getClients().catch(console.error);
  }, []);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Helmet>
        <title>Clients: List | Carpatin Dashboard</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          flexGrow: 1
        }}
      >
        <Container
          maxWidth={false}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
          }}
        >
          <Box sx={{ py: 4 }}>
            <Box
              sx={{
                alignItems: 'center',
                display: 'flex'
              }}
            >
              <Typography
                color="textPrimary"
                variant="h4"
              >
                Clients
              </Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Button
                color="primary"
                onClick={() => console.log('no not yet.') /* setOpenCreateDialog(true) */}
                size="large"
                startIcon={<PlusIcon fontSize="small" />}
                variant="contained"
              >
                Add
              </Button>
            </Box>
          </Box>
          <Card
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1
            }}
          >
            {clientsState.isLoading ? <ResourceUnavailable /> : (
              <ClientsTable
                clients={clientsState.data}
              />
            )}
          </Card>
        </Container>
      </Box>
    </>
  );
};
