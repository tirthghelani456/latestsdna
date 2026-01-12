import { ClientMachineInfoProvider } from 'src/contexts/clients-machine-info-context';
import { Clients } from './clients';

export const ClientsInfo = () => (
  <>
    <ClientMachineInfoProvider>
      <Clients />
    </ClientMachineInfoProvider>
  </>
);
