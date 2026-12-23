import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { adminAuth } from '../../lib/adminApi';

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState('checking'); // checking | ok | no
  const [admin, setAdmin] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    const token = adminAuth.token.get();
    if (!token) {
      setState('no');
      return;
    }
    adminAuth
      .me()
      .then((data) => {
        if (!cancelled) {
          setAdmin(data.admin);
          setState('ok');
        }
      })
      .catch(() => {
        if (!cancelled) setState('no');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === 'checking') {
    return (
      <div className="admin-loading-screen">
        <div className="admin-spinner" />
        <p>Verifying session…</p>
      </div>
    );
  }

  if (state === 'no') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return React.cloneElement(children, { admin });
}