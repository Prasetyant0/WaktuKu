/**
 * useAlert Hook - Custom Alert Management
 * Untuk menggantikan window.confirm dan window.alert
 */

import { useState } from 'react';

export const useAlert = () => {
  const [alert, setAlert] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'confirm',
    confirmText: 'Ya, Lanjutkan',
    cancelText: 'Batal',
    onConfirm: null,
    onCancel: null
  });

  const showAlert = ({
    title = 'Konfirmasi',
    message = 'Apakah Anda yakin?',
    type = 'confirm',
    confirmText = 'Ya, Lanjutkan',
    cancelText = 'Batal'
  }) => {
    return new Promise((resolve) => {
      setAlert({
        isOpen: true,
        title,
        message,
        type,
        confirmText,
        cancelText,
        onConfirm: () => {
          setAlert(prev => ({ ...prev, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          setAlert(prev => ({ ...prev, isOpen: false }));
          resolve(false);
        }
      });
    });
  };

  const showConfirm = (message, title = 'Konfirmasi') => {
    return showAlert({
      title,
      message,
      type: 'confirm',
      confirmText: 'Ya, Lanjutkan',
      cancelText: 'Batal'
    });
  };

  const showSuccess = (message, title = 'Berhasil') => {
    return showAlert({
      title,
      message,
      type: 'success',
      confirmText: 'OK'
    });
  };

  const showError = (message, title = 'Error') => {
    return showAlert({
      title,
      message,
      type: 'error',
      confirmText: 'OK'
    });
  };

  const showWarning = (message, title = 'Peringatan') => {
    return showAlert({
      title,
      message,
      type: 'warning',
      confirmText: 'Mengerti'
    });
  };

  const hideAlert = () => {
    setAlert(prev => ({ ...prev, isOpen: false }));
  };

  return {
    alert,
    showAlert,
    showConfirm,
    showSuccess,
    showError,
    showWarning,
    hideAlert
  };
};
