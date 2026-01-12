/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button, Menu } from '@mui/material';
import { usePopover } from 'src/hooks/use-popover';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { MenuItem } from '@material-ui/core';
import useToast from 'src/hooks/use-toast';
import { projectApi } from 'src/api/project';

const PathAction = ({
  tab = '', records = [], reloadFunction = () => { }, jobGuid = '', runId = '', projectName = '', flowType = '', handleToastOpen }) => {
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const reportType = {
    probe: 'ProbeAnalysis',
    duplication: 'DuplicationAnalysis',
    storage: 'StorageAnalysis'
  };

  const handleFlagOptions = async (action = '') => {
    handleClose();
    if (['flag', 'unflag'].includes(action)) {
      try {
        const result = await projectApi.applyFlag(tab, { listOfRecords: records, setFlag: action === 'flag' });
        handleToastOpen({
          status: true,
          message: result.message
        });
        reloadFunction();
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      }
    } else if (['exportAll', 'exportFlagged'].includes(action)) {
      try {
        const payload = {
          jobGuid,
          runId,
          projectName,
          flowType,
          reportType: reportType[tab],
          projectionFields: [],
          exportOption: action === 'exportFlagged' ? 'flag' : 'all'
        };
        const result = await projectApi.exportReport(payload);
        console.log('Result : ', result);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      }
    }
  };
  return (
    <div>
      <Button
        ref={anchorRef}
        variant="contained"
        sx={{
          width: '210px',
          height: '36px',
          ml: 1,
          backgroundColor: '#7B61FF',
          borderRadius: '6px',
          border: 'none',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          '&:hover': {
            backgroundColor: '#7B61FF',
            border: 'none',
          },
          padding: '0px 20px'
        }}
        endIcon={<ArrowDropDownIcon />}
        onClick={handleOpen}
      >
        Actions
      </Button>
      <Menu
        anchorEl={anchorRef.current}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        open={open}
        onClose={handleClose}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
      >
        <MenuItem sx={{ height: '36px', p: '0px 12px' }} onClick={() => handleFlagOptions('flag')}>
          Flag Selected
        </MenuItem>
        <MenuItem sx={{ height: '36px', p: '0px 12px' }} onClick={() => handleFlagOptions('unflag')}>
          Unflag Selected
        </MenuItem>
        <MenuItem sx={{ height: '36px', p: '0px 12px' }} onClick={() => handleFlagOptions('exportAll')}>
          Export All for Report
        </MenuItem>
        <MenuItem sx={{ height: '36px', p: '0px 12px' }} onClick={() => handleFlagOptions('exportFlagged')}>
          Export Flagged for Report
        </MenuItem>
      </Menu>
    </div>
  );
};

export default PathAction;
