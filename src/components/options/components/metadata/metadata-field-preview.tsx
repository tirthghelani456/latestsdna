/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-indent */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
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
import { useRef, FC, useEffect, useState } from 'react';

import PropTypes from 'prop-types';
import { SdInput } from 'src/shared/components/sd-input';
import { darkBackground, darkDisabled, darkPrimary, darkSecondary, darkWarning, lightNeutral, lightWarning } from 'src/colors';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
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
import { Chip, Input, Link } from '@mui/material';
import { ArrowUpwardRounded, Close, Edit, PreviewOutlined } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { fieldIcons } from 'src/shared/utils/metadataFields';
import Popover from '@mui/material/Popover';
import moment from 'moment';
import { Search as SearchIcon } from 'src/icons/search';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { ColorLabel } from 'src/shared/components/colorLabel';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { CalculatedIcon } from 'src/icons/calculated-icon';
import WarningIcon from '@material-ui/icons/Warning';
import { useDialog } from 'src/hooks/use-dialog';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';

interface MetadataFieldPreviewProps {
  metadataFields: object[];
  isPreview?: boolean,
  templateName?: string,
  templateType?: string,
  setDisableEscapeKeyDown?: (e: any) => void,
  setAppliedMetadata?: (e: any) => void,
  loadMetadata?: boolean,
  applicable?: object,
  setLoadMetadata?: (e: any) => void,
}

const getFormatedText = (e) => `${e.trim().charAt(0).toUpperCase()}${e.trim().slice(1).toLowerCase()}`;

const operatorSymbols = {
  SUM: '+',
  SUBTRACT: '-',
  MULTIPLY: '*',
  DIVISION: '/',
};

