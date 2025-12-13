import React, { useState } from 'react';
import { useProfile } from '../hooks/useProfile';
import WaktuKuLogo from '../assets/WaktuKuLogo.png';

const Onboarding = ({ onComplete }) => {
  const { updateProfile } = useProfile();
  const [name, setName] = useState('');
  const [step, setStep] = useState(1);

  const handleStart = () => {
    if (name.trim()) {
      updateProfile({
        name: name.trim(),
        onboardingCompleted: true,
        createdAt: new Date().toISOString()
      });
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {step === 1 ? (
          /* Welcome Step */
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center mb-8">
              <img src={WaktuKuLogo} alt="WaktuKu" className="w-20 h-20 object-contain" />
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl font-bold text-white">WaktuKu</h1>
              <p className="text-lg text-slate-300">Manajemen Tugas Sederhana</p>
            </div>

            <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Kelola Tugas</div>
                  <div className="text-sm text-slate-400">Atur dan pantau semua tugas Anda dengan mudah</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"/>
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Tracking Deadline</div>
                  <div className="text-sm text-slate-400">Jangan lewatkan deadline penting Anda</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-4 h-4 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/>
                  </svg>
                </div>
                <div className="text-left">
                  <div className="text-white font-medium">Statistik Produktivitas</div>
                  <div className="text-sm text-slate-400">Lihat progress dan pencapaian Anda</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 rounded-xl transition-all duration-300 hover:scale-105"
            >
              Mulai Sekarang
            </button>

            <p className="text-xs text-slate-500">
              Data disimpan lokal di perangkat Anda. Tidak perlu login atau registrasi.
            </p>
          </div>
        ) : (
          /* Name Input Step */
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-3">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white">Siapa nama Anda?</h2>
              <p className="text-slate-400">Kami akan menggunakan ini untuk mempersonalisasi pengalaman Anda</p>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
                  Nama Lengkap
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && handleStart()}
                />
              </div>

              <button
                onClick={handleStart}
                disabled={!name.trim()}
                className={`w-full font-medium py-4 rounded-xl transition-all duration-300 ${
                  name.trim()
                    ? 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
                    : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                }`}
              >
                Lanjutkan
              </button>

              <button
                onClick={() => setStep(1)}
                className="w-full text-slate-400 hover:text-white py-2 transition-colors"
              >
                Kembali
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
