import React, { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import { useTasks } from '../hooks/useTasks';
import { useAlert } from '../hooks/useAlert';
import Alert from '../components/ui/Alert';
import { clearAllTasks, getAllTasks } from '../data/db';

const Profile = () => {
  const { profile, updateProfile } = useProfile();
  const { tasks } = useTasks();
  const { alert, showConfirm, showSuccess, showError } = useAlert();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handleSaveName = async () => {
    if (name.trim()) {
      updateProfile({ name: name.trim() });
      setIsEditing(false);
      await showSuccess('Nama berhasil diperbarui!');
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      await showError('Ukuran foto maksimal 2MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      await showError('File harus berupa gambar');
      return;
    }

    setUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfile({ avatar: reader.result });
        setUploadingPhoto(false);
        showSuccess('Foto profil berhasil diperbarui!');
      };
      reader.onerror = () => {
        setUploadingPhoto(false);
        showError('Gagal memuat foto');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setUploadingPhoto(false);
      await showError('Gagal mengupload foto');
    }
  };

  const handleRemovePhoto = async () => {
    const confirmed = await showConfirm(
      'Foto profil akan dihapus',
      'Hapus Foto?'
    );
    if (confirmed) {
      updateProfile({ avatar: null });
      await showSuccess('Foto profil berhasil dihapus!');
    }
  };

  const handleExportData = async () => {
    const confirmed = await showConfirm(
      'Ekspor data akan mengunduh file JSON berisi semua tugas dan profil Anda. File ini bisa digunakan sebagai backup atau dipindahkan ke perangkat lain.',
      'Ekspor Data?'
    );

    if (!confirmed) return;

    try {
      const allTasks = await getAllTasks();
      const data = {
        profile,
        tasks: allTasks,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `waktuku-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      await showSuccess('Data berhasil diekspor!');
    } catch (error) {
      console.error('Export error:', error);
      await showError('Gagal mengekspor data.');
    }
  };

  const handleClearAllData = async () => {
    const confirmed = await showConfirm(
      'Semua tugas akan dihapus permanen. Tindakan ini tidak dapat dibatalkan!',
      'Hapus Semua Data?'
    );

    if (confirmed) {
      try {
        await clearAllTasks();
        await showSuccess('Semua data berhasil dihapus!');
        window.location.reload();
      } catch (error) {
        console.error('Clear data error:', error);
        await showError('Gagal menghapus data.');
      }
    }
  };

  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-white">Profil</h1>
          <p className="text-slate-400 mt-1">Kelola akun dan preferensi Anda</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Profile Card */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-4 sm:p-6 hover:bg-slate-800/40 transition-all duration-300">
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            {/* Avatar with Upload */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative group">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-24 h-24 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-slate-600 transition-all duration-300"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl sm:text-2xl font-bold transition-all duration-300">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}

                {/* Photo Upload Overlay */}
                <label className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer flex items-center justify-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                  {uploadingPhoto ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </label>

                {/* Remove Photo Button */}
                {profile.avatar && (
                  <button
                    onClick={handleRemovePhoto}
                    className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg"
                    title="Hapus foto"
                  >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Upload Button - More Discoverable */}
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploadingPhoto}
                />
                <div className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors duration-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{profile.avatar ? 'Ganti Foto' : 'Upload Foto'}</span>
                </div>
              </label>
            </div>

            {/* Name */}
            <div className="flex-1 w-full sm:w-auto text-center sm:text-left">
              {isEditing ? (
                <div className="flex flex-col sm:flex-row gap-2 animate-fade-in">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                    placeholder="Nama Anda"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <div className="flex gap-2 justify-center sm:justify-start">
                    <button
                      onClick={handleSaveName}
                      className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
                    >
                      Simpan
                    </button>
                    <button
                      onClick={() => {
                        setName(profile.name);
                        setIsEditing(false);
                      }}
                      className="flex-1 sm:flex-none bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-semibold text-white">{profile.name}</h2>
                  <button
                    onClick={() => {
                      setName(profile.name);
                      setIsEditing(true);
                    }}
                    className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 mt-1 transition-colors duration-300"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    <span>Edit Nama</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700/50">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{tasks.length}</div>
              <div className="text-xs text-slate-400 mt-1">Total Tugas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-400">{completedTasks}</div>
              <div className="text-xs text-slate-400 mt-1">Selesai</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{completionRate}%</div>
              <div className="text-xs text-slate-400 mt-1">Progress</div>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 transition-all duration-300">
          <h3 className="text-lg font-semibold text-white mb-4">Manajemen Data</h3>
          <div className="space-y-3">
            <button
              onClick={handleExportData}
              className="w-full bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 text-white px-4 py-3 rounded-xl transition-all duration-300 flex items-center justify-between group hover:scale-105"
            >
              <span>Ekspor Data</span>
              <svg className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>

            <button
              onClick={handleClearAllData}
              className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl transition-all duration-300 flex items-center justify-between group hover:scale-105"
            >
              <span>Hapus Semua Data</span>
              <svg className="w-5 h-5 text-red-400 group-hover:text-red-300 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* About */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 transition-all duration-300">
          <h3 className="text-lg font-semibold text-white mb-4">Tentang Aplikasi</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Nama Aplikasi</span>
              <span className="text-white font-medium">WaktuKu</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Versi</span>
              <span className="text-white font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Developer</span>
              <span className="text-white font-medium">Prasetyant0</span>
            </div>
            <div className="pt-3 border-t border-slate-700/50">
              <p className="text-slate-400 text-xs leading-relaxed">
                WaktuKu adalah aplikasi manajemen tugas yang membantu Anda mengorganisir dan melacak produktivitas dengan mudah.
              </p>
            </div>
          </div>
        </div>

        {/* Member Since */}
        <div className="text-center text-sm text-slate-500">
          Bergabung sejak {new Date(profile.createdAt).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      </div>

      {/* Alert Component */}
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
    </div>
  );
};

export default Profile;
