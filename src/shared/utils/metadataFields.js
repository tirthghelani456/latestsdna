import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DescriptionIcon from '@mui/icons-material/Description';
import LibraryAddCheckIcon from '@mui/icons-material/LibraryAddCheck';
import LabelImportantIcon from '@mui/icons-material/LabelImportant';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import { Url } from '../../icons/url';
import { Currency } from '../../icons/currency';
import { ThumbsUp } from '../../icons/thumbsUp';
import { Keyword } from '../../icons/keyword';
import { Dropdown } from '../../icons/dropdown';

export const fieldIcons = (type, color = '#7B61FF') => {
  switch (type) {
    case 'date':
      return <CalendarTodayIcon sx={{ color }} />;
    case 'string':
      return <DescriptionIcon sx={{ color }} />;
    case 'number':
      return <FormatListNumberedIcon sx={{ color }} />;
    case 'radioButton':
      return <RadioButtonCheckedIcon sx={{ color }} />;
    case 'checkBox':
      return <LibraryAddCheckIcon sx={{ color }} />;
    case 'dropdown':
      return <Dropdown sx={{ 'svg path': { fill: color } }} />;
    case 'timeCode':
      return <AccessAlarmIcon sx={{ color }} />;
    case 'currency':
      return <Currency sx={{ 'svg path': { fill: color } }} />;
    case 'keyword':
      return <Keyword sx={{ 'svg path': { fill: color } }} />;
    case 'like':
      return <ThumbsUp sx={{ 'svg path': { fill: color } }} />;
    case 'colorLabel':
      return <LabelImportantIcon sx={{ color }} />;
    case 'switch':
      return <ToggleOnIcon sx={{ color }} />;
    case 'URL':
      return <Url sx={{ 'svg path': { fill: color, stroke: color } }} />;
    default:
      return '';
  }
};

export const fieldTypes = {
  date: 'Date',
  string: 'Text',
  number: 'Number',
  timeCode: 'Timecode',
  currency: 'Currency',
  keyword: 'Keyword',
  dropdown: 'Dropdown',
  checkBox: 'Checkbox',
  URL: 'URL',
  radioButton: 'Radio Button',
  like: 'Like',
  switch: 'Switch',
  colorLabel: 'Color Label',
};

export const sequences = [
  'date',
  'string',
  'number',
  'timeCode',
  'currency',
  'keyword',
  'dropdown',
  'checkBox',
  'URL',
  'radioButton',
  'like',
  'switch',
  'colorLabel',
];

export const fieldIconsMetaFields = {
  date: <CalendarTodayIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  string: <DescriptionIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  guid: <DescriptionIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  number: <FormatListNumberedIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  radioButton: <RadioButtonCheckedIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  checkBox: <LibraryAddCheckIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  dropdown: <Dropdown sx={{ 'svg path': { fill: '#7E7F86' } }} />,
  timeCode: <AccessAlarmIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  currency: <Currency sx={{ 'svg path': { fill: '#7E7F86' } }} />,
  keyword: <Keyword sx={{ 'svg path': { fill: '#7E7F86' } }} />,
  like: <ThumbsUp sx={{ 'svg path': { fill: '#7E7F86' } }} />,
  colorLabel: <LabelImportantIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  switch: <ToggleOnIcon sx={{ color: '#7E7F86', fontSize: '24px' }} />,
  URL: <Url sx={{ 'svg path': { fill: '#7E7F86', stroke: '#7E7F86' } }} />,
};
