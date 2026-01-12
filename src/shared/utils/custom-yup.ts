/* eslint-disable no-template-curly-in-string */
import * as yup from 'yup';

const string = yup.string();
const number = yup.number();
const boolean = yup.boolean();
const object = yup.object();
const array = yup.array();

const stringReq = string.required('This field is required');
const numberReq = number.required('This field is required');
const booleanReq = boolean.oneOf([true], 'must accept ${path}.');
const objectReq = object.required('This field is required').nullable();
const arrayReq = array.min(1, 'This field is required').required('This field is required');

const stringReqMax50 = stringReq.max(50);
const stringReqMax64 = stringReq.max(64).min(1);
const stringReqMax100 = stringReq.max(100);
const stringReqNullMax50 = stringReq.nullable().max(50);
const numberReqMax50 = numberReq.max(50);
const numberReqMax100 = numberReq.max(100);
const numberNullReqMax50 = numberReq.nullable().max(50);

const nameReq = stringReq.min(3).max(50);
const mobileReq = stringReq.min(10).max(15);
const phoneNull = string.nullable().max(12);
const emailReq = stringReq.email().max(100);
const fileReq = yup.mixed().test('fileSize', '${path} is required', (value) => value.length);
const postalReq = stringReq.min(5).max(5);
// const arrayOfStrReq = yup.array().of(stringReq.nullable());
const passwordReq = stringReq.min(8).max(100)
  .matches(/[!@#$%^&*()?+=]/, '${path} must match the following: (!@#$%^&*()?+=)');
const probPercentageReq = numberReq
  .min(1, 'The percentage should be between 1-100')
  .max(100, 'The percentage should be between 1-100')
  .integer('Decimal point is not allowed')
  .typeError('A number is required');
const minMaxReq = nameReq;
const jobNameReq = stringReq.matches(/^[a-zA-Z0-9-_ ]+$/, 'Job name must match the following: (Alphanumeric, Spaces, Hyphen or Underscore) ');

export const CustomYup = {
  string,
  number,
  boolean,
  object,
  array,
  stringReq,
  numberReq,
  booleanReq,
  objectReq,
  arrayReq,
  stringReqMax50,
  stringReqMax64,
  stringReqMax100,
  stringReqNullMax50,
  numberReqMax50,
  numberReqMax100,
  numberNullReqMax50,
  nameReq,
  mobileReq,
  phoneNull,
  emailReq,
  passwordReq,
  fileReq,
  postalReq,
  minMaxReq,
  probPercentageReq,
  jobNameReq
};
