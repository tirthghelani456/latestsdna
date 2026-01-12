import { useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import AnalysisType from './components/duplicationAnalysis/analysis-type';

export const DuplicationAnalysis = (props: any) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange } = props;

  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });

  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const duplicationAnalysis = useMemo(() => ({
    'duplication-type': (item) => <AnalysisType {...item} />
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  useMemo(() => setIsDisable(false), []);

  const duplicationAnalysisInput = useMemo(() => ({
    'duplication-type': findData('fuzzy-value'),
  }), []);

  const getData = (payload) => {
    setApiPayload((pre) => ({ ...pre, optionData: { ...pre.optionData, ...payload } }));
  };

  useEffect(() => {
    if (Object.keys(apiPayload.optionData).length) {
      handleChange(apiPayload);
    }
  }, [apiPayload]);

  return (
    <>
      {
        option.subOptions.map((item) => {
          const disable = () => {
            if (item.subdisplay === '1') {
              return item.visible === 'true';
            }
            return false;
          };

          const isDisable = disable();
          const extraPayload = duplicationAnalysisInput[item.key];
          return (Object.keys(duplicationAnalysis).includes(item.key) && isDisable && duplicationAnalysis[item.key]({
            data: item,
            input: extraPayload,
            isNewChangesGet,
            setIsNewChangesGet,
            getData,
            isSaveChangesClicked,
          }));
        })
      }
    </>
  );
};

DuplicationAnalysis.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
};
