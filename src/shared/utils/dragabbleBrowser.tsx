import Draggable from 'react-draggable';
import Paper from '@mui/material/Paper';

const DraggableBrowser = (props) => (
  <Draggable handle="#draggableDialog" cancel={'[class*="MuiDialogContent-root"]'} bounds="body">
    <Paper {...props} />
  </Draggable>
);

export default DraggableBrowser;
