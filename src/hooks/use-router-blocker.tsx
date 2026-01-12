import { useEffect, useRef, useState } from 'react';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import history from 'src/history';

interface IuseRouterBlocker {
  when?: boolean,
  title?: string,
  message?: string,
}

export const useRouterBlocker = (props: IuseRouterBlocker): any => {
  const { when, title = 'Warning', message = 'There are some unsaved changes. Are you sure want to leave this page?' } = props;

  const [showPrompt, setShowPrompt] = useState(false);
  const [currentPath, setCurrentPath] = useState('');

  const unblockRef = useRef<any>(null);

  const handleShowModal = () => {
    setShowPrompt(true);
  };

  const onCancel = () => {
    setShowPrompt(false);
  };

  useEffect(() => {
    if (when) {
      unblockRef.current = history.block((tx) => {
        setCurrentPath(tx.location.pathname);
        handleShowModal();
        return false;
      });
    }

    return () => {
      if (unblockRef?.current) {
        unblockRef?.current();
      }
    };
  }, [when]);

  const handleConfirm = () => {
    if (unblockRef) {
      unblockRef?.current();
    }
    setShowPrompt(false);
    history.push(currentPath);
  };

  return () => (
    <ConfirmationDialog
      title={title}
      message={message}
      onCancel={onCancel}
      onConfirm={handleConfirm}
      open={showPrompt}
      cancelText="No"
      confirmText="Yes"
      cancelBtnColor="error"
      cancelVariant="contained"
      confirmBtncolor="success"
      confirmVariant="contained"
      variant="warning"
    />
  );
};
