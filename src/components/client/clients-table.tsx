import type { FC } from 'react';
import Proptypes from 'prop-types';
import { Box } from '@material-ui/core';
import type { Client } from '../../types/client';

interface ClientsTableProps {
  clients: Client[];
}

export const ClientsTable: FC<ClientsTableProps> = (props) => {
  const {
    clients
  } = props;

  console.log(clients);

  return (
    <Box>asdfasdf</Box>
  );
};

ClientsTable.defaultProps = {
  clients: []
};

ClientsTable.propTypes = {
  clients: Proptypes.array,
};
