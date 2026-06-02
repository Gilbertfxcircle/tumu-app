import React, { createContext, useState, useEffect, useCallback } from 'react';
import type { School } from '../types';
import installationService from '../services/installation.service';

interface SchoolContextType {
  school: School | null;
  academicYear: string;
  currentTerm: number;
  isInstalled: boolean;
  isLoading: boolean;
  refreshSchool: () => Promise<void>;
}

export const SchoolContext = createContext<SchoolContextType>({
  school: null,
  academicYear: '',
  currentTerm: 1,
  isInstalled: false,
  isLoading: true,
  refreshSchool: async () => {},
});

interface SchoolProviderProps {
  children: React.ReactNode;
}

export const SchoolProvider: React.FC<SchoolProviderProps> = ({ children }) => {
  const [school, setSchool] = useState<School | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkInstallation = useCallback(async () => {
    try {
      const status = await installationService.checkInstallation();
      setIsInstalled(status.installed);
      if (status.installed && status.school_name) {
        setSchool((prev) => prev ? prev : { ...prev!, name: status.school_name! });
      }
    } catch {
      setIsInstalled(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkInstallation();
  }, [checkInstallation]);

  const refreshSchool = useCallback(async () => {
    await checkInstallation();
  }, [checkInstallation]);

  const academicYear = school
    ? `${school.academicYearStart} - ${school.academicYearEnd}`
    : '';

  const currentTerm = 1;

  return (
    <SchoolContext.Provider
      value={{ school, academicYear, currentTerm, isInstalled, isLoading, refreshSchool }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export default SchoolProvider;
