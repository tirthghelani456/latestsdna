/* eslint-disable @typescript-eslint/no-unused-vars */
import { useMemo, useEffect, useState, useContext } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import PropTypes from 'prop-types';
import { ProjectContext } from 'src/contexts/project-context';
import BandWithLimit from './components/performance/band-with-limit';
import MultiSteaming from './components/performance/multi-steaming';
import ObjectExtents from './components/performance/object-extents';
import ObjectRetrievalPriority from './components/performance/object-retrieval-priority';
import TransferBlockSize from './components/performance/transfer-block-size';
import CopyTempFile from './components/performance/copy-temp-file';
import UnpackObjectExtents from './components/performance/unpack-object-extents';

export const Performance = (props: any) => {
  const { option, selectedSectionId, setIsDisable, handleChange, isSaveChangesClicked } = props;

  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });

  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);
  useMemo(() => setIsDisable(false), []);
  const performance = useMemo(() => ({
    'job-option-bandwidth-enabled': (item) => <BandWithLimit {...item} />,
    'multi-stream-enabled': (item) => <MultiSteaming {...item} />,
    'job-option-packaging': (item) => <ObjectExtents {...item} />,
    // 'job-option-packaging': (item) => <UnpackObjectExtents {...item} />,
    'obj-retrieve-priority-enabled': (item) => <ObjectRetrievalPriority {...item} />,
    'copy-buffer-size-enabled': (item) => <TransferBlockSize {...item} />,
    'use-disk-cache-enabled': (item) => <CopyTempFile {...item} />
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const performanceInput = useMemo(() => ({
    'job-option-bandwidth-enabled': findData('job-option-bandwidth'),
    'multi-stream-enabled': findData('multi-stream'),
    'job-option-packaging': findData('job-option-packaging-compression'),
    'obj-retrieve-priority-enabled': findData('obj-retrieve-priority-value'),
    'copy-buffer-size-enabled': findData('copy-buffer-size-in-kb'),
    'use-disk-cache-enabled': findData('use-disk-cache-alternate'),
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

          return (Object.keys(performance).includes(item.key) && isDisable && performance[item.key]({
            data: item,
            input: performanceInput[item.key],
            setIsNewChangesGet,
            isNewChangesGet,
            isSaveChangesClicked,
            getData
          }));
        })
      }
    </>
  );
};

Performance.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
};
