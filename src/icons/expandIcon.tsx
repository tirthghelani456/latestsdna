import { createSvgIcon } from '@material-ui/core/utils';

export const ExpandIcon = createSvgIcon(
  <svg fill="white" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 19H19M19 19V15M19 19L15 15M9 5H5M5 5V9M5 5L9 9" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    <path d="M15 5H19M19 5V9M19 5L15 9M9 19H5M5 19V15M5 19L9 15" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </svg>,
  'Expand'
);
