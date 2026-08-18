import React, { useState } from 'react';
import { User, Building2 } from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [workerName, setWorkerName] = useState('Abdul Diaz');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerName.trim()) return;
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('warehouseDemoWorker', workerName.trim());
    onLoginSuccess?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      <div className="w-full max-w-md mobile-page bg-white  rounded-sm border border-slate-200">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-slate-800 text-white rounded-sm flex items-center justify-center mb-4">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="page-title text-slate-900 tracking-tight">AdaptHealth</h1>
          <p className="text-sm text-slate-500 mt-1 font-semibold">Warehouse Operations Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 block mb-1">
              Demo Worker
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                value={workerName}
                onChange={(e) => setWorkerName(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-slate-300   focus:outline-none focus:ring-1 focus:ring-slate-800 focus:border-slate-800 sm:text-sm  text-slate-900"
                placeholder="Worker name"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent   text-sm font-medium text-white bg-blue-600 blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-colors"
          >
            Enter Local Demo
          </button>
        </form>
      </div>
    </div>
  );
};
