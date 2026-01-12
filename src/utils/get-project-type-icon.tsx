import { Cloud, Search } from '@material-ui/icons';
import { darkPrimary } from 'src/colors';
import { FileSystemIcon } from 'src/icons/file-system-workflow-icon';
import { TapeIcon } from 'src/icons/tape-icon';

export const getProjectTypeIcon = (projectType: string, projectTypeColor: string) => {
  const lower = projectType?.toLowerCase() || '';
  if (lower.includes('index')) {
    return <Search />;
  }
  if (lower.includes('object')) {
    return <Cloud />;
  }
  if (lower.includes('lto')) {
    return (
      <TapeIcon sx={{
        'svg path': {
          fill: `${projectTypeColor}`,
          fillOpacity: '1',
        },
      }}
      />
    );
  }
  return (
    <FileSystemIcon sx={{ 'svg path': {
      fill: `${projectTypeColor}`,
      fillOpacity: '1'
    } }}
    />
  );
};

export const getProjectIconBackground = (workflowGroup: string) => {
  const lower = workflowGroup?.toLowerCase();

  switch (lower) {
    case 'data protection':
      return '#72BD5C';

    case 'archive & tiering':
      return '#DB8F37';

    case 'migration':
      return '#4693DA';

    case 'index & analysis':
      return '#DB6AC2';

    case 'advanced':
      return '#209B93';

    case 'verification':
      return '#7B61FF';

    case 'one way sync':
      return '#ffcf73';

    case 'two way sync':
      return '#73FFF7';

    case 'ticketing':
      return '#FF8641';

    default:
      return `${darkPrimary.main}`;
  }
};
