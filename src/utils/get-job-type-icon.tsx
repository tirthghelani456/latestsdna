import { Storage } from '@material-ui/icons';
// import { VerificationIcon } from 'src/icons/verification';
import SecurityIcon from '@mui/icons-material/Security';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { Retrieve as RetrieveIcon } from '../icons/retrieve';
import { Store as StoreIcon } from '../icons/store';
import { Duplicate as DuplicateIcon } from '../icons/duplicate-menuIcon';
// import { Prob as ProbIcon } from '../icons/prob';
import { Index as IndexIcon } from '../icons/index-icon';

export const getJobTypeIcon = (projectType: string) => {
  const lower = projectType?.toLowerCase() || '';

  switch (lower) {
    case 'index':
      return <IndexIcon viewBox="0 0 20 20" sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px' }} />;
    case 'retrieve':
      return (
        <RetrieveIcon
          viewBox="0 0 20 20"
          sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px' }}
        />
      );
    case 'store':
      return <StoreIcon viewBox="0 0 20 20" sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px' }} />;
    case 'probe':
      return <SecurityIcon fontSize="medium" sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px', fill: 'white', fillOpacity: 0.7 }} />;
    case 'duplicate':
      return (
        <DuplicateIcon
          viewBox="0 0 20 20"
          sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px' }}
        />
      );
    case 'verify':
      return <TaskAltIcon fontSize="medium" sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px', fill: 'white', fillOpacity: 0.7 }} />;
    case 'delete':
      return <DeleteSweepIcon fontSize="medium" sx={{ width: '23px', height: '23px', margin: '8px 8px 0px 0px', fill: 'white', fillOpacity: 0.7 }} />;
    default:
      return <Storage />;
  }
};
