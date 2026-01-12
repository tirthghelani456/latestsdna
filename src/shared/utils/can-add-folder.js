/* eslint-disable @typescript-eslint/no-unused-vars */
const sourceMessage = {
  root: 'Selected path cannot be a root of the source folder.',
  parentChild: 'Selected path cannot be added as parent or child already exists in the source folder.',
  same: 'Selected folder(s) already exist(s) in the list.'
};

const targetMessage = {
  root: 'Target path cannot be a root of the source folder.',
  parentChild: 'Target path cannot be parent or child of the source folder.',
  same: 'Target path cannot be same as the source folder.'
};
export const canAddFolders = (existingPaths = [], newPaths = [], parentComponent = '') => {
  const canAddPath = {
    result: true,
    msg: 'none'
  };
  let cause = '';
  newPaths.forEach((path) => {
    // Check : selected Folder is NOT ROOT FOLDER
    const selectedFolderPath = path;
    const rootFolders = existingPaths?.map((path1) => path1.split('/')[1]);
    rootFolders?.forEach((rootFld) => {
      if (`/${rootFld}` === selectedFolderPath) {
        canAddPath.result = false;
        cause = 'root';
      }
    });

    // Check : selected folder is NOT IMMIDIATE PARENT
    if (canAddPath) {
      const len = selectedFolderPath.split('/').length;
      const lastFolderInPath = len > 1 ? path.split('/')[len - 1] : path;
      const parentsFolders = existingPaths?.map((path1) => {
        const len2 = path1?.split('/')?.length;
        // return path1?.split('/')[len2 - 2];
        return path1.substring(0, path1.lastIndexOf('/'));
      });
      parentsFolders?.forEach((path1) => {
        // if (`${path1}` === lastFolderInPath) {
        if (`${path1}` === selectedFolderPath) {
          canAddPath.result = false;
          cause = 'parentChild';
        }
      });
    }

    // Check : selected Folder cannot be SAME AS PREVIOUS
    if (canAddPath) {
      const lastPart = selectedFolderPath.substring(0, selectedFolderPath.lastIndexOf('/'));
      existingPaths?.forEach((sourcePath) => {
        if (sourcePath === selectedFolderPath || lastPart.includes(sourcePath)) {
          canAddPath.result = false;
          cause = 'same';
        }
      });
    }
  });
  if (parentComponent === 'source') {
    canAddPath.msg = sourceMessage[cause];
  } else {
    canAddPath.msg = targetMessage[cause];
  }
  return canAddPath;
};
