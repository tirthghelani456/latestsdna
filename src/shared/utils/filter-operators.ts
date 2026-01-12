export const equalOperator = {
  label: 'equal',
  typesAccepted: ['number', 'string', 'currency', 'URL', 'radioButton', 'dropdown', 'keyword', 'colorLabel', 'checkBox', 'switch', 'timeCode', 'guid'],
  value: 'equal'
};

export const notEqualOperator = {
  label: 'not equal',
  typesAccepted: ['number', 'string', 'currency', 'URL', 'radioButton', 'dropdown', 'keyword', 'colorLabel', 'checkBox', 'switch', 'timeCode'],
  value: 'notEqual'
};

export const containsOperator = {
  label: 'contains',
  typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'],
  value: 'contains'
};

export const notContainsOperator = {
  label: 'not contains',
  typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'],
  value: 'notContains'
};

export const startsWithOperator = {
  label: 'starts with',
  typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'],
  value: 'startsWith'
};

export const endsWithOperator = {
  label: 'ends with',
  typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'],
  value: 'endsWith'
};

export const greaterThanOperator = {
  label: 'greater than',
  typesAccepted: ['number', 'currency'],
  value: 'greaterThan'
};

export const lessThanOperator = {
  label: 'less than',
  typesAccepted: ['number', 'currency'],
  value: 'lessThan'
};

export const isAfterOperator = {
  label: 'is after',
  typesAccepted: ['date'],
  value: 'isAfter'
};

export const isBeforeOperator = {
  label: 'is before',
  typesAccepted: ['date'],
  value: 'isBefore'
};

export const success = {
  label: 'Success',
  typesAccepted: ['status'],
  value: 'success'
};

export const warning = {
  label: 'Warning',
  typesAccepted: ['status'],
  value: 'warning'
};

export const failed = {
  label: 'Failed',
  typesAccepted: ['status'],
  value: 'failed'
};

export const disabledStatus = {
  label: 'Disabled',
  typesAccepted: ['status'],
  value: 'disabled'
};

export const neverStarted = {
  label: 'Never started',
  typesAccepted: ['status'],
  value: 'neverStarted'
};

export const accepted = {
  label: 'true',
  typesAccepted: ['boolean'],
  value: 'true'
};

export const rejected = {
  label: 'false',
  typesAccepted: ['boolean'],
  value: 'false'
};

export const newest = {
  label: 'newest',
  typesAccepted: ['date'],
  value: 'newest'
};

export const oldest = {
  label: 'oldest',
  typesAccepted: ['date'],
  value: 'oldest'
};

export const highest = {
  label: 'highest',
  typesAccepted: ['number', 'currency'],
  value: 'highest'
};

export const lowest = {
  label: 'lowest',
  typesAccepted: ['number', 'currency'],
  value: 'lowest'
};

// export const isBlankOperator = {
//   label: 'is blank',
//   typesAccepted: ['blank'],
//   value: 'isBlank'
// };

// export const isPresentOperator = {
//   label: 'is present',
//   typesAccepted: ['blank'],
//   value: 'isPresent'
// };

export const typesAccepted = [
  { label: 'equal', typesAccepted: ['number', 'string', 'currency', 'URL', 'radioButton', 'dropdown', 'keyword', 'colorLabel', 'checkBox', 'switch', 'timeCode', 'guid'], value: 'equal' },
  { label: 'not equal', typesAccepted: ['number', 'string', 'currency', 'URL', 'radioButton', 'dropdown', 'keyword', 'colorLabel', 'checkBox', 'switch', 'timeCode'], value: 'notEqual' },
  { label: 'contains', typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'], value: 'contains' },
  { label: 'not contains', typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'], value: 'notContains' },
  { label: 'starts with', typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'], value: 'startsWith' },
  { label: 'ends with', typesAccepted: ['string', 'URL', 'radioButton', 'dropdown', 'checkBox', 'keyword', 'colorLabel', 'switch', 'timeCode'], value: 'endsWith' },
  { label: 'greater than', typesAccepted: ['number', 'currency'], value: 'greaterThan' },
  { label: 'less than', typesAccepted: ['number', 'currency'], value: 'lessThan' },
  { label: 'is after', typesAccepted: ['date'], value: 'isAfter' },
  { label: 'is before', typesAccepted: ['date'], value: 'isBefore' },
  { label: 'Success', typesAccepted: ['status'], value: 'success' },
  { label: 'Warning', typesAccepted: ['status'], value: 'warning' },
  { label: 'Failed', typesAccepted: ['status'], value: 'failed' },
  { label: 'Disabled', typesAccepted: ['status'], value: 'disabled' },
  { label: 'Never started', typesAccepted: ['status'], value: 'neverStarted' }
];

export function getOperatorMapping(operatorKey) {
  switch (operatorKey) {
    case 'gt': return 'greaterThan';
    case 'lt': return 'lessThan';
    case 'notContains': return 'notContains';
    case 'contains': return 'contains';
    case 'startsWith': return 'startsWith';
    case 'endsWith': return 'endsWith';
    case 'eq': return 'equal';
    case 'ne': return 'notEqual';
      // Add more cases as needed for other operators
    default: return operatorKey;
  }
}

export const colorArray = [
  ['#1A2733', '#223548', '#354A5F', '#475E75', '#5B738B', '#8396A8', '#A9B4BE', '#D5DADD'],
  ['#71014B', '#9B015D', '#BA066C', '#DF1278', '#FA4F96', '#FE83AE', '#FEADC8', '#FECBDA'],
  ['#510080', '#7800A4', '#A110C2', '#CC00DC', '#F31DED', '#F65AF2', '#FF8AF0', '#FFAFED'],
  ['#1C0C6E', '#2C13AD', '#470CED', '#5D36FF', '#7858FF', '#9B76FF', '#B894FF', '#D3B6FF'],
  ['#002A86', '#0040B0', '#0057D2', '#0070F2', '#1B90FF', '#4DB1FF', '#89D1FF', '#A6DFFF'],
  ['#02414C', '#035663', '#046C7A', '#07838F', '#049F9A', '#00CEAC', '#2CE0BF', '#64EDD2'],
  ['#164323', '#1E592F', '#256F3A', '#188918', '#36A41D', '#5DC122', '#97DD40', '#BDE986'],
  ['#6D1900', '#8D2A00', '#A93E00', '#C35500', '#E76500', '#FFB300', '#FFC933', '#FFDF72'],
  ['#5A0404', '#840606', '#AA0808', '#D20A0A', '#EE3939', '#FF5C77', '#FF8CB2', '#FFB2D2'],
];
