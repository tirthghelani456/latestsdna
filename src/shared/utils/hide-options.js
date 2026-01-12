export const hideOptions = (options, description, provider) => {
  // Determine the lists to hide based on projectFlowDescription and provider

  const hideForRemoteIndex = ['Filters & Policies', 'Deletes & Skips', 'Snaps, Links & Stubs', 'Performance'];
  const hideForFsToRemote = ['Deletes & Skips', 'Filters & Policies', 'Frame.IO Proxy & Workflows', 'Snaps, Links & Stubs', 'Volume Management', 'FS Intelliscan'];
  const hideForRemoteToFs = ['Deletes & Skips', 'Filters & Policies', 'Verification'];
  let hideList = [];
  let subOptionsHideList = [];

  if (description === 'Remote Source Index' && ['blackpearl', 'atempo', 'archiware'].includes(provider)) {
    hideList = hideForRemoteIndex;
  } else if (description === 'Remote Target to FS' && provider === 'blackpearl') {
    hideList = hideForRemoteToFs;
    subOptionsHideList = ['obj-retrieve-priority-enabled', 'job-option-packaging'];
  } else if (description === 'FS to Remote Target' && provider === 'blackpearl') {
    hideList = hideForFsToRemote;
    subOptionsHideList = ['job-option-bandwidth-enabled', 'job-option-packaging'];
  }

  return options.map((e) => {
    if (hideList.includes(e?.name)) {
      return { ...e, visible: 'false' };
    }
    if (e?.name === 'Performance') {
      return {
        ...e,
        subOptions: e?.subOptions?.map((option) => (subOptionsHideList.includes(option?.key) && option?.subdisplay === '1'
          ? { ...option, visible: 'false' }
          : option)),
      };
    }
    return e;
  }).filter(Boolean);
};
