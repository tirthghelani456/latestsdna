import { Box, styled, Typography } from '@material-ui/core';
import { useEffect, useState } from 'react';
import DuplicationAlgorithm from 'src/components/DuplicationAlgorithm';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const AnalysisType = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [fuzzyValue, setFuzzyValue] = useState(input?.value);
  const [duplicationType, setDuplicationType] = useState(data?.value);
  const analysisTypes = [];

  const isSaveChangeDisableOrNot = !!(duplicationType ? !!fuzzyValue : true);

  const analysisValues = ('Checksum,Fuzzy File Name').split(',');
  const handleData = (e) => {
    let valuesOfAnalysis = '';
    if (e === 'Fuzzy Clip Name') {
      valuesOfAnalysis = 'fuzzy-clip-name';
    } else if (e === 'Fuzzy File Name') {
      valuesOfAnalysis = 'fuzzy-file-name';
    } else if (e === 'Checksum') {
      valuesOfAnalysis = 'checksum';
    }
    return valuesOfAnalysis;
  };

  analysisValues?.map((e) => analysisTypes?.push({
    value: handleData(e),
    text: e
  }));

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (fuzzyValue !== input?.value && duplicationType) {
      handleChangeData(false);
    } else if (duplicationType !== data?.value) {
      if (duplicationType !== 'checksum' && fuzzyValue) {
        handleChangeData(false);
      } else if (duplicationType === 'checksum') {
        handleChangeData(false);
      } else {
        handleChangeData(true);
      }
    } else {
      handleChangeData(true);
    }
  }, [fuzzyValue, duplicationType]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        duplicationType,
        fuzzyValue: `${fuzzyValue}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">Analysis Type</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Select the duplication analysis algorithm</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <DuplicationAlgorithm
          analysisTypes={analysisTypes}
          duplicationType={duplicationType}
          setDuplicationType={setDuplicationType}
          fuzzyValue={fuzzyValue}
          setFuzzyValue={setFuzzyValue}
          type="options"
        />
      </Box>
    </SectionDiv>
  );
};

export default AnalysisType;
