import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSchool } from '../hooks/useSchool';
import LoadingSpinner from '../components/common/LoadingSpinner';

interface InstallGuardProps {
  children?: React.ReactNode;
}

const InstallGuard: React.FC<InstallGuardProps> = ({ children }) => {
  const { isInstalled, isLoading } = useSchool();

  if (isLoading) {
    return <LoadingSpinner message="Checking installation status..." />;
  }

  if (!isInstalled) {
    return <Navigate to="/install" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default InstallGuard;
