/* eslint-disable @typescript-eslint/no-unused-vars */
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import DeletesSource from './components/deleteAndSkip/deletes-source';
import MirrorDelete from './components/deleteAndSkip/mirror-delete';
import SkipExit from './components/deleteAndSkip/skip-exit';
import SkipFoundHere from './components/deleteAndSkip/skip-found-here';

export const DeletesSkips = (props: any) => {
  const { option, selectedSectionId, setIsDisable, isSaveChangesClicked, handleChange, isDeleteTransferEnable, isSnapshotEnable } = props;
  const { project } = useContext(ProjectContext);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const deleteAndSkipInputValue = useMemo(() => ({
    deleteAfterTransferEnabled: findData('delete-after-transfer-enabled')?.value,
    mirrorDeleteFileThreshold: findData('mirror-delete-file-threshold')?.value,
    skipExists: findData('skip-exists')?.value,
    duplicateFolders: findData('duplicate-folders')?.folder || [],
    mirrorDeleteEnabled: findData('mirror-delete-enabled')?.value
  }), []);

  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {
      deleteAfterTransferEnabled: deleteAndSkipInputValue.deleteAfterTransferEnabled,
      mirrorDeleteEnabled: deleteAndSkipInputValue.mirrorDeleteEnabled,
      mirrorDeleteFileThreshold: deleteAndSkipInputValue.mirrorDeleteFileThreshold,
      skipExists: deleteAndSkipInputValue.skipExists,
      duplicateFolders: deleteAndSkipInputValue?.duplicateFolders?.map((i) => ({
        depth: i.depth,
        path: i.path
      }))
    }
  });

  useMemo(() => setIsDisable(false), []);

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
  const isInitial = useRef(false);
  const getData = (payload) => {
    setApiPayload((pre) => ({ ...pre, optionData: { ...pre.optionData, ...payload } }));
    isInitial.current = true;
  };
  useEffect(() => {
    if (isInitial.current && Object.keys(apiPayload.optionData).length) {
      handleChange(apiPayload);
    }
  }, [apiPayload]);

  const deleteAndSkip = useMemo(() => ({
    'delete-after-transfer-enabled': (item) => <DeletesSource {...item} />,
    'mirror-delete-enabled': (item) => <MirrorDelete {...item} />,
    ...(project?.targetObjectProvider !== 'filecatalyst' && {
      'skip-exists': (item) => <SkipExit {...item} />,
    }),
    'duplicate-folders': (item) => <SkipFoundHere {...item} />
  }), []);

  const deleteSkip = (keys) => ({
    mirrorDelete: findData(keys[0]),
    retentionEnabled: findData(keys[1]),
    retentionDays: findData(keys[2]),
  });

  const deleteSkipSource = (keys) => ({
    sourceRetentionEnabled: findData(keys[0]),
    sourceRetentionDays: findData(keys[1]),
  });

  const deleteSkipsInput = useMemo(() => ({
    'mirror-delete-enabled': deleteSkip(['mirror-delete-file-threshold', 'mirror-delete-retention-enabled', 'mirror-delete-retention-days']),
    'delete-after-transfer-enabled': deleteSkipSource(['source-delete-after-retention-enabled', 'source-delete-after-retention-days']),
    'skip-exists': {},
    'duplicate-folders': {}
  }), []);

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
          // const extraPayload = item.key === 'mirror-delete-enabled'
          //   ? option.subOptions.find((i) => i.key === 'mirror-delete-file-threshold') || {}
          //   : {};

          const extraPayload = deleteSkipsInput[item.key];
          return (Object.keys(deleteAndSkip).includes(item.key) && isDisable && deleteAndSkip[item.key]({
            data: item,
            input: extraPayload,
            setIsNewChangesGet,
            isNewChangesGet,
            isSaveChangesClicked,
            getData,
            isDeleteTransferEnable,
            isSnapshotEnable
          }));
        })
      }
    </>
  );
};

DeletesSkips.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
};
