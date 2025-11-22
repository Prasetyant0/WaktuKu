import React from 'react';
import Layout from './components/layout/Layout';
import './index.css';

function App() {
  return (
    <Layout>
      <div className="text-center py-8">
        <h1 className="text-4xl font-bold text-primary-600 mb-4">
          🕒 WaktuKu
        </h1>
        <p className="text-neutral-600 text-lg mb-8">
          Kelola waktumu, raih produktivitas
        </p>

        {/* Test Tailwind colors */}
        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
          <div className="bg-primary-50 p-4 rounded-lg border border-primary-100">
            <p className="text-primary-700 text-sm">Background</p>
          </div>
          <div className="bg-primary-500 p-4 rounded-lg">
            <p className="text-white text-sm">Primary</p>
          </div>
          <div className="bg-neutral-100 p-4 rounded-lg">
            <p className="text-neutral-700 text-sm">Netral</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default App;
