import React, { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useAlert } from '../hooks/useAlert';
import { requestNotificationPermission } from '../utils/notifications';
import Alert from '../components/ui/Alert';

const Settings = () => {
  const { profile, updateProfile } = useProfile();
  const { alert, showSuccess, showError, showConfirm } = useAlert();
  const [notificationPermission, setNotificationPermission] = useState('default');

  React.useEffect(() => {
    // Check notification permission status
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const handleNotificationToggle = async () => {
    if (!profile.notifications) {
      // User wants to enable notifications
      const granted = await requestNotificationPermission();
      if (granted) {
        updateProfile({ notifications: true });
        setNotificationPermission('granted');
        await showSuccess('Notifikasi diaktifkan! Anda akan menerima pengingat deadline tugas.');
      } else {
        await showError('Izin notifikasi ditolak. Silakan aktifkan di pengaturan browser.');
      }
    } else {
      // User wants to disable notifications
      const confirmed = await showConfirm(
        'Anda tidak akan menerima pengingat deadline tugas.',
        'Nonaktifkan Notifikasi?'
      );
      if (confirmed) {
        updateProfile({ notifications: false });
        await showSuccess('Notifikasi dinonaktifkan.');
      }
    }
  };

  const testNotification = async () => {
    if (Notification.permission === 'granted') {
      new Notification('🎉 WaktuKu', {
        body: 'Notifikasi berfungsi dengan baik!',
        icon: '/WaktuKuLogo.png',
        badge: '/WaktuKuLogo.png'
      });
      await showSuccess('Notifikasi test dikirim!');
    } else {
      await showError('Izin notifikasi belum diberikan.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-20 animate-fade-in">
      <Alert
        isOpen={alert.isOpen}
        onClose={alert.onCancel}
        onConfirm={alert.onConfirm}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        confirmText={alert.confirmText}
        cancelText={alert.cancelText}
      />

      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-white">Pengaturan</h1>
          <p className="text-slate-400 mt-1">Sesuaikan preferensi aplikasi Anda</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Notifications */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 transition-all duration-300">
          <h3 className="text-lg font-semibold text-white mb-4">Notifikasi</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-700/30 rounded-xl">
              <div className="flex-1">
                <div className="text-white font-medium flex items-center gap-2">
                  <span className="text-xl">🔔</span>
                  <span>Push Notifications</span>
                </div>
                <div className="text-sm text-slate-400 mt-1">
                  Terima pengingat deadline tugas
                </div>
                {notificationPermission === 'denied' && (
                  <div className="text-xs text-red-400 mt-2 flex items-center gap-1">
                    <span>⚠️</span>
                    <span>Izin ditolak. Aktifkan di pengaturan browser.</span>
                  </div>
                )}
              </div>
              <button
                onClick={handleNotificationToggle}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:scale-105 ${
                  profile.notifications ? 'bg-blue-600' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 shadow-lg ${
                    profile.notifications ? 'translate-x-8' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {profile.notifications && notificationPermission === 'granted' && (
              <div className="space-y-3 animate-fade-in">
                <div className="text-xs text-slate-300 bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-1 mb-2 text-green-400">
                    <span>✅</span>
                    <strong>Notifikasi Aktif!</strong>
                  </div>
                  <div>Anda akan menerima pengingat:</div>
                  <ul className="mt-2 ml-4 space-y-1">
                    <li>• 24 jam sebelum deadline</li>
                    <li>• 2 jam sebelum deadline</li>
                  </ul>
                </div>
                <button
                  onClick={testNotification}
                  className="w-full bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 px-4 py-3 rounded-xl transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  <span className="font-medium">Test Notifikasi</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Privacy */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 transition-all duration-300">
          <h3 className="text-lg font-semibold text-white mb-4">Privasi & Data</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between p-3 bg-slate-700/30 rounded-lg">
              <span className="text-slate-400">Penyimpanan Data</span>
              <span className="text-white font-medium">Lokal (IndexedDB)</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-700/30 rounded-lg">
              <span className="text-slate-400">Sinkronisasi Cloud</span>
              <span className="text-slate-500">Tidak Aktif</span>
            </div>
            <div className="text-xs text-slate-400 bg-slate-500/10 border border-slate-500/20 rounded-lg p-3 leading-relaxed">
              🔒 <strong>Privasi Terjamin:</strong> Semua data disimpan secara lokal di perangkat Anda.
              Tidak ada data yang dikirim ke server eksternal.
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="text-center text-sm text-slate-500">
          WaktuKu v1.0.0
        </div>
      </div>
    </div>
  );
};

export default Settings;
