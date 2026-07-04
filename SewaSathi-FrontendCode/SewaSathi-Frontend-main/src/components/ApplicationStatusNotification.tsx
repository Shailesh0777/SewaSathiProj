import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { apiClient } from '../config/apiClient';
import './ApplicationStatusNotification.css';

const ApplicationStatusNotification: React.FC = () => {
  const { user, updateUserRole } = useAuth();
  const [notification, setNotification] = useState<{ show: boolean; type: 'success'|'error'; message: string }>
    ({ show: false, type: 'success', message: '' });
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!user?.id || user.userType === 'provider' || checked) return;
    const run = async () => {
      try {
        const res = await apiClient.get<Record<string, unknown>>(`/applications/user/${user.id}`);
        if (!res.success || !res.data) return;
        const app   = res.data as Record<string, unknown>;
        const appUser = app.user as Record<string, unknown> | undefined;
        const status = String(app.status ?? '');

        if (status === 'APPROVED' && appUser?.role) {
          updateUserRole(String(appUser.role));
          setNotification({ show: true, type: 'success',
            message: '🎉 Your application has been approved! You can now access the Provider Dashboard.' });
          setTimeout(() => setNotification(n => ({ ...n, show: false })), 6000);
        } else if (status === 'REJECTED') {
          setNotification({ show: true, type: 'error',
            message: `Your application was declined. Reason: ${String(app.rejectionReason ?? 'Not specified')}` });
        }
      } catch { /* silent — 404 is normal */ } finally { setChecked(true); }
    };
    run();
  }, [user?.id, checked, updateUserRole]);

  if (!notification.show) return null;

  return (
    <div className={`notification notification-${notification.type}`}>
      <div className="notification-content">
        <p>{notification.message}</p>
        <button className="notification-close" onClick={() => setNotification(n => ({ ...n, show: false }))}>✕</button>
      </div>
    </div>
  );
};

export default ApplicationStatusNotification;
