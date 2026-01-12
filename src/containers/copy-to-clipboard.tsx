// @ts-nocheck
import React from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const CopyToClipBoard = ({ text = '', onCopy = () => {}, content = null } : any) => (
  <CopyToClipboard
    text={text}
    onCopy={onCopy}
  >
    {content}
  </CopyToClipboard>

);

export default CopyToClipBoard;
