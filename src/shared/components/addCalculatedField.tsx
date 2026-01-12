/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  FormGroup,
  Zoom,
  Typography,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle
} from '@material-ui/core';
import { SdInput } from 'src/shared/components/sd-input';
import { IconButton } from '@mui/material';
import AvTimerIcon from '@mui/icons-material/AvTimer';
import { projectApi } from 'src/api/project';
import { CalculatedIcon } from 'src/icons/calculated-icon';
import useToast from 'src/hooks/use-toast';
import CloseIcon from '@mui/icons-material/Close';
import SdCalculatedFields from './sd-calculated-fields';

function TransitionZoom(props) {
  return <Zoom style={{ transformOrigin: 'bottom right' }} timeout="1" {...props} />;
}

const getUniqueId = () => Date.now().toString(36);
// const formulaTypes = ['Function', 'User Defined Metadata'];
const formulaTypes = [
  { name: 'Function', value: 'function' },
  { name: 'User Defined Metadata', value: 'metadata' }
];
const functionTypes = [
  { name: 'Folder Size (GB)', dataType: 'number' },
  { name: 'Folder Count', dataType: 'number' }
];

// const operatorsList = ['Sum (+)', 'Subtract (-)', 'Multiply (*)', 'Divide (/)'];
const operatorsList = [
  { label: 'Sum (+)', value: 'SUM' },
  { label: 'Subtract (-)', value: 'SUBTRACT' },
  { label: 'Multiply (*)', value: 'MULTIPLY' },
  { label: 'Divide (/)', value: 'DIVISION' }
];

