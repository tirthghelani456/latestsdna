import { TapeProvider } from 'src/contexts/tape-context';
import { Tape } from './tape';

export const StorageTapeDevices = () => (
  <>
    <TapeProvider>
      <Tape />
    </TapeProvider>
  </>
);
