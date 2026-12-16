import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-indigo-700">Hello, {user.name}</h1>
        <button onClick={handleLogout} className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
          Logout
        </button>
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      {stats && (
        <pre className="mt-6 rounded-lg bg-gray-100 p-4 text-sm overflow-auto">
          {JSON.stringify({ total: stats.total, byStatus: stats.byStatus }, null, 2)}
        </pre>
      )}
    </div>
  );
}