export const MetadataFieldPreview: FC<MetadataFieldPreviewProps> = (props) => {
  let newArr = [];
  const searchBgColor = '#323669';
  const ref = useRef(null);
  const { setDisableEscapeKeyDown = () => { }, metadataFields, isPreview = false, templateName = '', templateType = '', setAppliedMetadata = () => { }, loadMetadata = false, applicable, setLoadMetadata } = props;
  const [isAddTimecodeOpen, setIsAddTimeCodeOpen] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [colorPicker, setColorPicker] = useState(false);
  const [newColorTags, setNewColorTags] = useState([]);
  const [colorIndex, setColorIndex] = useState(0);
  const [newCheckBoxes, setNewCheckBoxes] = useState([]);
  const [itemIndex, setItemIndex] = useState(0);
  const [currencyList, setCurrencyList] = useState([]);
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [urlDialog, setUrlDialog] = useState(false);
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
  const [isEditing, setIsEditing] = useState(false);
  const [timeCode, setTimeCode] = useState({
    value: '',
    required: false
  });
  const [editable, setEditable] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);
  const [searchText, setSearchText] = useState(null);
  const [searchedData, setSearchedData] = useState([]);
  const [currentHighlighted, setCurrentHighlighted] = useState<any>({});
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [isApplicableCalculatedFields, setIsApplicableCalculatedFields] = useState([]);
  const [isNotApplicableCalculatedFields, setNotIsApplicableCalculatedFields] = useState([]);

  const [notApplicableOpen, handleOpenNotApplicable, handleCloseNotApplicable] = useDialog();
  const [notApplicableMetadataKey, setNotApplicableMetadataKey] = useState([]);
  const [isOpenNotApplicableField, setIsOpenNotApplicableField] = useState(true);

  const disabled = {
    icon: 'gray',
    label: 'gray',
    text: 'gray'
  };

  const handleClick = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose1 = () => {
    setAnchorEl(null);
  };
  // const [likeVariant, setLikeVariant] = useState('');
  const [isInfo, setInfo] = useState(false);
  const [url, setUrl] = useState({ index: '', linkText: '', url: '', required: false });

  useEffect(() => {
    if (metadataFields && !isPreview && templateType === 'metadata') {
      const storedData = JSON.parse(localStorage.getItem('prevTemplate'));
      if (storedData?.templateName === templateName) {
        const newArray: any = metadataFields.map((item: any) => {
          if (['date', 'string', 'number', 'timeCode', 'currency', 'URL', 'like', 'dropdown', 'URL', 'like', 'switch'].includes(item.fieldType)) {
            if (!item?.defaultValue) {
              const valuesFromStorage = storedData?.metadata?.find((e) => e?.name === item?.name)?.defaultValue;
              if (valuesFromStorage) {
                return ({ ...item, defaultValue: valuesFromStorage });
              }
              return item;
            }
            return item;
          }
          if (['radioButton'].includes(item.fieldType)) {
            if (!item?.defaultValue) {
              const data = storedData?.metadata?.find((e) => e?.name === item?.name);
              if (data?.defaultValue && data?.pickList.includes(data?.defaultValue)) {
                return ({ ...item, defaultValue: data?.defaultValue });
              }
              return item;
            }
            return item;
          }
          if (['checkBox', 'keyword'].includes(item.fieldType)) {
            if (!item?.defaultValue) {
              const data = storedData?.metadata.find((e) => e?.name === item?.name);
              const pickListData = item;
              const newChecks = !data?.defaultValue ? [] : data?.defaultValue?.filter((item) => pickListData?.pickList?.includes(item));
              if (newChecks.length > 0) {
                return ({ ...item, defaultValue: newChecks });
              }
              return item;
            }
            return item;
          }
          // if (['colorLabel'].includes(item.fieldType)) {
          //   if (!item.defaultValue) {
          //     const valuesFromStorage = storedData?.metadata.find((e) => e?.name === item?.name).colorLabels;
          //     if (valuesFromStorage) {
          //       return ({ ...item, colorLabels: valuesFromStorage });
          //     }
          //     return item;
          //   }
          //   return item;
          // }

          return item;
        });
        setPreviewData(newArray);
        setAppliedMetadata(newArray);
      } else {
        setPreviewData(metadataFields);
        setAppliedMetadata(metadataFields);
      }
    } else {
      setPreviewData(metadataFields);
      setAppliedMetadata(metadataFields);
    }
  }, [metadataFields, templateType]);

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
          return { ...tag, defaultValue: strValue };
        }
        return tag;
      });
    } else if (type === 'colorLabel') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, colorLabels: strValue };
        }
        return tag;
      });
    } else if (['checkBox', 'keyword'].includes(type)) {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, defaultValue: strValue };
        }
        return tag;
      });
    } else if (type === 'switch') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, defaultValue: strValue };
        }
        return tag;
      });
    } else if (type === 'URL') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, linkText: url.linkText, defaultValue: url.url };
        }
        return tag;
      });
    } else if (type === 'date') {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, defaultValue: strValue?.toISOString() };
        }
        return tag;
      });
    } else if (['number', 'currency'].includes(type)) {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, defaultValue: +strValue || 0 };
        }
        return tag;
      });
    } else {
      newArr = previewData.map((tag, i) => {
        if (i === ind) {
          return { ...tag, defaultValue: strValue && strValue?.length ? strValue : null };
        }
        return tag;
      });
    }
    setAppliedMetadata(newArr);
    setPreviewData(newArr);
  };

  const handleColorSelect = (ind, selectedLabel) => {
    const newArr = previewData.map((tag, i) => {
      if (i === ind) {
        let newValues = [];
        if (tag.defaultValue === null) {
          newValues.push(selectedLabel);
        } else {
          const isExist = tag.defaultValue.find((item) => item.label === selectedLabel.label);
          if (isExist) {
            newValues = tag.defaultValue.filter((item) => item.label !== selectedLabel.label);
          } else {
            newValues = [...tag.defaultValue, selectedLabel];
          }
        }
        return { ...tag, defaultValue: newValues };
      }
      return tag;
    });
    setAppliedMetadata(newArr);
    setPreviewData(newArr);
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
    if (newKeyword.value || isEditing) {
      setDisableEscapeKeyDown(true);
    } else {
      setDisableEscapeKeyDown(false);
    }
  }, [newKeyword.value, isEditing]);

  const handleEditChip = (keywords, itemIndex, replacedVal, previewIndex) => {
    if (!keywords.includes(getFormatedText(replacedVal))) {
      const newArray = keywords.map((item, ind) => (ind === itemIndex ? getFormatedText(replacedVal) : item));
      handleLabelChange(previewIndex, newArray, 'keyword');
    }
    setIsEditing(false);
    setNewKeyword({ index: 0, value: '' });
  };

  const renderMetadataField = (fields, index) => {
    const { fieldType, pickList, defaultValue, editable = false, colorLabels = [], currency, linkText, required, name } = fields;

    if (fieldType === 'date') {
      return (
        <>
          <Box width="inherit">
            {(isPreview || !editable)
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
                    sx: { backgroundColor: '#000000', },
                    readOnly: (isPreview || !editable),
                    startAdornment: (
                      <InputAdornment position="end" sx={{ ml: '0px' }}>
                        <CalenderIcon sx={{ 'svg path': { fill: isPreview ? darkPrimary?.main : disabled.icon }, mr: '12px' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              )
              : (
                <DateField
                  placeholder="Select date"
                  name="defaultValue"
                  fullWidth
                  onChange={(e) => {
                    handleLabelChange(index, e, 'date');
                  }}
                  mask="____/__/__"
                  value={moment(defaultValue).format('YYYY/MM/DD')}
                  isColorChange="#000000"
                  InputProps={{
                    sx: {
                      svg: {
                        color: darkPrimary.main
                      }
                    },
                    readOnly: !editable,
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
                if (!isPreview && editable) {
                  handleLabelChange(index, e.target.value);
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: (!editable || isPreview) && 'none !important'
                }
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: (!editable && !isPreview) && disabled.text },
                readOnly: !editable || isPreview,
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <DescriptionIcon sx={{ color: (!editable && !isPreview) ? disabled.icon : darkPrimary.main, mr: '12px' }} />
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
              size="small"
              type="number"
              value={defaultValue}
              onChange={(e) => {
                if (!isPreview && editable) {
                  handleLabelChange(index, e.target.value, 'number');
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: (!editable || isPreview) && 'none !important'
                },
                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                '& input[type=number]': { MozAppearance: 'textfield' },
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: (!editable && !isPreview) && disabled.text },
                readOnly: !editable || isPreview,
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <FormatListNumberedIcon sx={{ color: (!editable && !isPreview) ? disabled.icon : darkPrimary.main, mr: '12px' }} />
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
              value={defaultValue || ''}
              onKeyDown={(e) => e.preventDefault()}
              placeholder="hh:mm:ss:ff"
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: (!editable || isPreview) && 'none !important'
                }
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: (!editable && !isPreview) ? disabled.text : '#ffffff' },
                readOnly: !editable || isPreview,
                endAdornment: (!isPreview && editable) && (
                  <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                    <IconButton
                      sx={{ cursor: 'pointer', p: 0 }}
                      onClick={() => { setTimeCode({ value: defaultValue, required }); setItemIndex(index); setIsAddTimeCodeOpen(true); }}
                    >
                      <AvTimerIcon sx={{ color: darkPrimary.main }} />
                    </IconButton>
                  </InputAdornment>
                ),
                startAdornment: (
                  <InputAdornment position="end" sx={{ ml: '0px' }}>
                    <AccessAlarmIcon sx={{ color: (!editable && !isPreview) ? disabled.icon : darkPrimary.main, mr: '12px' }} />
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
              placeholder="Select currency from the list"
              variant="outlined"
              value={defaultValue}
              type="number"
              onChange={(e) => {
                if (!isPreview && editable) {
                  handleLabelChange(index, e.target.value, 'currency');
                }
              }}
              data-testid="keepLogs"
              size="small"
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: (!editable || isPreview) && 'none !important'
                },
                '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { display: 'none' },
                '& input[type=number]': { MozAppearance: 'textfield' },
              }}
              InputProps={{
                sx: { backgroundColor: '#000000', color: (!editable && !isPreview) && disabled.text },
                readOnly: !editable || isPreview,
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
                          fill: (!editable && !isPreview) ? disabled.icon : darkPrimary.main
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
                    fill: (!editable && !isPreview) ? disabled.icon : darkPrimary.main
                  },
                }}
              />
            </IconButton>
            {(editable && !isPreview) && (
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
                    if (!isPreview) {
                      setNewKeyword({ index, value: e.target.value });
                    }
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
                              if (editable && !isPreview) {
                                setIsEditing(true); setSelectedchip({ itemIndex: index, chipIndex: ind, oldValue: word, value: word });
                              }
                            }}
                            sx={{ marginLeft: '5px', p: 0, backgroundColor: lightNeutral[700], height: '22px', borderRadius: '6px' }}
                            size="small" style={{ cursor: 'pointer', fontSize: '12px' }} label={word}
                            onDelete={() => {
                              if (editable && !isPreview) { handleChipDelete(keywords, ind, index); }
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
              //   readOnly: (!editable || isPreview),
              // }}
              style={{ backgroundColor: '#000000', color: (!editable && !isPreview) && disabled.text }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  border: (!editable || isPreview) && 'none !important'
                },
                width: '100%'
              }}
              value={defaultValue}
              onChange={(e) => {
                if (!isPreview && editable) {
                  handleLabelChange(index, e.target.value);
                }
              }}
              startAdornment={(
                <InputAdornment position="end" sx={{ ml: '0px' }}>
                  <Dropdown
                    sx={{
                      'svg path': {
                        fill: (!editable && !isPreview) ? disabled.icon : darkPrimary.main
                      },
                      mr: '12px'
                    }}
                  />
                </InputAdornment>
              )}
              error={required && !defaultValue?.length}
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
            <Box ref={ref} sx={{ cursor: 'pointer' }} onClick={(e) => { handleClick(e); setColorIndex(index); newArr = []; setNewCheckBoxes(defaultValue === null ? [] : defaultValue.map((e) => e.trim())); }}>
              <SdInput
                variant="outlined"
                size="small"
                value={defaultValue === null ? '' : defaultValue?.join(', ')}
                onKeyDown={(e) => e.preventDefault()}
                onClick={() => { handleOpen(); setEditable(editable); }}
                autoFocus={false}
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    border: (!editable || isPreview) && 'none !important'
                  },
                  cursor: 'pointer',
                }}
                InputProps={{
                  sx: { backgroundColor: '#000000', cursor: 'pointer', color: (!editable && !isPreview) && disabled.text },
                  readOnly: !editable || isPreview,
                  endAdornment: (<InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
                    <ArrowDropDownIcon
                      sx={{ color: (!editable && !isPreview) ? disabled.icon : darkSecondary.main }}
                      onClick={(e) => { setColorIndex(index); newArr = []; setNewCheckBoxes(defaultValue === null ? [] : defaultValue.map((e) => e.trim())); setEditable(editable); }}
                    />
                                 </InputAdornment>),
                  startAdornment: (
                    <InputAdornment position="end" sx={{ ml: '0px', cursor: 'pointer' }}>
                      <LibraryAddCheckIcon sx={{ color: (!editable && !isPreview) ? disabled.icon : darkPrimary.main, mr: '12px' }} />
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
            <RadioGroup onChange={(e) => handleLabelChange(index, e?.target?.value, fieldType)} defaultValue={defaultValue} row>
              {
                radio?.map((e) => (
                  <FormControlLabel
                    value={e}
                    label={e}
                    labelPlacement="end"
                    style={{ pointerEvents: (isPreview || !editable) ? 'none' : 'auto' }}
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
                {(!isPreview && editable) && (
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
            <Box style={{ pointerEvents: (isPreview || !editable) ? 'none' : 'auto' }}>
              {
                defaultValue === 'Like' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'None', 'Like')}>
                      <ThumbUpIcon sx={{ fill: (!editable && !isPreview) ? disabled.icon : '#D9822B', color: 'yellow' }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Dislike', 'Like')}>
                      <ThumbDownAltOutlinedIcon sx={{ color: (!editable && !isPreview) && disabled.icon }} />
                    </IconButton>
                  </Box>
                )
              }
              {
                defaultValue === 'Dislike' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Like', 'Like')}>
                      <ThumbUpAltOutlinedIcon sx={{ color: (!editable && !isPreview) && disabled.icon }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'None', 'Like')}>
                      <ThumbDownIcon sx={{ fill: (!editable && !isPreview) ? disabled.icon : '#D9822B', color: 'yellow' }} />
                    </IconButton>
                  </Box>
                )
              }
              {
                defaultValue === 'None' && (
                  <Box display="flex" gap={4}>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Like', 'Like')}>
                      <ThumbUpAltOutlinedIcon sx={{ color: (!editable && !isPreview) && disabled.icon }} />
                    </IconButton>
                    <IconButton sx={{ p: 0 }} onClick={(e: any) => handleLabelChange(index, 'Dislike', 'Like')}>
                      <ThumbDownAltOutlinedIcon sx={{ color: (!editable && !isPreview) && disabled.icon }} />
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
            disabled={(!editable && !isPreview)}
            checked={defaultValue === 'Enabled'}
            color="success"
            size="small"
            onChange={(event, value) => {
              if (!isPreview && editable) {
                handleLabelChange(index, event.target.checked ? 'Enabled' : 'Disabled', 'switch');
              }
            }}
          />
          <Typography sx={{ fontSize: '14px', color: (!editable && !isPreview) && disabled.text }}>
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
                    onClick={() => { handleColorSelect(index, { label, colorCode }); }}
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

  useEffect(() => {
    const applicableData = [];
    const notApplicableData = [];
    (() => {
      templateType === 'calculatedFields' && previewData?.length > 0 && previewData?.map((fields: any, index) => {
        const { allValues, name, operators } = fields;
        const temp = allValues?.map((elem) => (elem.formulaType === 'function' ? elem.functionType : elem.metadataField));
        const formulaStringArray = [];

        for (let i = 0; i < temp?.length; i++) {
          formulaStringArray.push(temp[i]);
          if (temp.length - 1 !== i) {
            formulaStringArray.push(operatorSymbols[operators[i]]);
          }
        }
        // if (!(name in applicable)) applicableData.push({ name, formulaStringArray, isApplicable: true });
        // if (name in applicable) notApplicableData.push({ name, formulaStringArray, isApplicable: false, notApplicableMetaDataFieldKey: applicable[name] });

        if (applicable[name] === true) applicableData.push({ name, formulaStringArray, isApplicable: true });
        if (Array.isArray(applicable[name])) notApplicableData.push({ name, formulaStringArray, isApplicable: false, notApplicableMetaDataFieldKey: applicable[name] });
      });
    })();
    if (applicableData?.length || notApplicableData?.length) {
      setIsApplicableCalculatedFields([...applicableData, ...notApplicableData]);
    } else {
      setIsApplicableCalculatedFields([]);
    }
  }, [applicable, loadMetadata, previewData]);

  // Search Match And HighLight
  const isMatched = (type, name, value, disabledValue, enabledValue, colorLabels = [], formulaStringArray = '') => {
    if (name.toLowerCase().includes(searchText)) return true;
    if (formulaStringArray?.toLowerCase().includes(searchText)) return true;
    if (['date', 'string', 'timeCode', 'URL', 'radioButton', 'like'].includes(type) && value?.toLowerCase().includes(searchText)) return true;
    if (['currency', 'number'].includes(type) && value?.toString().includes(searchText)) return true;
    if (['switch'].includes(type) && value === 'Enabled' && enabledValue?.toLowerCase()?.includes(searchText)) return true;
    if (['switch'].includes(type) && value === 'Disabled' && disabledValue?.toLowerCase()?.includes(searchText)) return true;
    if (['checkBox', 'keyword'].includes(type)) {
      return value?.some((e) => e?.toLowerCase()?.includes(searchText));
    }
    if (['colorLabel'].includes(type)) {
      return colorLabels?.some(({ label }) => label?.toLowerCase()?.includes(searchText));
    }
    return false;
  };

  const scrollFunc = (id) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const goToPrevLabel = () => {
    const currIndex = searchedData?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === 0) {
      setCurrentHighlighted(searchedData[searchedData?.length - 1]);
    } else {
      setCurrentHighlighted(searchedData[currIndex - 1]);
    }
  };

  const goToNextLabel = () => {
    const currIndex = searchedData?.findIndex((d) => d?.id === currentHighlighted?.id);
    if (currIndex === (searchedData?.length - 1)) {
      setCurrentHighlighted(searchedData[0]);
    } else {
      setCurrentHighlighted(searchedData[currIndex + 1]);
    }
  };

  useEffect(() => {
    if (templateType === 'metadata') {
      if (searchText?.length > 0) {
        const allSearchData = [];

        previewData?.forEach((f) => isMatched(f?.fieldType, f?.name, f?.defaultValue, f?.disabledValue, f?.enabledValue, f?.colorLabels)
          && allSearchData?.push({ id: f?.name, name: f?.name, value: f?.value }));

        setSearchedData(allSearchData);
        setCurrentHighlighted(allSearchData[0]);
      } else {
        setSearchedData([]);
      }
    }
  }, [searchText, templateName, previewData]);

  useEffect(() => {
    if (templateType === 'calculatedFields') {
      if (searchText?.length > 0) {
        const allSearchData = [];
        isApplicableCalculatedFields?.forEach((f) => isMatched('', f?.name, '', '', '', [], f.formulaStringArray.join(' '))
          && allSearchData?.push({ id: f?.name, name: f?.name, value: f.formulaStringArray.join(' ') }));
        setSearchedData(allSearchData);
        setCurrentHighlighted(allSearchData[0]);
      } else {
        setSearchedData([]);
      }
    }
  }, [searchText, templateName, isApplicableCalculatedFields]);

  useEffect(() => {
    if (currentHighlighted) {
      scrollFunc(currentHighlighted?.id);
    }
  }, [currentHighlighted]);

  return (
    <Box sx={{ border: '1px solid #7030A0', borderRadius: '6px' }}>
      <Box sx={{ backgroundColor: 'rgba(30,33,52,0.5)', pb: 3 }}>
        <Box
          sx={{ height: '50px', backgroundColor: '#7030A0', borderRadius: '3px 3px 0px 0px', alignItems: 'center', pl: 3, pr: 7 }}
          display="flex"
          // alignContent="center"
          justifyContent="space-between"
        >

          <Typography
            variant="h5"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}
          >
            {
              templateType === 'metadata'
                ? <LocalOfferIcon sx={{ color: '#FFFFFF' }} />
                : <CalculatedIcon sx={{ color: '#FFFFFF' }} />
            }

            {templateName}

          </Typography>
          {/* Search bar */}
          <SdInput
            variant="outlined"
            placeholder="Search for a metadata field applied here"
            size="small"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value.trim().toLowerCase())}
            sx={{
              '& .MuiOutlinedInput-notchedOutline': {
                border: isPreview && 'none !important'
              },
              width: '460px'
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
                    {searchedData?.findIndex((d) => d?.id === currentHighlighted?.id) + 1}
                    /
                    {searchedData?.length}
                  </Typography>
                  <hr style={{ height: '18px', width: '0px', border: '0.01px solid rgba(126, 127, 134, 0.85)', margin: '0px 2px' }} />
                  <IconButton sx={{ p: 0 }} onClick={() => goToPrevLabel()}>
                    <KeyboardArrowUpRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton sx={{ p: 0 }} onClick={() => goToNextLabel()}>
                    <KeyboardArrowDownRoundedIcon fontSize="small" />
                  </IconButton>
                  <IconButton sx={{ p: 0 }} onClick={() => { setSearchText(''); setCurrentHighlighted({}); }}>
                    <Close sx={{ fontSize: '1.1rem' }} />
                  </IconButton>
                </Box>
              )
            }}
          />
        </Box>
        <Box sx={{ px: 7, maxHeight: '550px', overflowY: 'scroll' }}>
          {
            loadMetadata && <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%', minHeight: '150px' }}><CircularProgress /></Box>
          }
          {
            templateType === 'metadata' && !loadMetadata && previewData?.length > 0 && previewData?.map((field: any, index) => (
              <Box
                id={field?.name}
                bgcolor={searchText && isMatched(field?.fieldType, field?.name, field?.defaultValue, field?.disabledValue, field?.enabledValue, field?.colorLabels, '') && searchBgColor}
                display={['URL', 'switch', 'colorLabel', 'like', 'radioButton'].includes(field.fieldType) && 'flex'}
                alignItems={['URL', 'switch', 'colorLabel', 'like', 'radioButton'].includes(field.fieldType) ? 'center' : 'start'}
                sx={{ mt: '25px', padding: '5px' }} gap="8px"
                border={searchText && currentHighlighted?.id === field?.name && '2px solid orange'}
              >
                <Typography
                  borderRadius="4px"
                  variant="body2" width="30%" marginBottom="2px"
                  color={(!field?.editable && !isPreview) && disabled.label}
                >
                  {`${field?.name}`}
                </Typography>
                {renderMetadataField(field, index)}
              </Box>
            ))
          }

          <Box sx={{ display: 'flex', gap: '20px', flexDirection: 'column', marginTop: '25px' }}>
            {

              templateType === 'calculatedFields' && !loadMetadata
              && isApplicableCalculatedFields?.length > 0 && isApplicableCalculatedFields.filter((elem) => elem?.isApplicable).map((e) => (

                <Box
                  sx={{ padding: '5px' }}
                  id={e?.name}
                  bgcolor={searchText && isMatched('', e?.name, '', '', '', [], e?.formulaStringArray.join(' ')) && searchBgColor}
                  gap="8px"
                  border={searchText && currentHighlighted?.id === e?.name && '2px solid orange'}
                >
                  <Box sx={{ display: 'flex', gap: '10px', width: '100%' }}>
                    <Box sx={{ width: '100vw' }}>
                      <Typography variant="body2" sx={{ color: 'white' }}>
                        {e?.name}
                      </Typography>
                      <Box sx={{ minHeight: '36px', borderRadius: '6px', border: '1px solid #515359', gap: '12px', width: '100%', mt: 1, display: 'flex', alignItems: 'center', px: 2, background: '#000000' }}>
                        {fieldIcons('number')}
                        <Typography variant="body2" sx={{ color: 'white', width: '100%' }}>
                          {`${e.formulaStringArray.join(' ')} `}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ))
            }

          </Box>

          {
            templateType === 'calculatedFields' && !loadMetadata
              && isApplicableCalculatedFields?.length > 0 ? isApplicableCalculatedFields.filter((elem) => !elem?.isApplicable).length > 1
            && (
              <Box
                sx={{ mt: '20px', padding: '5px' }}

              >
                <Box sx={{ display: 'flex', gap: '10px', position: 'relative', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: lightWarning.main, wordBreak: 'keep-all' }}>Not Applicable Fields</span>
                  <Divider sx={{ height: '2px', width: '75%', color: 'gray', }} />

                  <IconButton onClick={() => setIsOpenNotApplicableField(!isOpenNotApplicableField)} sx={{ borderRadius: 50 }}>
                    {
                      isOpenNotApplicableField
                        ? <ArrowDropUpIcon sx={{ color: darkSecondary.main }} />
                        : <ArrowDropDownIcon sx={{ color: darkSecondary.main }} />

                    }

                  </IconButton>

                </Box>
              </Box>
            )
              : ''
          }
          {
            isOpenNotApplicableField
              ? (
                <Box sx={{ display: 'flex', gap: '20px', flexDirection: 'column', marginTop: '20px' }}>

                  {templateType === 'calculatedFields' && !loadMetadata
                    && isApplicableCalculatedFields?.length > 0 ? isApplicableCalculatedFields.filter((elem) => !elem?.isApplicable).map((e) => (

                      <Box
                        sx={{ padding: '5px' }}
                        id={e?.name}
                        bgcolor={searchText && isMatched('', e?.name, '', '', '', [], e?.formulaStringArray.join(' ')) && searchBgColor}
                        gap="8px"
                        border={searchText && currentHighlighted?.id === e?.name && '2px solid orange'}
                      >
                        <Box sx={{ display: 'flex', gap: '10px', width: '100%' }}>
                          <WarningIcon
                            color="warning" sx={{ fontSize: '25px', cursor: 'pointer' }} onClick={() => {
                              handleOpenNotApplicable();
                              setNotApplicableMetadataKey(e?.notApplicableMetaDataFieldKey);
                            }}
                          />
                          <Box sx={{ width: '100vw' }}>
                            <Typography variant="body2" sx={{ color: 'white', }}>
                              {e?.name}
                            </Typography>
                            <Box sx={{ minHeight: '36px', borderRadius: '6px', gap: '12px', border: '1px solid  #515359', width: '100%', mt: 1, display: 'flex', alignItems: 'center', px: 2, background: '#000000' }}>
                              <Currency sx={{ 'svg path': { fill: darkPrimary.main } }} />
                              <Typography variant="body2" sx={{ color: 'white', width: '100%' }}>
                                {`${e.formulaStringArray.join(' ')} `}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    )) : ''}

                </Box>
              )
              : ''
          }
        </Box>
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
            onConfirm={(e) => { handleLabelChange(itemIndex, e); setIsAddTimeCodeOpen(false); }}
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

      {/* Not applicable warning dialog. */}
      <ConfirmationDialog
        // disableEscapeKeyDown={disableEscapeKeyDown}
        message=""
        maxWidth="sm"
        onConfirm={() => handleCloseNotApplicable()}
        open={notApplicableOpen}
        confirmText="Ok"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
        isCancelIcon={false}
        onCancel={() => handleCloseNotApplicable()}
        extensionField={(
          <span>
            This calculated field is not applicable as the user-defined metadata field
            <span style={{ color: darkWarning.main }}>
              {notApplicableMetadataKey.length >= 1 && notApplicableMetadataKey.map((e) => ` "${e?.metadataField} -  ${e?.metadataTemplate}"  `).join(' , ')}
            </span>
            {' '}
            is missing in the selected file/folder.
          </span>
        )}
      />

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
                      onChange={(event) => setUrl({ ...url, linkText: event.target.value })}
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
                      onChange={(event) => setUrl({ ...url, url: event.target.value })}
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
                if (!isPreview && editable) {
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
                checked={newCheckBoxes.includes(label.trim())}
              />
              <ListItemText primary={label} />
            </MenuItem>
          ))
        }
      </Menu>

    </Box>
  );
};

MetadataFieldPreview.propTypes = {
  metadataFields: PropTypes.array,
  isPreview: PropTypes.bool,
  templateName: PropTypes.string,
  templateType: PropTypes.string,
  setDisableEscapeKeyDown: PropTypes.func,
  setAppliedMetadata: PropTypes.func,
  loadMetadata: PropTypes.bool,
  applicable: PropTypes.object,
  setLoadMetadata: PropTypes.func
};
