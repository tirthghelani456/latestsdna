/* eslint-disable @typescript-eslint/no-unused-vars */
import styled from '@emotion/styled';
import ExpandMore from '@mui/icons-material/ExpandMore';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
  AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { List, ListItemButton } from '@material-ui/core';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { darkPrimary } from 'src/colors';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion disableGutters elevation={0} square defaultExpanded TransitionProps={{ unmountOnExit: true }} sx={{ pl: '16px', pt: '2px' }} {...props} />
))(() => ({
  '& .MuiAccordionSummary-content': {
    margin: '0px',
  },
  '&:before': {
    display: 'none',
  },
}));

const AccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary {...props}>
    {props.children}
  </MuiAccordionSummary>
))(() => ({}));

const AccordionDetails = styled(MuiAccordionDetails)(() => ({
  paddingLeft: '32px',
  paddingRight: '16px',
  paddingTop: '0px',
  paddingBottom: '0px',
}));

export const SdAccordion = (props) => {
  const { header, options, active, isShowOption, optionClick } = props;
  const [mirrorDeletesOpen, handleOpenMirrorDeletes, handleCloseMirrorDeletes] = useDialog();
  const [expand, setExpand] = useState(true);

  return (
    <Accordion expanded={expand} style={{ display: isShowOption ? 'block' : 'none' }}>
      <AccordionSummary aria-controls={`${header}-content`} sx={{ fontSize: '12px', m: '0px', minHeight: '24px', color: active ? darkPrimary.main : '#506176' }} expandIcon={<ExpandMore sx={{ fontSize: '24px', width: '24px', height: '24px', color: '#506176' }} onClick={() => setExpand(!expand)} />} onClick={optionClick}>
        {header}
      </AccordionSummary>

      <AccordionDetails>
        <List disablePadding>
          {
            options?.map((option, index) => {
              const disable = () => {
                if (option.subdisplay === '1') {
                  return option.visible === 'true' ? 'block' : 'none';
                }
                return 'none';
              };
              const isHide = disable();
              return (
                <ListItemButton
                  key={`${index.toString()}${option.display}key`} sx={{ px: 0, py: '2px', fontSize: '12px', minHeight: '20px' }} style={{ display: isHide }}
                  data-testid={`${index.toString()}-${option.display}key`}
                  onClick={() => {
                    // @ts-ignore
                    if (window?.isDisable === false && window?.currentActiveScreen !== header) {
                      handleOpenMirrorDeletes();
                    } else {
                      optionClick(option.key);
                      ScrollIntoSectionById(option.key);
                    }
                  }}
                >
                  {option.display}
                </ListItemButton>
              );
            })
          }
        </List>
      </AccordionDetails>
      <ConfirmationDialog
        message="Are you sure you want to discard your changes?"
        onCancel={handleCloseMirrorDeletes}
        onConfirm={() => {
          handleCloseMirrorDeletes();
          optionClick();
        }}
        open={mirrorDeletesOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </Accordion>
  );
};

SdAccordion.propTypes = {
  header: PropTypes.string,
  options: PropTypes.any,
  active: PropTypes.bool,
  isShowOption: PropTypes.bool,
  optionClick: PropTypes.func,
};
