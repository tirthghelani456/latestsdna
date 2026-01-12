import type { FC } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import { Avatar, Box, Button, Card, CardHeader, Divider, IconButton } from '@material-ui/core';
import { useDialog } from '../../hooks/use-dialog';
import { ExternalLink as ExternalLinkIcon } from '../../icons/external-link';
import { Eye as EyeIcon } from '../../icons/eye';
import { Trash as TrashIcon } from '../../icons/trash';
// import type { Project } from '../../types/project';
import { ActionList } from '../action-list';
import { ActionListItem } from '../action-list-item';
import { ConfirmationDialog } from '../confirmation-dialog';
import { PropertyList } from '../property-list';
import { PropertyListItem } from '../property-list-item';

interface ProjectInfoProps {
  project: any;
  onEdit: () => void;
}

export const ProjectInfo: FC<ProjectInfoProps> = (props) => {
  const { project, onEdit, ...other } = props;
  const [deleteDialogOpen, handleOpenDeleteDialog, handleCloseDeleteDialog] = useDialog();

  const handlePreview = (): void => {
    toast.error('This action is not available on demo');
  };

  const handleDelete = (): void => {
    handleCloseDeleteDialog();
    toast.error('This action is not available on demo');
  };

  return (
    <>
      <Card
        variant="outlined"
        {...other}
      >
        <CardHeader
          action={(
            <Button
              color="primary"
              onClick={onEdit}
              variant="text"
            >
              Edit
            </Button>
          )}
          title="Contact Info"
        />
        <Divider />
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            px: 3,
            py: 1.5
          }}
        >
          <Avatar
            alt={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].JOB._cdata}
            src="/static/user-brad_sipp.jpg"
            sx={{
              height: 64,
              mr: 1,
              width: 64
            }}
            variant="rounded"
          />
          <IconButton color="inherit">
            <ExternalLinkIcon />
          </IconButton>
        </Box>
        <PropertyList>
          <PropertyListItem
            divider
            label="Job Name"
            value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].JOB._cdata}
          />
          <PropertyListItem
            divider
            label="Job GUID"
            value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].JOB._attributes.guid}
          />
          <PropertyListItem
            divider
            label="Repo GUID"
            value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].ARCHIVESERVER._attributes.id}
          />
          <PropertyListItem
            divider
            label="Data Manager"
            value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].ARCHIVESERVER._cdata}
          />
          <PropertyListItem
            label="Is api proj"
            value={project.DNARESULT.ARCHIVEINFO._attributes.apiproj}
          />
        </PropertyList>
        <Divider />
        <ActionList>
          <ActionListItem
            icon={EyeIcon}
            onClick={handlePreview}
            label="Preview"
          />
          <ActionListItem
            icon={TrashIcon}
            label="Delete User Data"
            onClick={handleOpenDeleteDialog}
          />
        </ActionList>
      </Card>
      <ConfirmationDialog
        message="Are you sure you want to delete the user data? This can't be undone."
        onCancel={handleCloseDeleteDialog}
        onConfirm={handleDelete}
        open={deleteDialogOpen}
        cancelText="Cancel"
        confirmText="Confirm"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Delete user data"
        variant="error"
      />
    </>
  );
};

ProjectInfo.propTypes = {
  onEdit: PropTypes.func,
  // @ts-ignore
  project: PropTypes.object.isRequired
};