const getFormatedText = (e) => e && `${e.trim().charAt(0).toUpperCase()}${e.trim().slice(1).toLowerCase()}`;
export const AddCalculatedField = ({ open = false, setAddFieldDialog, selectedFieldType = '', addNewField, editData, existNames = [] }) => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [projectList, setProjectList] = useState([]);
  const [name, setName] = useState(editData?.name || '');
  const [fieldCalculated, setFieldCalculated] = useState<any>(editData?.name ? editData?.allValues : [{
    formulaType: '',
  }]);
  const [metadataFields, setMetadataFields] = useState({});
  const [operators, setOperators] = useState(editData?.name ? editData?.operators : []);

  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getCollectionProject('false');
        const availableProjectName = res?.filter((e) => e?.projectName?.length);
        const noProjectName = res?.filter((e) => !e?.projectName);
        const totalProjects = [...availableProjectName, ...noProjectName];
        const sortedTotalProjects = totalProjects.sort((a, b) => a.projectName && a.projectName.localeCompare(b.projectName));
        setProjectList(sortedTotalProjects);
      } catch (err) {
        console.log('Error : ', err);
      }
    })();
  }, []);

  const getMetadataFields = async (repoGuid, projectName) => {
    try {
      const res = await projectApi.getMetadataFields(repoGuid, 1);
      // const selectedFuction = functionTypes.find((e) => e.name === fieldCalculated[0]?.functionType);
      const userType = res?.filter((e) => e?.templateType === 'user')?.map((e) => ({ ...e, fieldName: `${e?.name} - ${e?.templateName}` }));
      // const filterUserType = userType.filter((item) => functionTypes.find((e) => e.dataType === item.dataType));
      setMetadataFields({ ...metadataFields, [projectName]: userType });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    }
  };

  const handleChangeFormulaType = (name, value, index) => {
    const temp = [...fieldCalculated];
    temp[index] = {
      formulaType: value
    };
    setFieldCalculated(temp);
  };
  const handleChangeFunctionType = (name, value, index) => {
    const temp = [...fieldCalculated];
    if (index === 0) {
      fieldCalculated.forEach((e, i) => {
        if (e.formulaType === 'metadata') {
          e.metadataField = '';
          e.templateName = '';
        } else {
          e.functionType = '';
        }
      });
    }
    temp[index] = {
      ...temp[index],
      functionType: value
    };
    setFieldCalculated(temp);
  };
  const handleChangeProjectName = (name, value, index) => {
    const temp = [...fieldCalculated];
    temp[index] = {
      ...temp[index],
      projectName: value,
      templateName: '',
      metadataField: ''
    };
    setFieldCalculated(temp);
  };

  const handleChangeMetadataField = (templateName, metadataField, index) => {
    const temp = [...fieldCalculated];
    temp[index] = {
      ...temp[index],
      templateName,
      metadataField,
    };
    setFieldCalculated(temp);
  };

  const handleChangeOperator = (value, index) => {
    const temp = [...operators];
    temp[index] = value;
    setOperators(temp);
  };

  const addFields = () => {
    setFieldCalculated([...fieldCalculated, { formulaType: '' }]);
  };

  const handleSubmit = () => {
    const payload = {
      name,
      id: editData?.name ? editData.id : getUniqueId(),
      allValues: fieldCalculated,
      operators
    };
    addNewField(payload, editData?.name && true);
    setAddFieldDialog(false);
  };

  const handleRemoveField = (index) => {
    const tempField = [...fieldCalculated];
    const tempOperators = [...operators];
    tempOperators.splice(index - 1, 1);
    tempField.splice(index, 1);
    setFieldCalculated(tempField);
    setOperators(tempOperators);
  };

  const resetForm = () => {
    setOperators([]);
    setName('');

    setFieldCalculated([{ formulaType: '' }]);
  };

  useEffect(() => {
    try {
      (async () => {
        if (editData?.name?.length > 0) {
          const Project = editData.allValues.filter((item) => item.formulaType === 'metadata');
          const repoguids = projectList && projectList?.filter((elem) => {
            const projectOne = Project?.find((item) => item.projectName === elem.projectName);
            if (projectOne) {
              return elem;
            }

            return false;
          });
          const promiseArray = await Promise.all(repoguids.map(async (elem) => ({ projectName: elem.projectName, data: await projectApi.getMetadataFields(elem.repoGuid, 1) })));
          const newMetadataFields = {};
          if (promiseArray.length > 0) {
            promiseArray.forEach(({ data, projectName }) => {
              const userType = data?.filter((e) => e?.templateType === 'user')?.map((e) => ({ ...e, fieldName: `${e?.name} - ${e?.templateName}` }));
              newMetadataFields[projectName] = userType;
            });
          }
          setMetadataFields(newMetadataFields);
        }
      })();
    } catch (error) {
      console.log('Error :', error);
    }
  }, [editData, projectList]);

  const CheckFieldValidation = fieldCalculated.every((elem) => elem.formulaType?.length > 0 && (elem.formulaType === 'function' ? elem.functionType && elem.functionType.length : elem.metadataField && elem.metadataField.length));

  const test = useCallback(() => (
    fieldCalculated?.map((e, i) => (
      <SdCalculatedFields
        operatorsList={operatorsList} formulaTypes={formulaTypes} projectList={projectList}
        metadataFieldsList={metadataFields}
        currField={e} handleChangeFormulaType={handleChangeFormulaType}
        handleChangeFunctionType={handleChangeFunctionType}
        handleChangeProjectName={handleChangeProjectName}
        functionTypes={functionTypes}
        index={i}
        getMetadataFields={getMetadataFields}
        handleChangeOperator={handleChangeOperator}
        operators={operators}
        handleChangeMetadataField={handleChangeMetadataField}
        handleRemoveField={handleRemoveField}
        firstCalculatedField={fieldCalculated[0]}
      />
    ))
  ), [metadataFields, editData, projectList, fieldCalculated, operators]);

  return (
    <>
      <Toast />

      <Dialog
        PaperProps={{
          sx: {
            width: '100%',
            // height: '672px',
            '.css-x9r57h-MuiModal-root-MuiDialog-root': {
              paddingTop: '10px'
            }
          },
        }}
        maxWidth="lg"
        open={open}
        onClose={() => {
          setAddFieldDialog(false);
        }}
      >

        <DialogTitle sx={{ padding: '32px 32px 20px 32px !important' }}>
          <Box display="flex" alignContent="center" gap="15px">
            <CalculatedIcon />
            <Typography>
              {`${editData?.name ? 'Edit' : 'Add'} Calculated Field`}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: '20px', mt: '20px', alignItems: 'center', width: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                width: '50%',
              }}
            >
              <SdInput
                name="name"
                value={name}
                placeholder="Enter a Calculated Field Name"
                variant="outlined"
                onChange={(e) => setName(e.target.value)}
                width="100%"
              />
            </Box>
            =
          </Box>

        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={
            () => {
              setAddFieldDialog(false);
            }
          }
          sx={{
            position: 'absolute',
            right: 0,
            top: 0,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>

        <DialogContent>
          <Box sx={{ width: '100%' }}>

            <Box>
              <Box>
                <FormGroup
                  sx={{ display: 'flex', mt: '20px', gap: '20px', alignItems: 'center', flexDirection: 'column', justifyContent: 'center', }}
                >

                  {test()}
                </FormGroup>
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '20px' }}>
          <Box sx={{ display: 'flex', gap: '10px' }}>
            <Button
              data-testid="reset"
              color="primary"
              onClick={resetForm}
              variant="contained"
            >
              Reset
            </Button>
            <Button
              data-testid="cancelButton"
              color="primary"
              onClick={addFields}
              variant="outlined"
              disabled={!CheckFieldValidation}
            >
              Add Dimension
            </Button>

          </Box>
          <Box sx={{ display: 'flex', gap: '20px' }}>
            <Button
              data-testid="cancelButton"
              color="primary"
              onClick={() => {
                setAddFieldDialog(false);
              }}
              variant="text"
            >
              Cancel
            </Button>
            <Button
              data-testid="confirmButton"
              color="primary"
              onClick={handleSubmit}
              variant="contained"
              disabled={!CheckFieldValidation || !name?.length || operators.length !== fieldCalculated.length - 1}
            >
              {editData?.name?.length ? 'Update Field' : 'Add Field'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </>
  );
};
