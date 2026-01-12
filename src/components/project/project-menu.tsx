import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '@material-ui/core';
import { Edit as EditIcon } from 'src/icons/edit';
import Proptypes from 'prop-types';
import { Project } from 'src/types/project';
import { usePopover } from '../../hooks/use-popover';

interface ProjectMenuProps {
  jobguid: Project;
}

export const ProjectMenu: FC<ProjectMenuProps> = (props) => {
  const {
    jobguid
  } = props;
  const navigate = useNavigate();
  const [anchorRef] = usePopover();

  const handleEdit = (e): void => {
    e.stopPropagation();
    navigate(`/dashboard/projects/${jobguid?.jobGuid}/options`);
  };

  return (
    <>
      <IconButton
        onClick={handleEdit}
        ref={anchorRef}
        {...props}
      >
        <EditIcon />
      </IconButton>
    </>
  );
};

ProjectMenu.propTypes = {
  jobguid: Proptypes.any
};
