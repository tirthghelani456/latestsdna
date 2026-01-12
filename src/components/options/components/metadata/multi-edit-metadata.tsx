/* eslint-disable react/jsx-indent */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  ListItemText,
  Menu,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tooltip,
  Typography,
} from '@material-ui/core';
import debounce from 'src/shared/utils/debounce';
import { useRef, FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { SdInput } from 'src/shared/components/sd-input';
import { darkDisabled, darkPrimary, darkSecondary, lightNeutral } from 'src/colors';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import Close from '@mui/icons-material/Close';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import ThumbDownAltOutlinedIcon from '@mui/icons-material/ThumbDownAltOutlined';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import AvTimerIcon from '@mui/icons-material/AvTimer';
import { TimecodeDialog } from 'src/shared/components/timecode-dialog';
import { DateField } from 'src/components/date-field';

import { ColorPicker } from 'src/shared/components/colorPicker';
import { projectApi } from 'src/api/project';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import { usePopover } from 'src/hooks/use-popover';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { CalenderIcon } from 'src/icons/CalenderIcon';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import DescriptionIcon from '@mui/icons-material/Description';
import { Currency } from 'src/icons/currency';
import { Dropdown } from 'src/icons/dropdown';
import { Keyword } from 'src/icons/keyword';
import { SdWidgetLabel } from 'src/shared/components/sd-widget-label';
import { Chip, DialogActions, DialogContent, Input, Link } from '@mui/material';
import { Edit } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { fieldIcons } from 'src/shared/utils/metadataFields';
import Popover from '@mui/material/Popover';
import moment from 'moment';
import { Search as SearchIcon } from 'src/icons/search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SaveIcon from '@mui/icons-material/Save';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { ColorLabel } from 'src/shared/components/colorLabel';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';

interface MetadataFieldPreviewProps {
  open: boolean,
  close: (e: any) => void
  metadatas: any[];
  isPreview?: boolean,
  templateName?: string,
  catalogId: string,
  setDisableEscapeKeyDown?: (e: any) => void,
  setAppliedMetadata?: (e: any) => void,
  handleToastOpen?: (e: any) => void,
  setReloadAfterUpdate?: (e: any) => void,
}
const getFormatedText = (e) => `${e.trim().charAt(0).toUpperCase()}${e.trim().slice(1).toLowerCase()}`;

export const MultiEditMetadata: FC<MetadataFieldPreviewProps> = (props) => {
  const { open: dialogOpen, setReloadAfterUpdate, handleToastOpen, close, catalogId = '', setDisableEscapeKeyDown = () => { }, metadatas = [], isPreview = false, templateName = '', setAppliedMetadata = () => { } } = props;
  let newArr = [];
  const searchBgColor = '#323669';
  const ref = useRef(null);
  const [allMetadata, setAllMetadata] = useState(metadatas || []);
  const [isAddTimecodeOpen, setIsAddTimeCodeOpen] = useState(false);
  const [previewData, setPreviewData] = useState(allMetadata[0]?.metadata || []);
  const [colorPicker, setColorPicker] = useState(false);
  const [newColorTags, setNewColorTags] = useState([]);
  const [colorIndex, setColorIndex] = useState(0);
  const [newCheckBoxes, setNewCheckBoxes] = useState([]);
  const [itemIndex, setItemIndex] = useState(0);
  const [currencyList, setCurrencyList] = useState([]);
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [urlDialog, setUrlDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [timeCode, setTimeCode] = useState({ value: '', required: false });
  const [editable, setEditable] = useState(false);
  const [newKeyword, setNewKeyword] = useState({
    index: 0,
    value: '',
  });
  const [selectedChip, setSelectedchip] = useState({
    itemIndex: 0,
    chipIndex: 0,
    oldValue: '',
    value: '',
  });
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchText, setSearchText] = useState(null);
  const [expanded, setExpanded] = useState<string | false>(metadatas[0]?.templateName || false);
  // const [likeVariant, setLikeVariant] = useState('');
  const [isInfo, setInfo] = useState(false);
  const [url, setUrl] = useState({ index: '', linkText: '', url: '', required: false });
  // const [templateWithSearchText, setTemplateWithSearchText] = useState([]);
  const [totalSearch, setTotalSearch] = useState([]);
  const [currentHighlighted, setCurrentHighlighted] = useState<any>({});
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  const handleChange = (panel: string, ind) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const disabled = {
    icon: '#5b5b5b',
    label: 'gray',
    text: 'gray'
  };

  useEffect(() => {
    if (expanded) {
      setPreviewData(allMetadata.find((e) => e?.templateName === expanded)?.metadata);
    }
  }, [expanded, allMetadata]);

  const handleClick = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose1 = () => {
    setAnchorEl(null);
  };

  const handleCurrencyData = async () => {
    try {
      const result = await projectApi.getCurrencyList();
      if (result?.length) {
        setCurrencyList(result);
      }
    } catch (err) {
      console.error(err.message);
      setCurrencyList([]);
    }
  };

  useEffect(() => {
    handleCurrencyData();
  }, []);

  const handleLabelChange = (ind, strValue, type = '') => {
    let newArr = [];
    if (type === 'like') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, value: strValue, dataType: type };
        }
        return tag;
      });
    } else if (type === 'colorLabel') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, colorLabels: strValue, dataType: type };
        }
        return tag;
      });
    } else if (['checkBox', 'keyword'].includes(type)) {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, value: strValue, dataType: type };
        }
        return tag;
      });
    } else if (type === 'switch') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, value: strValue, dataType: type };
        }
        return tag;
      });
    } else if (type === 'URL') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, linkText: url.linkText, value: url.url, dataType: type };
        }
        return tag;
      });
    } else if (type === 'date') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, value: moment(strValue).format('YYYY/MM/DD'), dataType: type };
        }
        return tag;
      });
    } else {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, value: strValue, dataType: type };
        }
        return tag;
      });
    }

    const updatedMetadatas = allMetadata.map((e) => {
      if (e.templateName === expanded) return { ...e, metadata: newArr };
      return e;
    });
    setAllMetadata(updatedMetadatas);
    // setAppliedMetadata(newArr);
    // setPreviewData(updatedMetadatas[]);
  };

  const handleColorSelect = (ind, selectedLabel) => {
    const newArr = previewData.map((tag, i) => {
      if (i === ind) {
        let newValues = [];
        if (tag.value === null) {
          newValues.push(selectedLabel);
        } else {
          const isExist = tag.value.find((item) => item.label === selectedLabel.label);
          if (isExist) {
            newValues = tag.value.filter((item) => item.label !== selectedLabel.label);
          } else {
            newValues = [...tag.value, selectedLabel];
          }
        }
        return { ...tag, value: newValues };
      }
      return tag;
    });

    const updatedMetadatas = allMetadata.map((e) => {
      if (e.templateName === expanded) return { ...e, metadata: newArr };
      return e;
    });
    setAllMetadata(updatedMetadatas);
  };

  const handleChipDelete = (keywords, itemIndex, index) => {
    const newKeywords = keywords.filter((item) => item !== keywords[itemIndex]);
    handleLabelChange(index, newKeywords, 'keyword');
  };

  const handleCreateChip = (ind, keywords, e) => {
    if (!keywords.includes(getFormatedText(e))) {
      handleLabelChange(ind, [...keywords, getFormatedText(e)], 'keyword');
    }
    setNewKeyword({ index: 0, value: '' });
  };

  useEffect(() => {
    if (newKeyword || isEditing) {
      setDisableEscapeKeyDown(true);
    } else {
      setDisableEscapeKeyDown(false);
    }
  }, [newKeyword, isEditing]);

  const handleEditChip = (keywords, itemIndex, replacedVal, previewIndex) => {
    if (!keywords.includes(getFormatedText(replacedVal))) {
      const newArray = keywords.map((item, ind) => (ind === itemIndex ? getFormatedText(replacedVal) : item));
      handleLabelChange(previewIndex, newArray, 'keyword');
    }
    setIsEditing(false);
    setNewKeyword({ index: 0, value: '' });
  };

  const renderField = (fields, index) => {
    const { dataType: fieldType, pickList, value: defaultValue, editable = false, colorLabels = [], currency, linkText, required } = fields;

    if (fieldType === 'date') {
      return (
        <>
          <Box width="inherit">
            {!editable
              ? (
                <SdInput
                  variant="outlined"
                  placeholder="Select date"
                  name="defaultValue"
                  fullWidth
                  value={moment(defaultValue).format('YYYY/MM/DD')}
                  sx={{
                    '& .MuiOutlinedInput-notchedOutline': {
                      border: 'none !important'
                    }
                  }}
                  InputProps={{
                    sx: { backgroundColor: '#000000' },
                    readOnly: !editable,
                    startAdornment: (
                      <InputAdornment position="end" sx={{ ml: '0px' }}>
                        <CalenderIcon sx={{ 'svg path': { fill: disabled.icon }, mr: '12px' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              )
              : (
                <DateField
                  mask="____/__/__"
                  placeholder="Select date"
                  name="defaultValue"
                  fullWidth
                  onChange={(e) => {
                    handleLabelChange(index, e, 'date');
                  }}
                  value={defaultValue}
                  isColorChange="#000000"
                  InputProps={{
                    sx: {
                      svg: {
                        color: darkPrimary.main
                      }
                    },
                    startAdornment: (
                      <InputAdornment position="end" sx={{ ml: '0px' }}>
                        <CalenderIcon sx={{
                          'svg path': {
                            fill: darkPrimary.main
                          },
                          mr: '12px'
                        }}
                        />
                      </InputAdornment>
                    ),
                  }}
                  error={required && !defaultValue?.length}
                  helperText={required && !defaultValue?.length && 'This field is required.'}
                />
              )}
          </Box>
        </>
      );
    }

    if (fieldType === 'string') {
      return (
        <>
          <Box width="inherit">
            <SdInput
              variant="outlined"
              placeholder="Enter a text"
              size="small"
              value={defaultValue}
              onChange={(e) => {
                if (editable) {
                  handleLabelChange(index, e.target.value, 'string');
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: !editable && 'none !important'
                }
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: !editable && disabled.text },
                readOnly: !editable,
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <DescriptionIcon sx={{ color: !editable ? disabled.icon : darkPrimary.main, mr: '12px' }} />
                  </InputAdornment>
                ),
              }}
              error={required && !defaultValue?.length}
              helperText={required && !defaultValue?.length && 'This field is required.'}
            />
          </Box>
        </>
      );
    }

    if (fieldType === 'number') {
      return (
        <>
          <Box width="inherit">
            <SdInput
              variant="outlined"
              placeholder="Enter a number"
              type="number"
              size="small"
              value={defaultValue}
              onChange={(e) => {
                if (editable) {
                  handleLabelChange(index, e.target.value, 'number');
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: !editable && 'none !important'
                },
                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                '& input[type=number]': { MozAppearance: 'textfield' },
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: !editable && disabled.text },
                readOnly: !editable,
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <FormatListNumberedIcon sx={{ color: !editable ? disabled.icon : darkPrimary.main, mr: '12px' }} />
                  </InputAdornment>
                ),
              }}
              error={required && !defaultValue?.toString()?.length}
              helperText={required && !defaultValue?.toString()?.length && 'This field is required.'}
            />
          </Box>
        </>
      );
    }

    if (fieldType === 'timeCode') {
      return (
        <>
          <Box width="inherit">
            <SdInput
              variant="outlined"
              data-testid="keepLogs"
              size="small"
              value={!defaultValue?.length ? '' : defaultValue}
              onKeyDown={(e) => e.preventDefault()}
              placeholder="hh:mm:ss:ff"
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: !editable && 'none !important'
                }
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: !editable && disabled.text },
                readOnly: !editable,
                endAdornment: editable && (
                  <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                    <IconButton
                      sx={{ cursor: 'pointer', p: 0 }}
                      onClick={() => { setTimeCode({ value: !defaultValue?.length ? '' : defaultValue, required }); setItemIndex(index); setIsAddTimeCodeOpen(true); }}
                    >
                      <AvTimerIcon sx={{ color: darkPrimary.main }} />
                    </IconButton>
                  </InputAdornment>
                ),
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <AccessAlarmIcon sx={{ color: !editable ? disabled.icon : darkPrimary.main, mr: '12px' }} />
                  </InputAdornment>
                ),
              }}
              error={required && !defaultValue?.length}
              helperText={required && !defaultValue?.length && 'This field is required.'}
            />
          </Box>
        </>
      );
    }

    if (fieldType === 'currency') {
      return (
        <>
          <Box width="inherit">
            <SdInput
              variant="outlined"
              value={defaultValue}
              type="number"
              onChange={(e) => {
                if (editable) {
                  handleLabelChange(index, e.target.value, 'currency');
                }
              }}
              data-testid="keepLogs"
              size="small"
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: !editable && 'none !important'
                },
                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                '& input[type=number]': { MozAppearance: 'textfield' },
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: !editable && disabled.text },
                readOnly: !editable,
                endAdornment: (
                  <InputAdornment position="end" sx={{ '& p': { fontSize: '14px', } }}>
                    {
                      currencyList?.map((e) => {
                        if (currency?.length) {
                          const test = currency?.split('-');
                          if (e?.currency.trim() === test[0].trim()) {
                            return <Typography variant="h6" sx={{ color: darkDisabled.contrast }}>{e?.symbol}</Typography>;
                          }
                        }
                      })
                    }
                  </InputAdornment>),
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <Currency
                      sx={{
                        'svg path': {
                          fill: !editable ? disabled.icon : darkPrimary.main
                        },
                        mr: '12px'
                      }}
                    />
                  </InputAdornment>
                ),
              }}
              error={required && !defaultValue?.toString()?.length}
              helperText={required && !defaultValue?.toString()?.length && 'This field is required.'}
            />
          </Box>
        </>
      );
    }

    if (fieldType === 'keyword') {
      const keywords = defaultValue || pickList || [];
      return (
        <Box sx={{ position: 'relative' }}>
          <Box width="inherit" display="flex" border={(required && keywords?.length === 0) ? '1px solid #F44336' : '1px solid rgba(124,133,162,0.5)'} bgcolor="#000000" borderRadius="6px">
            <IconButton disabled sx={{ marginLeft: '5px' }}>
              <Keyword
                sx={{
                  'svg path': {
                    fill: !editable ? disabled.icon : darkPrimary.main
                  },
                }}
              />
            </IconButton>
            {editable && (
              <Box minWidth="180px">
                <SdInput
                  fullWidth
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      border: 'none !important',
                      backgroundColor: 'transparent !important'
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      border: 'none !important'
                    }
                  }}
                  variant="outlined"
                  placeholder="Add keyword"
                  size="small"
                  value={index === newKeyword.index ? newKeyword.value : ''}
                  onChange={(e) => {
                    setNewKeyword({ index, value: e.target.value });
                  }}
                  onKeyDown={(e: any) => {
                    if (e.key === 'Enter') handleCreateChip(index, keywords, e.target.value);
                    if (e.key === 'Escape') setIsEditing(false);
                  }}
                  InputProps={{
                    readOnly: !editable,
                  }}
                />
              </Box>
            )}
            <Box
              display="flex" alignItems="center" flexWrap="wrap" gap="5px" padding="5px" marginRight={keywords?.length > 0 ? '5px' : '0px'}
            >
              {
                keywords && keywords?.length > 0 && keywords.map((word, ind) => (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {
                      isEditing && selectedChip.chipIndex === ind && selectedChip.itemIndex === index
                        ? (
                          <Box width="150px">
                            <SdInput
                              fullWidth
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  border: 'none !important',
                                  backgroundColor: 'transparent !important'
                                },
                              }}
                              variant="outlined"
                              size="small"
                              value={selectedChip.value}
                              onBlur={() => setIsEditing(false)}
                              onChange={(e) => setSelectedchip({ ...selectedChip, value: e.target.value })}
                              onKeyDown={(e: any) => {
                                if (e.key === 'Enter') handleEditChip(keywords, ind, e.target.value, index);
                                if (e.key === 'Escape') setIsEditing(false);
                              }}
                            />
                          </Box>
                        )
                        : (
                          <Chip
                            onClick={() => {
                              if (editable) {
                                setIsEditing(true); setSelectedchip({ itemIndex: index, chipIndex: ind, oldValue: word, value: word });
                              }
                            }}
                            sx={{ marginLeft: '5px', p: 0, backgroundColor: lightNeutral[700], height: '22px', borderRadius: '6px' }}
                            size="small" style={{ cursor: 'pointer', fontSize: '12px' }} label={word}
                            onDelete={() => {
                              if (editable) { handleChipDelete(keywords, ind, index); }
                            }}
                          />
                        )
                    }
                  </div>
                ))
              }
            </Box>

          </Box>
          {
            required && keywords?.length === 0 && (
              <p style={{ position: 'absolute', color: '#F44336', margin: '0px 8px', right: 0, fontSize: '0.75rem' }}>
                This field is required.
              </p>
            )
          }
        </Box>
      );
    }

    if (fieldType === 'dropdown') {
      const dropdown = pickList;
      return (
        <Box sx={{ position: 'relative' }}>
          <Box width="inherit">
            <Select
              size="small"
              autoFocus={false}
              displayEmpty
              MenuProps={{
                sx: {
                  '.MuiPaper-root.MuiPaper-elevation.MuiPaper-rounded.MuiPaper-elevation1.MuiMenu-paper.MuiPaper-root.MuiPaper-elevation.MuiPaper-rounded.MuiPaper-elevation8.MuiPopover-paper.css-f4h5vq-MuiPaper-root-MuiMenu-paper-MuiPaper-root-MuiPopover-paper': {
                    minWidth: '1015px !important',
                    // maxWidth: '1000px !important',
                    marginLeft: '-25px',
                    // width: '100px !important',
                  }
                }
              }}
              // inputProps={{
              //   readOnly: !editable,
              // }}
              style={{ backgroundColor: '#000000', color: !editable && disabled.text }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: !editable && 'none !important'
                },
                width: '100%'
              }}
              value={defaultValue}
              onChange={(e) => {
                if (editable) {
                  handleLabelChange(index, e.target.value, 'dropdown');
                }
              }}
              startAdornment={(
                <InputAdornment position="end" sx={{ ml: '0px' }}>
                  <Dropdown
                    sx={{
                      'svg path': {
                        fill: !editable ? disabled.icon : darkPrimary.main
                      },
                      mr: '12px'
                    }}
                  />
                </InputAdornment>
              )}
              error={required && !defaultValue?.length}
              // helperText={required && !defaultValue?.length && 'This field is required.'}
            >
              {
                dropdown?.map((e) => (
                  <MenuItem sx={{ paddingLeft: '50px' }} key={e} value={e.trim()}>{e}</MenuItem>
                ))
              }
              {/* Dropdown */}
            </Select>
          </Box>
          {
            required && !defaultValue?.length && (
              <p style={{ position: 'absolute', color: '#F44336', margin: '0px 8px', right: 0, fontSize: '0.75rem' }}>
                This field is required.
              </p>
            )
          }
        </Box>
      );
    }

    if (fieldType === 'checkBox') {
      return (
        <>
          <Box width="inherit">
            <Box ref={ref} sx={{ cursor: 'pointer' }} onClick={(e) => { handleClick(e); setColorIndex(index); newArr = []; if (defaultValue) { setNewCheckBoxes(defaultValue?.map((e) => e?.trim())); } }}>
              <SdInput
                variant="outlined"
                size="small"
                value={defaultValue?.join(', ')}
                onKeyDown={(e) => e.preventDefault()}
                onClick={() => { handleOpen(); setEditable(editable); }}
                autoFocus={false}
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: !editable && 'none !important'
                  },
                  cursor: 'pointer',
                }}
                InputProps={{
                  sx: { backgroundColor: '#000000', cursor: 'pointer', color: !editable && disabled.text },
                  readOnly: !editable,
                  endAdornment: (<InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                    <ArrowDropDownIcon
                      sx={{ color: !editable ? disabled.icon : darkSecondary.main }}
                      onClick={(e) => { setColorIndex(index); newArr = []; if (defaultValue) { setNewCheckBoxes(defaultValue?.map((e) => e?.trim())); } setEditable(editable); }}
                    />
                                 </InputAdornment>),
                  startAdornment: (
                    <InputAdornment position="end" sx={{ ml: '0px', cursor: 'pointer' }}>
                      <LibraryAddCheckIcon sx={{ color: !editable ? disabled.icon : darkPrimary.main, mr: '12px' }} />
                    </InputAdornment>
                  ),
                }}
                error={required && !defaultValue?.length}
                helperText={required && !defaultValue?.length && 'This field is required.'}
              />
            </Box>
          </Box>
        </>
      );
    }

    if (fieldType === 'radioButton') {
      const radio = pickList;
      return (
        <Box sx={{ position: 'relative' }}>
          <Box width="inherit">
            <RadioGroup defaultValue={defaultValue} onChange={(e) => handleLabelChange(index, e.target.value, 'radioButton')} row>
              {
                radio?.map((e) => (
                  <FormControlLabel
                    value={e}
                    label={e}
                    labelPlacement="end"
                    style={{ pointerEvents: !editable ? 'none' : 'auto' }}
                    control={(
                      <FormControl>
                        <Radio value={e} sx={{ pr: 1 }} />
                      </FormControl>
                    )}
                  />
                ))
              }
            </RadioGroup>
          </Box>
          {
            required && !defaultValue?.length && (
              <p style={{ position: 'absolute', color: '#F44336', margin: '0px 8px', right: 0, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                This field is required.
              </p>
            )
          }
        </Box>
      );
    }

    if (fieldType === 'URL') {
      return (
        <Box width={required && !defaultValue?.length && '130px'} sx={{ position: 'relative' }}>
        <Box width="inherit" display="flex" gap="10px" alignItems="center" justifyContent={required && !defaultValue?.length && 'end'}>
          <Tooltip title={defaultValue?.length ? defaultValue : ''}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Link href={defaultValue} underline="none" sx={{ color: '#1B90FF' }} target="_blank" rel="noreferrer">{linkText?.length ? linkText : defaultValue}</Link>
              {editable && (
                <IconButton onClick={() => { setUrlDialog(true); setUrl({ index, linkText, url: defaultValue, required }); }} size="small" color="secondary">
                  <Edit fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Tooltip>
        </Box>
        {
          required && !defaultValue?.length && (
            <p style={{ position: 'absolute', color: '#F44336', margin: '0px', right: 0, fontSize: '0.75rem', minWidth: '120px' }}>
              This field is required.
            </p>
          )
        }
        </Box>
      );
    }

    if (fieldType === 'like') {
      return (
        <>
          <Box width="inherit">
            <Box style={{ pointerEvents: !editable ? 'none' : 'auto' }}>
              {
                defaultValue.toLowerCase() === 'like' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'None', 'like')}>
                      <ThumbUpIcon sx={{ fill: !editable ? disabled.icon : '#D9822B', color: 'yellow' }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Dislike', 'like')}>
                      <ThumbDownAltOutlinedIcon sx={{ color: !editable && disabled.icon }} />
                    </IconButton>
                  </Box>
                )
              }
              {
                defaultValue.toLowerCase() === 'dislike' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Like', 'like')}>
                      <ThumbUpAltOutlinedIcon sx={{ color: !editable && disabled.icon }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'None', 'like')}>
                      <ThumbDownIcon sx={{ fill: !editable ? disabled.icon : '#D9822B', color: 'yellow' }} />
                    </IconButton>
                  </Box>
                )
              }
              {
                defaultValue.toLowerCase() === 'none' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Like', 'like')}>
                      <ThumbUpAltOutlinedIcon sx={{ color: !editable && disabled.icon }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Dislike', 'like')}>
                      <ThumbDownAltOutlinedIcon sx={{ color: !editable && disabled.icon }} />
                    </IconButton>
                  </Box>
                )
              }
            </Box>
          </Box>
        </>
      );
    }

    if (fieldType === 'switch') {
      const { enabledValue, disabledValue } = fields;
      return (
        <Box width="inherit" display="flex" gap="7px" alignItems="center">
          <Switch
            checked={defaultValue === 'Enabled'}
            color="success"
            size="small"
            onChange={(event, value) => {
              if (editable) {
                handleLabelChange(index, event.target.checked ? 'Enabled' : 'Disabled', 'switch');
              }
            }}
          />
          <Typography sx={{ fontSize: '14px' }}>
            {defaultValue === 'Enabled' ? (enabledValue?.length && enabledValue) : (disabledValue?.length && disabledValue)}
          </Typography>
        </Box>
      );
    }

    if (fieldType === 'colorLabel') {
      return (
        colorLabels?.length > 0 ? (
          <Box width="inherit" marginTop="5px" display="flex" alignItems="center" gap="10px">
            {
              previewData[index].colorLabels.map(({ label, colorCode }, ind) => (
                <Tooltip title={label}>
                  <Box
                    border={defaultValue !== null && defaultValue.some((item) => item.label === label) && '2px solid white'}
                    bgcolor={colorCode} height="20px" minWidth="20px" borderRadius="50%"
                    sx={{
                      cursor: 'pointer',
                      transform: defaultValue !== null && defaultValue.some((item) => item.label === label) ? 'scale(1.3)' : 'scale(1)',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        transform: 'scale(1.3)',
                      }
                    }}
                    onClick={() => { if (editable) { handleColorSelect(index, { label, colorCode }); } }}
                  />
                </Tooltip>
              ))
            }
            {(!isPreview && editable) && (
              <IconButton onClick={() => { setItemIndex(index); setNewColorTags(colorLabels); setColorPicker(true); }} size="small" color="secondary">
                <Edit fontSize="small" />
              </IconButton>
            )}

          </Box>
        ) : (
          pickList
        )
      );
    }

    return <></>;
  };

  const checkValueIsNotEmpty = (value) => {
    if (Array.isArray(value)) {
      return !!value?.length;
    }
    return !!value?.toString()?.length;
  };

  // Search Match And HighLight
  const isMatched = (type, name, value, disabledValue, enabledValue, colorLabels = []) => {
    if (name.toLowerCase().includes(searchText)) return true;
    if (['date', 'string', 'URL', 'timeCode', 'radioButton', 'like', 'dropdown'].includes(type) && checkValueIsNotEmpty(value) && value?.toLowerCase()?.includes(searchText)) return true;
    if (['currency', 'number'].includes(type) && checkValueIsNotEmpty(value) && value?.toString()?.includes(searchText)) return true;
    if (['switch'].includes(type) && value === 'Enabled' && enabledValue?.toLowerCase()?.includes(searchText)) return true;
    if (['switch'].includes(type) && value === 'Disabled' && disabledValue?.toLowerCase()?.includes(searchText)) return true;
    if (['checkBox', 'keyword'].includes(type) && checkValueIsNotEmpty(value)) {
      return value?.some((e) => e?.toLowerCase()?.includes(searchText));
    }
    if (['colorLabel'].includes(type)) {
      return colorLabels.some(({ label }) => label?.toLowerCase()?.includes(searchText));
    }
    return false;
  };

  useEffect(() => {
    if (expanded && !searchText?.length) {
      setTimeout(() => {
        const element = document.getElementById('container');
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    }
  }, [expanded, searchText]);

  // Scroll functionality
  useEffect(() => {
    const temp = [];
    if (searchText?.length > 0) {
      allMetadata?.map((e) => temp?.push(...e?.metadata?.map((f) => isMatched(f?.dataType, f?.name, f?.value, f?.disabledValue, f?.enabledValue, f?.colorLabels)
        && ({ templateName: e?.templateName, id: `${e?.templateName}-${f?.name}`, name: f?.name, value: f?.value }))));
      setTotalSearch(temp?.filter((e) => e));
      setCurrentHighlighted(temp?.filter((e) => e)[0]);
    } else {
      setTotalSearch([]);
    }
  }, [searchText]);

  useEffect(() => {
    if (searchText?.length) {
      const currExpanded = currentHighlighted?.id?.substring(0, currentHighlighted?.id?.lastIndexOf('-'));
      currExpanded && setExpanded(currentHighlighted?.templateName);
      const element = document.getElementById(currentHighlighted?.id);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentHighlighted]);

  const updateAppliedMetadata = async (templateName = '') => {
    // templateName
    //   ? !(allMetadata.filter((e) => e.templateName === templateName)[0]?.metadata?.some((f) => (!['colorLabel']?.includes(f?.dataType) && f?.required && !checkValueIsNotEmpty(f?.value))))
    //   : !(allMetadata?.some((e) => e?.metadata?.some((f) => (!['colorLabel']?.includes(f?.dataType) && f?.required && !checkValueIsNotEmpty(f?.value)))))
    const UpdatedPayload = allMetadata?.map((template) => ({
      ...template,
      metadata: template?.metadata?.map((item) => ({
        ...item,
        value: ['number', 'currency'].includes(item?.dataType) ? Number(item?.value) || 0 : item?.value
      }))
    }));
    try {
      const payload = templateName ? allMetadata.filter((e) => e.templateName === templateName) : UpdatedPayload;
      const result = await projectApi.updateMetadata(catalogId, payload);
      handleToastOpen({
        status: true,
        message: result.message
      });
      setReloadAfterUpdate(true);
      !templateName && close(false);
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    }
  };

  const goPrevSearchedRecord = () => {
    const currIndex = totalSearch?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === 0) {
      setCurrentHighlighted(totalSearch[totalSearch?.length - 1]);
    } else {
      setCurrentHighlighted(totalSearch[currIndex - 1]);
    }
  };

  const goNextSearchedRecord = () => {
    const currIndex = totalSearch?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === (totalSearch?.length - 1)) {
      setCurrentHighlighted(totalSearch[0]);
    } else {
      setCurrentHighlighted(totalSearch[currIndex + 1]);
    }
  };

  return (
    <Dialog
      // disableEscapeKeyDown={disableEscapeKeyDown}
      open={dialogOpen}
      onClose={close}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle sx={{ padding: '16px 32px' }}>
        {/* Header */}
        <Box display="flex" sx={{ height: '56px', backgroundColor: '#363089', borderRadius: '6px', alignItems: 'center', px: 2 }} justifyContent="space-between">
          <Box display="flex" gap="5px" alignItems="center">
            <AccountCircleIcon sx={{ margin: '0px 0px 0px 0px' }} />
            <Typography variant="h5" sx={{ my: '10px' }}>User Defined Metadata</Typography>
          </Box>
          <Box display="flex" alignItems="center">
            {/* Search bar */}
            <Box sx={{ display: 'flex', gap: '4px' }}>
            <SdInput
              autoFocus
              variant="outlined"
              placeholder="Search for a metadata field applied here"
              size="small"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value.toLowerCase())}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: isPreview && 'none !important'
                },
                // marginRight: '100px',
                width: '450px'
              }}
              InputProps={{
                sx: { backgroundColor: isPreview ? '#1E212A' : '#000000' },
                startAdornment: (
                  <SearchIcon
                    sx={{
                      color: 'gray',
                      mr: 1,
                      mt: '7px'
                    }}
                  />
                ),
                endAdornment: searchText && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Typography sx={{ fontSize: '12px', padding: '4px 6px 0px 0px', letterSpacing: '1px' }}>
                    {totalSearch?.findIndex((d) => d?.id === currentHighlighted?.id) + 1}
                    /
                    {totalSearch?.length}
                  </Typography>
                  <hr style={{ height: '18px', width: '0px', border: '0.01px solid rgba(126, 127, 134, 0.85)', margin: '0px 2px' }} />
                  <IconButton sx={{ p: 0 }} onClick={() => goPrevSearchedRecord()}>
                    <KeyboardArrowUpRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton sx={{ p: 0 }} onClick={() => goNextSearchedRecord()}>
                    <KeyboardArrowDownRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton sx={{ p: 0 }} onClick={() => setSearchText('')}>
                    <Close sx={{ fontSize: '1.1rem' }} />
                  </IconButton>
                  </Box>
                )
              }}
            />
            </Box>
            <IconButton sx={{ p: '0px', marginLeft: '15px', cursor: 'pointer' }} onClick={close}>
              <Close />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ borderRadius: '6px' }}>
          <Box sx={{ pb: 3 }} id="container">
            {allMetadata?.map((e, index) => (
              <Accordion
                expanded={expanded === e?.templateName}
                onChange={handleChange(e?.templateName, index)}
                style={{ margin: '3px 0px', borderRadius: '6px', border: '2px solid #7030A0', marginBottom: '10px', backgroundColor: 'black' }}
              >
                <AccordionSummary
                  expandIcon={<IconButton onClick={() => handleChange(e?.templateName, index)}><ExpandMoreIcon /></IconButton>}
                  style={{
                    backgroundColor: '#7030A0',
                    height: '50px',
                    minHeight: '36px',
                  }}
                >
                  <Box
                    sx={{ alignItems: 'center', pl: 3, pr: 1, width: '100%' }}
                    display="flex"
                    // alignContent="center"
                    justifyContent="space-between"
                  >
                    <Typography variant="h5">{e?.templateName}</Typography>
                    {/* <IconButton onClick={(event) => { event.stopPropagation(); updateAppliedMetadata(e?.templateName); }} size="small">
                      <SaveIcon />
                    </IconButton> */}
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ backgroundColor: '#1e213480' }}>
                  <Box sx={{ px: 7 }}>
                    {
                      previewData?.map((field: any, index) => (
                        <Box
                          id={`${e?.templateName}-${field?.name}`}
                          bgcolor={searchText && isMatched(field?.dataType, field?.name, field?.value, field?.disabledValue, field?.enabledValue, field?.colorLabels) && searchBgColor}
                          display={['URL', 'url', 'Switch', 'switch', 'Color Label', 'colorLabel', 'Like', 'like', 'Radio Button', 'radioButton'].includes(field.dataType) && 'flex'}
                          alignItems={['URL', 'Switch', 'Color Label', 'Like', 'Radio Button'].includes(field.dataType) ? 'center' : 'start'}
                          // Scroll functionality according to particular item
                          border={searchText && currentHighlighted?.id === `${e?.templateName}-${field?.name}` && '2px solid orange'}
                          sx={{ mt: '25px', padding: '5px' }} gap="8px"
                        >
                          <Typography
                            borderRadius="4px"
                            variant="body2" width="30%" marginBottom="2px"
                            color={(!field?.editable || isPreview) && disabled.label}
                          >
                            {`${field?.name}`}
                          </Typography>
                          {renderField(field, index)}
                        </Box>
                      ))
                    }
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))}

          </Box>

          {
            isAddTimecodeOpen
            && (
              <TimecodeDialog
                editData={timeCode?.value}
                open={isAddTimecodeOpen}
                onCancel={() => {
                  setIsAddTimeCodeOpen(false);
                }}
                onConfirm={(e) => { handleLabelChange(itemIndex, e, 'timeCode'); setIsAddTimeCodeOpen(false); }}
                isRequired={timeCode?.required}
              />
            )
          }
          {/* <ColorPicker
            setColorTags={setNewColorTags}
            colorTags={newColorTags}
            open={colorPicker}
            setColorPicker={setColorPicker}
            colorIndex={colorIndex}
            handleUpdateMetadata={() => handleLabelChange(itemIndex, newColorTags, 'colorLabel')}
          /> */}
          <ConfirmationDialog
            // maxWidth="sm"
            size="450px"
            message=""
            title="Edit Color Label(s)"
            onCancel={() => setColorPicker(false)}
            onConfirm={() => {
              handleLabelChange(itemIndex, newColorTags, 'colorLabel');
              setColorPicker(false);
            }}
            open={colorPicker}
            cancelText="Cancel"
            confirmText="Update"
            cancelBtnColor="primary"
            cancelVariant="text"
            confirmBtncolor="primary"
            confirmVariant="contained"
            extensionField={(
              <ColorLabel
                colorTags={newColorTags}
                setColorTags={setNewColorTags}
              />
            )}
          />

          <ConfirmationDialog
            open={isInfo}
            title="Info"
            message="This is just a preview of the metadata field added to this template. If you need to apply changes to the field, click on the Edit button on the metadata field table."
            confirmText="Ok"
            variant="info"
            onConfirm={() => {
              setInfo(false);
            }}
            onCancel={() => {
              setInfo(false);
            }}
          />
          {/* Update Url Dialog */}
          <ConfirmationDialog
            aria-labelledby="alert-dialog-slide-title"
            aria-describedby="alert-dialog-slide-description"
            message=""
            onCancel={() => {
              setUrlDialog(false);
            }}
            onConfirm={() => { handleLabelChange(url.index, url, 'URL'); setUrlDialog(false); }}
            open={urlDialog}
            cancelText="Cancel"
            confirmText="Update"
            cancelBtnColor="primary"
            cancelVariant="text"
            confirmBtncolor="primary"
            confirmVariant="contained"
            extensionField={(
              <Box display="flex" flexDirection="column" gap="20px">
                <Box display="flex" alignContent="center" gap="15px">
                  {fieldIcons('URL')}
                  <Typography sx={{ fontSize: '16px' }} fontSize="16px">
                    Update URL
                  </Typography>
                </Box>
                <Box
                  id="alert-dialog-slide-title"
                  sx={{
                    display: 'flex',
                    gap: '20px',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                  }}
                >
                  <FormControlLabel
                    label="Link Text: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse',
                    }}
                    control={(
                      <FormControl sx={{ flexGrow: 1, ml: '32px' }} variant="outlined">
                        <SdInput
                          variant="outlined"
                          value={url.linkText}
                          onChange={(event) => setUrl({ ...url, linkText: event?.target?.value })}
                          size="small"
                        />
                      </FormControl>
                    )}
                  />
                  <FormControlLabel
                    label="URL: "
                    labelPlacement="start"
                    sx={{
                      ml: 0,
                      whiteSpace: 'nowrap',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexDirection: 'row-reverse',
                    }}
                    control={(
                      <FormControl sx={{ flexGrow: 1, ml: '66px' }} variant="outlined">
                        <SdInput
                          variant="outlined"
                          value={url.url}
                          onChange={(event) => setUrl({ ...url, url: event?.target?.value })}
                          size="small"
                          autoFocus={false}
                          // error={!url?.url?.length}
                          // helperText={!url?.url?.length && 'This field is required.'}
                        />
                      </FormControl>
                    )}
                  />
                </Box>
              </Box>
            )}
          />
          {showJsonPyload && (
            <SdShowJsonDialog
              open={showJsonPyload}
              handleClose={() => { setShowJsonPayload(false); }}
              data={[{
                jsonData: allMetadata?.map((template) => ({
                  ...template,
                  metadata: template?.metadata?.map((item) => ({
                    ...item,
                    value: ['number', 'currency'].includes(item?.dataType) ? Number(item?.value) || 0 : item?.value
                  }))
                })),
                url: `/catalogs/metadata/${catalogId}`
              }
              ]}
              handleToastOpen={handleToastOpen}
            />
          )}
          {/* CheckBox Menu */}
          <Menu
            open={anchorEl}
            anchorEl={anchorEl}
            onClose={handleClose1}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'left',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
            sx={{ '& .MuiPaper-root': { width: ref?.current?.clientWidth } }}
          >
            {
              previewData[colorIndex]?.pickList?.map((label) => (
                <MenuItem
                  key={label}
                  value={label}
                  onClick={(e) => {
                    if (editable) {
                      newArr = [...newCheckBoxes];
                      if (!newArr.includes(label.trim())) {
                        newArr.push(label.trim());
                      } else {
                        const temp = newArr.filter((e) => e.trim() !== label.trim());
                        newArr = temp;
                      }
                      setNewCheckBoxes(newArr);
                      handleLabelChange(colorIndex, newArr, 'checkBox');
                    }
                  }}
                >
                  <Checkbox
                    sx={{ paddingLeft: '0px', paddingRight: '16px' }}
                    readOnly={!previewData[colorIndex].editable}
                    checked={newCheckBoxes?.includes(label?.trim())}
                  />
                  <ListItemText primary={label} />
                </MenuItem>
              ))
            }
          </Menu>

        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} variant="text">Cancel</Button>
        {/*
        <Button
          // disabled={allMetadata.flatMap((template) => template?.metadata)?.some(({ editable, value }) => editable && (value == null || value === ''))}
          onClick={() => {
            if (!allMetadata?.some((ele) => ele?.metadata?.some((e) => (!['colorLabel']?.includes(e?.fieldType) && e?.required && !(Array?.isArray(e?.value) ? e?.value?.length : e?.value?.toString()?.length))))) {
              updateAppliedMetadata();
            }
          }}
        >
        Save
        </Button>
         */}
        <SdButtonGroup
          color="primary"
          // disabled={allMetadata.flatMap((template) => template?.metadata)?.some(({ editable, value }) => editable && (value == null || value === ''))}
          onClick={() => {
            if (!allMetadata?.some((ele) => ele?.metadata?.some((e) => (!['colorLabel']?.includes(e?.dataType) && e?.required && !(Array?.isArray(e?.value) ? e?.value?.length : e?.value?.toString()?.length))))) {
              updateAppliedMetadata();
            }
          }}
          variant="contained"
          label="Save"
          handleJsonClick={() => setShowJsonPayload(true)}
        />
      </DialogActions>
    </Dialog>
  );
};

MultiEditMetadata.propTypes = {
  open: PropTypes.bool,
  close: PropTypes.func,
  metadatas: PropTypes.array,
  isPreview: PropTypes.bool,
  templateName: PropTypes.string,
  catalogId: PropTypes.string,
  setDisableEscapeKeyDown: PropTypes.func,
  setAppliedMetadata: PropTypes.func,
  handleToastOpen: PropTypes.func,
  setReloadAfterUpdate: PropTypes.func,
};
