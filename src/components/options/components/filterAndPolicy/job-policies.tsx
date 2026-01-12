/* eslint-disable @typescript-eslint/no-unused-vars */
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { Box, Typography, FormControl, MenuItem, Select, FormGroup, ListItemText, Button, ListItemButton, FormControlLabel, Radio, RadioGroup, IconButton, List, ListItem, styled, FormHelperText } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import React, { useEffect, useRef, useState, useContext } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { SdInput } from 'src/shared/components/sd-input';
import { ProjectContext } from 'src/contexts/project-context';

const SectionDiv = styled('div')(
  (() => ({
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
function yearToHour(year) {
  return 365 * 24 * year;
}

function monthToHour(number) {
  return 30 * 24 * number;
}

function dayToHour(number) {
  return 24 * number;
}
function mbToKb(number) {
  return number * 1024;
}
function gbToKb(number) {
  return number * 1024 * 1024;
}

const replaceDropdownName = [
  {
    apiName: 'starts',
    replaceText: 'starts with'
  },
  {
    apiName: 'ends',
    replaceText: 'ends with'
  },
  {
    apiName: 'contains',
    replaceText: 'contains'
  },
  {
    apiName: 'greater',
    replaceText: 'greater than'
  },
  {
    apiName: 'less',
    replaceText: 'less than'
  },
  {
    apiName: 'more',
    replaceText: 'more than'
  },
  {
    apiName: 'notmatches',
    replaceText: 'does not match'
  },
  {
    apiName: 'matches',
    replaceText: 'matches'
  },
  {
    apiName: 'matches',
    replaceText: 'matches'
  },
  {
    apiName: 'path',
    replaceText: 'Path'
  },
  {
    apiName: 'name',
    replaceText: 'File Name'
  },
  {
    apiName: 'size',
    replaceText: 'Size'
  },
  {
    apiName: 'mod',
    replaceText: 'Modified time'
  }
];

const fileNameDropDown = ['starts with', 'ends with', 'contains', 'matches', 'does not match'];
const sizeDropdown = ['more than', 'less than'];
const pathDropdown = ['contains', 'matches', 'does not match'];
const modifiedTimeDropdown = ['more than', 'less than'];

const sizeByteDropdown = ['KB', 'MB', 'GB'];
const ageDropdown = ['hour(s) old', 'day(s) old', 'month(s) old', 'year(s) old'];

const JobPolicies = ({ data, isNewChangesGet, policyInput, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [policiesInfoOpen, handleOpenPoliciesInfo, handleClosePoliciesInfo] = useDialog();
  const [selectRadio, setSelectRadio] = useState(policyInput[0]?.constraints || 'ALL');
  const [selectRule, setSelectRule] = useState('File Name');
  const [selectFileName, setSelectFileName] = useState<any>(0);
  const [fileNameInput, setFileNameInput] = useState('');
  const [isError, setIsError] = useState(false);
  const [isDuplicateRule, setIsDuplicateRule] = useState(false);

  const [selectTime, setSelectTime] = useState<any>(0);
  const [ruleDescription, setRuleDescription] = useState([]);
  const [selectRuleDescription, setSelectRuleDescription] = useState([]);
  const [initialRuleData, setInitialRuleData] = useState([]);
  const [policy, setPolicy] = useState({ file: true, path: false, modifiedTime: false, size: false });
  const { filterExists } = useContext(ProjectContext);

  const handlePolicyDetails = (policyType) => {
    setPolicy({ file: policyType === 'File Name', path: policyType === 'Path', modifiedTime: policyType === 'Modified time', size: policyType === 'Size' });
  };
  const dynamicPoliciesDropDown = () => {
    let displayDropdown;
    if (policy?.path) {
      displayDropdown = (
        <Select size="small" data-testid="path" defaultValue="contains" value={selectFileName} onChange={(e) => setSelectFileName(+e.target.value)}>
          <MenuItem disabled value="">Path that...</MenuItem>
          {
            pathDropdown.map((item, index) => (
              <MenuItem selected value={index} data-testid={`${item}-${index}`}>{item}</MenuItem>
            ))
          }
        </Select>
      );
    } else if (policy.modifiedTime) {
      displayDropdown = (
        <Select size="small" data-testid="path" defaultValue="moreThan" value={selectFileName} onChange={(e) => setSelectFileName(+e.target.value)}>
          <MenuItem disabled value="">Modified time that is...</MenuItem>
          {
            modifiedTimeDropdown.map((item, index) => (
              <MenuItem value={index} data-testid={`${item}-${index}`}>{item}</MenuItem>
            ))
          }
        </Select>
      );
    } else if (policy.size) {
      displayDropdown = (
        <Select size="small" data-testid="path" defaultValue="moreThan" value={selectFileName} onChange={(e) => setSelectFileName(+e.target.value)}>
          {
            sizeDropdown.map((item, index) => (
              <MenuItem selected value={index} data-testid={`${item}-${index}`}>{item}</MenuItem>
            ))
          }
        </Select>
      );
    } else {
      displayDropdown = (
        <Select size="small" data-testid="path" defaultValue="startsWith" value={selectFileName} onChange={(e) => setSelectFileName(+e.target.value)}>

          <MenuItem selected value="">File name that..</MenuItem>
          {
            fileNameDropDown.map((item, index) => (
              <MenuItem value={index} data-testid={`${item}-${index}`}>{item}</MenuItem>
            ))
          }
        </Select>
      );
    }
    return displayDropdown;
  };

  const dynamicPoliciesTextView = () => {
    let displayTextview;
    if (policy?.file || policy?.path) {
      displayTextview = (
        <SdInput
          error={isError}
          helperText=""
          data-testid="typeOfPath"
          sx={{ width: '100%', flexGrow: 1 }} value={fileNameInput}
          onChange={(e) => {
            // if (e.target.value) {
            //   setIsError(false);
            // } else {
            //   setIsError(true);
            // }
            setFileNameInput(e.target.value);
            setIsDuplicateRule(false);
          }}
          placeholder={`${policy.path ? 'Type in the Path here' : 'Type in the file name here'}`} id="file-name" inputProps={{ inputMode: 'text' }} variant="outlined"
          autoFocus={false}
          parentProps={{
            style: {
              flexGrow: 1
            }
          }}
        />
      );
    } else if (policy.modifiedTime) {
      displayTextview = (
        <>
          <SdInput
            error={isError}
            helperText=""
            data-testid="typeOfPath"
            sx={{ width: '272px' }} value={fileNameInput} onChange={(e) => {
              if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                setFileNameInput(e.target.value);
                // setIsError(false);
              } else if (!e.target.value) {
                setFileNameInput(e.target.value);
                // setIsError(true);
              }
              setIsDuplicateRule(false);
            }} inputProps={{ inputMode: 'text' }} id="file-name" variant="outlined"
          />
          <FormControl sx={{ width: '220px' }}>
            <Select size="small" value={selectTime} onChange={(e) => setSelectTime(+e.target.value)}>
              <MenuItem disabled value="">Select age</MenuItem>
              {ageDropdown.map((item, index) => (
                <MenuItem value={index}>{item}</MenuItem>

              ))}
            </Select>
          </FormControl>
        </>
      );
    } else if (policy.size) {
      displayTextview = (
        <>
          <FormControl sx={{ width: '272px' }} variant="outlined">
            <SdInput
              error={isError}
              helperText=""
              variant="outlined"
              data-testid="typeOfPath"
              value={fileNameInput} onChange={(e) => {
                if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                  setFileNameInput(e.target.value);
                  // setIsError(false);
                } else if (!e.target.value) {
                  setFileNameInput(e.target.value);
                  // setIsError(true);
                }
                setIsDuplicateRule(false);
              }} spellCheck={false} size="small" inputProps={{ inputMode: 'text' }} id="file-name"
            />
          </FormControl>
          <FormControl sx={{ width: '220px' }}>
            <Select size="small" value={selectTime} onChange={(e) => setSelectTime(+e.target.value)}>
              <MenuItem disabled value="" />
              {
                sizeByteDropdown.map((item, index) => (
                  <MenuItem value={index}>{item}</MenuItem>

                ))
              }
            </Select>
          </FormControl>
        </>
      );
    } else {
      displayTextview = (
        <FormControl sx={{ width: '400px', flexGrow: 1 }} variant="outlined">
          <SdInput
            error={isError}
            helperText=""
            variant="outlined"
            data-testid="typeOfPath"
            value={fileNameInput} onChange={(e) => {
              // if (e.target.value) {
              //   setIsError(false);
              // } else {
              //   setIsError(true);
              // }
              setFileNameInput(e.target.value);
              setIsDuplicateRule(false);
            }}
            spellCheck={false} size="small" inputProps={{ inputMode: 'text' }} placeholder="Type in the file name here" id="file-name"
          />
        </FormControl>
      );
    }
    return displayTextview;
  };

  const makApiPayload = (rules) => {
    const rule = rules.map((item) => {
      let text = item;
      replaceDropdownName.forEach((i) => {
        if (text.includes(i.replaceText)) {
          text = text.replace(i.replaceText, i.apiName);
        }
        if (text.includes(' should be')) {
          text = text.replace(' should be', '');
        }
        if (text.includes(' should')) {
          text = text.replace(' should', '');
        }
        if (text.includes(' old')) {
          text = text.replace(' old', '');
        }
      });
      const result = text.split(' ');
      const formattedString = result.slice(2).join('');
      if ((result[0] === 'mod') && (formattedString.includes('day'))) {
        const getNumber = +formattedString.match(/([\d]+)/g)[0];
        result[2] = dayToHour(getNumber);
      } else if ((result[0] === 'mod') && (formattedString.includes('month'))) {
        const getNumber = +formattedString.match(/([\d]+)/g)[0];
        result[2] = monthToHour(getNumber);
      } else if ((result[0] === 'mod') && (formattedString.includes('year'))) {
        const getNumber = +formattedString.match(/([\d]+)/g)[0];
        result[2] = yearToHour(getNumber);
      } else if ((result[0] === 'mod') && (formattedString.includes('hour'))) {
        result[2] = formattedString?.match(/([\d]+)/g)[0];
      } else if ((result[0] === 'size') && (formattedString.includes('MB'))) {
        const getNumber = +formattedString.match(/([\d]+)/g)[0];
        result[2] = mbToKb(getNumber);
      } else if ((result[0] === 'size') && (formattedString.includes('GB'))) {
        const getNumber = +formattedString.match(/([\d]+)/g)[0];
        result[2] = gbToKb(getNumber);
      } else if ((result[0] === 'size') && (formattedString.includes('KB'))) {
        result[2] = formattedString?.match(/([\d]+)/g)[0];
      } else if (['path', 'name'].includes(result[0])) {
        result[2] = text?.split(' ')?.slice(2)?.join(' ');
      } else {
        result[2] = result.slice(2).join('');
      }
      return {
        type: result[0],
        verb: result[1],
        value: `${result[2]}`
      };
    });
    return rule;
  };

  const handleAddClick = () => {
    let string = '';
    let dropdown;
    let lastDropDown;

    if (policy.file) {
      dropdown = fileNameDropDown;
    } else if (policy.path) {
      dropdown = pathDropdown;
    } else if (policy.modifiedTime) {
      dropdown = modifiedTimeDropdown;
      lastDropDown = ageDropdown;
    } else if (policy.size) {
      dropdown = sizeDropdown;
      lastDropDown = sizeByteDropdown;
    }

    if (fileNameInput) {
      if (policy.file || policy.path) {
        string = `${selectRule} ${dropdown?.[selectFileName || 0]} ${fileNameInput}`;
      } else {
        string = `${selectRule} should be ${dropdown?.[selectFileName || 0]} ${fileNameInput} ${lastDropDown?.[selectTime || 0]}`;
      }
      if (ruleDescription?.includes(string)) {
        setIsDuplicateRule(true);
      } else {
        const rules = [...ruleDescription, string];
        setRuleDescription(rules);
        setIsDuplicateRule(false);
        setFileNameInput('');
      }
    } else {
      setIsError(true);
    }
  };

  const handleSelect = (id) => {
    if (selectRuleDescription.includes(id)) {
      setSelectRuleDescription(selectRuleDescription.filter((i) => i !== id));
    } else {
      setSelectRuleDescription([...selectRuleDescription, id]);
    }
  };
  const handleRemove = () => {
    setRuleDescription(ruleDescription.filter((_, id) => !selectRuleDescription.includes(id)));
    setIsDuplicateRule(false);
    setSelectRuleDescription([]);
  };

  const handleClearAll = () => {
    setRuleDescription([]);
    setIsDuplicateRule(false);
    setSelectRuleDescription([]);
  };

  const handleChangeData = (value, display) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === display ? { name: display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: display, value }]);
    }
  };

  const isInitial = useRef(false);
  useEffect(() => {
    if ((policyInput[0]?.constraints || 'ALL') !== selectRadio) {
      handleChangeData(false, 'Policy');
    } else if (isInitial.current && (JSON.stringify(initialRuleData) !== JSON.stringify(ruleDescription))) {
      handleChangeData(false, 'Policy');
    } else {
      handleChangeData(true, 'Policy');
    }
  }, [selectRadio, ruleDescription]);

  useEffect(() => {
    if (data?.['job-policy']) {
      const rules = data?.['job-policy'].map((item) => {
        const findVerb = replaceDropdownName.find((i) => i.apiName === item.verb);
        const findType = replaceDropdownName.find((i) => i.apiName === item.type);
        return `${findType.replaceText}${'modsize'.includes(item.type) ? ' should be ' : ' '}${findVerb.replaceText} ${item.value}`;
      });
      setRuleDescription(rules);
      setInitialRuleData(rules);
    }
    isInitial.current = true;
  }, [data?.['job-policy']]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        jobPolicyMatchType: `${selectRadio}`,
        jobPolicies: makApiPayload(ruleDescription) ?? []
      };

      if (filterExists === false) {
        getData(optionData);
      }
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Policies

          <IconButton onClick={handleOpenPoliciesInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Applies the specified policies to each file scanned before processing</Typography>
      </Box>

      <Box sx={{ mt: '20px' }}>
        <Box sx={{ display: 'flex' }}>
          <Typography variant="subtitle2" fontWeight="light">Please specify how policies should be applied to files</Typography>
        </Box>
        <FormGroup sx={{ mt: '15px', ml: '5px' }}>
          <FormControl>
            <RadioGroup
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="row-radio-buttons-group"
              value={selectRadio}
              onChange={(e) => setSelectRadio(e.target.value)}
            >
              <FormControlLabel value="ALL" data-testid="allPolicies" control={<Radio />} label="Files will be selected if it matches ALL of the policies listed below" />
              <FormControlLabel value="ANY" data-testid="anyPolicies" control={<Radio />} label="Files will be selected if it matches ANY of the policies listed below" />
            </RadioGroup>
          </FormControl>
        </FormGroup>
      </Box>

      <Box sx={{ mt: '31px' }}>
        <Box sx={{ display: 'flex' }}>
          <Typography variant="subtitle2" fontWeight="light">To add a new policy, fill in the values below and click on the add button</Typography>
        </Box>
        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '4px' }}>
          <Box sx={{ display: 'flex', gap: '10px', flexWrap: 'wrap', width: '100%' }}>
            <FormControl sx={{ width: '220px' }}>
              <Select
                data-testid="fileName"
                size="small" value={selectRule} onChange={(e) => {
                  // setSelectRule('File Name');
                  setSelectFileName(0);
                  setFileNameInput('');
                  setSelectTime(0);
                  setIsError(false);
                  setIsDuplicateRule(false);
                  setSelectRule(e.target.value);
                  handlePolicyDetails(e.target.value);
                }}
              >
                <MenuItem disabled value="">Define a rule based on...</MenuItem>
                <MenuItem value="File Name" data-testid="item-filename" selected>File Name</MenuItem>
                <MenuItem value="Path" data-testid="item-path">Path</MenuItem>
                <MenuItem value="Modified time" data-testid="item-modifiedtime">Modified Time</MenuItem>
                <MenuItem value="Size" data-testid="item-size">Size</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ width: '220px' }}>
              {dynamicPoliciesDropDown()}
            </FormControl>
            {dynamicPoliciesTextView()}
            <Button
              variant="outlined"
              startIcon={<AddRoundedIcon />}
              onClick={handleAddClick}
              data-testid="pAdd"
            >
              Add
            </Button>
          </Box>
        </FormGroup>
      </Box>

      <Box>
        <Box sx={{ display: 'flex', mt: '31px' }}>
          <Typography variant="subtitle2" fontWeight="light">Rule Description</Typography>
        </Box>
        <FormControl fullWidth sx={{ mt: '4px' }} variant="outlined">
          <Box sx={{ borderRadius: '6px', border: '1px solid rgba(124, 133, 162, 0.5)' }}>
            <List style={{ backgroundColor: '#1E212A', height: '200px', padding: '10px', overflow: 'auto' }}>
              {
                ruleDescription?.map((folder, index) => (
                  <ListItem
                    disablePadding
                    key={folder + index.toString()}
                    onClick={() => handleSelect(index)}
                  >
                    <ListItemButton
                      style={{ padding: '0 5px', backgroundColor: selectRuleDescription.includes(index) ? '#27264e' : '' }}
                      selected={selectRuleDescription.includes(index)}
                      data-testid="ruleList"
                    >
                      <ListItemText
                        primary={folder}
                      />
                    </ListItemButton>
                  </ListItem>
                ))
              }
            </List>
          </Box>
          {isDuplicateRule && <FormHelperText error>This policy rule already exists</FormHelperText>}
        </FormControl>
      </Box>

      <Box sx={{ display: 'flex', gap: '16px', mt: '18px' }}>
        <Button
          variant="outlined"
          onClick={handleRemove}
          data-testid="pRemove"
        >
          Remove
        </Button>
        <Button
          variant="outlined"
          onClick={handleClearAll}
          data-testid="pClearAll"
        >
          Clear All
        </Button>
      </Box>

      <ConfirmationDialog
        message="This option allows files selected to be tested against one or more policies. Policies can be set across different attributes of a file, including size, age, name etc. Additionally, these policies can be evaluated as an AND of all the selected policies or as as OR of selected policies."
        open={policiesInfoOpen}
        onCancel={handleClosePoliciesInfo}
      />
    </SectionDiv>
  );
};

export default React.memo(JobPolicies);
