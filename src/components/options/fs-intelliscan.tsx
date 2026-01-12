// @ts-nocheck
import { useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';
import { ProjectContext } from 'src/contexts/project-context';
import IsilonIntelliscan from './components/fsIntelliscan/isilon-intelliscan';
import QumuloIntelliscan from './components/fsIntelliscan/qumulo-intelliscan';
import StorNextIntelliscan from './components/fsIntelliscan/stor-next-intelliscan';
import ZFSIntelliscan from './components/fsIntelliscan/zfs-intelliscan';

export const FsIntelliscan = (props: any) => {
  const { option, selectedSectionId, setIsDisable, handleChange, isSaveChangesClicked } = props;

  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  const { project } = useContext(ProjectContext);

  const [apiPayload, setApiPayload] = useState({
    jobGuid: project?.jobGuid,
    optionGroupingId: option.id,
    optionData: {}
  });
  useMemo(() => setIsDisable(false), []);
  // const [checked, setChecked] = useState([]);
  const [isNewChangesGet, setIsNewChangesGet] = useState([]);
  // const [mirrorDeletesOpen, handleOpenMirrorDeletes, handleCloseMirrorDeletes] = useDialog();
  useEffect(() => {
    if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value) && isNewChangesGet.filter((item) => Object.keys(item).includes('isDisable')).every((i) => i.isDisable)) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  }, [isNewChangesGet]);

  const fsIntelliscan = useMemo(() => ({
    'zfs-intelliscan-enabled': (item) => <ZFSIntelliscan {...item} />,
    'stornext-intelliscan-enabled': (item) => <StorNextIntelliscan {...item} />,
    'qumulo-intelliscan-enabled': (item) => <QumuloIntelliscan {...item} />,
    'isilon-intelliscan-enabled': (item) => <IsilonIntelliscan {...item} />
  }), []);

  const findData = (key) => option.subOptions.find((i) => i.key === key);

  const isilonFindData = () => ({
    clusterIP: findData('isilon-intelliscan-cluster-ip'),
    clusterPort: findData('isilon-intelliscan-cluster-port'),
    username: findData('isilon-intelliscan-username'),
    password: findData('isilon-intelliscan-password'),
    relativePath: findData('isilon-intelliscan-relative-path')
  });

  const qumuloFindData = () => ({
    clusterIP: findData('qumulo-intelliscan-cluster-ip'),
    clusterPort: findData('qumulo-intelliscan-cluster-port'),
    username: findData('qumulo-intelliscan-username'),
    password: findData('qumulo-intelliscan-password'),
    relativePath: findData('qumulo-intelliscan-relative-path')
  });

  const stornextFindData = () => ({
    aPIToken: findData('stornext-intelliscan-api-token'),
    clusterIP: findData('stornext-intelliscan-cluster-ip'),
    clusterPort: findData('stornext-intelliscan-cluster-port'),
    username: findData('stornext-intelliscan-username'),
    password: findData('stornext-intelliscan-password'),
    relativePath: findData('stornext-intelliscan-relative-path')
  });

  const zfsFindData = () => ({
    hostName: findData('zfs-intelliscan-hostname'),
    username: findData('zfs-intelliscan-username'),
    keyFile: findData('zfs-intelliscan-keyfile'),
    relativePath: findData('zfs-intelliscan-relative-path')
  });

  const fsIntelliscanInput = useMemo(() => ({
    'zfs-intelliscan-enabled': zfsFindData(),
    'stornext-intelliscan-enabled': stornextFindData(),
    'qumulo-intelliscan-enabled': qumuloFindData(),
    'isilon-intelliscan-enabled': isilonFindData()
  }), []);

  // const handleCheck = (value, data) => {
  //   if (checked.find((item) => item.name === data.display)) {
  //     if (value) {
  //       if (isNewChangesGet.length && isNewChangesGet.some((i) => !i.value)) {
  //         const isEnable = checked.find((i) => i.value);
  //         if (isEnable) {
  //           window.data = { name: data.display, value };
  //           handleOpenMirrorDeletes();
  //         } else {
  //           setChecked(checked.map((item) => (item.name === data.display ? { name: data.display, value } : { ...item, value: false })));
  //         }
  //       } else {
  //         setChecked(checked.map((item) => (item.name === data.display ? { name: data.display, value } : { ...item, value: false })));
  //       }
  //     } else {
  //       setChecked(checked.map((item) => (item.name === data.display ? { name: data.display, value } : item)));
  //     }
  //   } else {
  //     setChecked((pre) => [...pre, { name: data.display, value }]);
  //   }
  // };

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
          const extraPayload = fsIntelliscanInput[item.key];

          return (Object.keys(fsIntelliscan).includes(item.key) && isDisable && fsIntelliscan[item.key]({
            data: item,
            input: extraPayload,
            isNewChangesGet,
            setIsNewChangesGet,
            getData,
            isSaveChangesClicked
          }));
        })
      }
    </>
  );
};

FsIntelliscan.propTypes = {
  option: PropTypes.any,
  selectedSectionId: PropTypes.string,
};
