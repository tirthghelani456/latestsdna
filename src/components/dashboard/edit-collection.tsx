import { FC, useState } from 'react';
import PropTypes from 'prop-types';
import { Button, ButtonProps, Dialog, IconButton, Tooltip, Box, DialogContent } from '@material-ui/core';
import { EditCollectionIcon } from 'src/icons/edit-collection';
import DraggableBrowser from 'src/shared/utils/dragabbleBrowser';
import CloseIcon from '@mui/icons-material/Close';
import CollectionDialog from './collection-dialog';

interface EditCollectionProps extends ButtonProps {
  disabled: boolean;
  setIsUpdateCollection?: (collection: boolean) => void;
  handleToastOpen?: (result?: any) => void;
  analysisType?: string
}

export const EditCollection: FC<EditCollectionProps> = ({ disabled, setIsUpdateCollection, handleToastOpen, analysisType }) => {
  const [isCollectionDialogOpen, setIsCollectionDialogOpen] = useState(false);
  const handleCloseDialog = () => {
    setIsCollectionDialogOpen(false);
    setIsUpdateCollection(false);
  };
  return (
    <>
      <Tooltip title="Manage Collections">
        <Button
          variant="contained"
          disabled={disabled}
          size="large"
          onClick={() => setIsCollectionDialogOpen(true)}
          sx={{
            borderLeft: 'hidden',
            // borderTopLeftRadius: '0px',
            // borderBottomLeftRadius: '0px',
            border: '1px solid rgba(101, 143, 254, 0.5)'
          }}
        >
          <EditCollectionIcon sx={{ p: 0 }} />
        </Button>
      </Tooltip>
      <Dialog
        onClose={handleCloseDialog}
        open={isCollectionDialogOpen}
        PaperProps={{
          sx: {
            width: '100%',
            maxWidth: '1200px',
            boxShadow: '0px 0px 0px 1px #65676E',
            padding: '10px'
          }
        }}
        PaperComponent={DraggableBrowser}
      >
        <Box id="draggableDialog" style={{ cursor: 'move', height: '30px' }}>
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent>
          <CollectionDialog onClose={handleCloseDialog} setIsUpdateCollection={setIsUpdateCollection} handleToastOpen={handleToastOpen} analysisType={analysisType} />
        </DialogContent>
      </Dialog>
    </>
  );
};
EditCollection.propTypes = {
  disabled: PropTypes.bool,
  setIsUpdateCollection: PropTypes.func,
  handleToastOpen: PropTypes.func,
  analysisType: PropTypes.string
};
