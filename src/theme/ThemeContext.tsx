import React, {
  createContext,
  useContext,
  useMemo,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';
import { useApolloClient } from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../auth/AuthContext';
import { GET_SCHOOL_BY_ID } from '../graphql/queries';
import { nasaLog } from '../../auth/nasaLogger';
import { School } from '../types/School';
import { schoolPrimaryColor } from './schoolTheme';

const MODULE_TAG = 'THEME_CONTEXT';
const DEFAULT_PRIMARY = '#3b82f6';
const DEFAULT_SECONDARY = '#ef4444';

interface ThemeContextType {
  primaryColor: string;
  secondaryColor: string;
  currentSchool: School | null;
  schools: School[];
  setCurrentSchool: (school: School) => void;
  refreshSchools: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

interface ThemeProviderProps {
  children: ReactNode;
}

const defaultTheme = {
  primaryColor: DEFAULT_PRIMARY,
  secondaryColor: DEFAULT_SECONDARY,
};

const ThemeContext = createContext<ThemeContextType>({
  ...defaultTheme,
  currentSchool: null,
  schools: [],
  setCurrentSchool: () => {},
  refreshSchools: async () => {},
  loading: false,
  error: null,
});

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const apolloClient = useApolloClient();

  const [schools, setSchools] = useState<School[]>([]);
  const [currentSchool, setCurrentSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  // Debug log to verify user context in ThemeProvider
  nasaLog('DEBUG', MODULE_TAG, 'ThemeProvider received auth context', {
    hasUser: !!user,
    userId: user?._id || 'none',
  });

  const refreshSchools = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
    return Promise.resolve();
  }, []);

  const fetchUserSchools = useCallback(async () => {
    nasaLog('INFO', MODULE_TAG, 'Starting school fetch process', {
      userId: user?._id || 'none',
      triggerCount: refreshTrigger,
    });

    setLoading(true);
    setError(null);

    try {
      if (!user) {
        nasaLog('INFO', MODULE_TAG, 'Skipping school fetch - no authenticated user', {
          userState: 'null',
        });
        setSchools([]);
        setCurrentSchool(null);
        setLoading(false);
        return;
      }

      const schoolIds = user.school_ids || [];
      const stringIds = schoolIds
        .map((id) => (typeof id === 'string' ? id : id.toString()))
        .filter((id) => id.trim() !== '');

      if (stringIds.length === 0) {
        nasaLog('WARN', MODULE_TAG, 'User has no school_ids', { userId: user._id });
        setSchools([]);
        setCurrentSchool(null);
        setLoading(false);
        return;
      }

      const { data, error: queryError } = await apolloClient.query({
        query: GET_SCHOOL_BY_ID,
        variables: { ids: stringIds },
        fetchPolicy: 'network-only',
      });

      if (queryError) {
        throw new Error(queryError.message);
      }

      const fetchedSchools = data?.getSchoolsById || [];
      setSchools(fetchedSchools);

      nasaLog('INFO', MODULE_TAG, 'Fetched schools from server', {
        schoolCount: fetchedSchools.length,
      });

      selectCurrentSchool(fetchedSchools);
    } catch (err: any) {
      nasaLog('ERROR', MODULE_TAG, 'Critical failure in school fetching process', {
        errorMessage: err.message,
      });
      setError(`Failed to load school information: ${err.message}`);
      setSchools([]);
      setCurrentSchool(null);
    } finally {
      setLoading(false);
    }
  }, [user, apolloClient, refreshTrigger]);

  // Watch for user to be defined before fetching schools
  useEffect(() => {
    if (user) {
      nasaLog('DEBUG', MODULE_TAG, 'User available, triggering school fetch');
      fetchUserSchools();
    }
  }, [user, fetchUserSchools]);

  const selectCurrentSchool = useCallback((schools: School[]) => {
    AsyncStorage.getItem('lastSelectedSchool').then((lastSchoolId) => {
      let selected: School | null = null;

      if (lastSchoolId) {
        selected = schools.find((s) => s._id === lastSchoolId) || null;
      }

      if (!selected && schools.length > 0) {
        selected = schools[0];
      }

      if (selected) {
        nasaLog('DEBUG', MODULE_TAG, 'Selected school from list', {
          schoolId: selected._id,
          name: selected.schoolName,
        });
        setCurrentSchool(selected);
        AsyncStorage.setItem('lastSelectedSchool', selected._id);
      } else {
        nasaLog('WARN', MODULE_TAG, 'No school could be selected');
        setCurrentSchool(null);
      }
    });
  }, []);

  const theme = useMemo(() => {
    if (!currentSchool) {
      nasaLog('DEBUG', MODULE_TAG, 'Using default theme - no current school selected', {
        defaultPrimary: DEFAULT_PRIMARY,
        defaultSecondary: DEFAULT_SECONDARY,
        availableSchools: schools.length,
      });
      return defaultTheme;
    }

    const primary = schoolPrimaryColor(currentSchool.theme, DEFAULT_PRIMARY);
    const secondary = DEFAULT_SECONDARY;

    nasaLog('DEBUG', MODULE_TAG, 'Calculated theme from current school', {
      schoolId: currentSchool._id,
      schoolName: currentSchool.schoolName,
      primaryColor: primary,
      secondaryColor: secondary,
      themeSource: currentSchool.theme ? 'school.theme' : 'default',
    });

    return {
      primaryColor: primary,
      secondaryColor: secondary,
    };
  }, [currentSchool, schools.length]);

  return (
    <ThemeContext.Provider
      value={{
        ...theme,
        currentSchool,
        schools,
        setCurrentSchool,
        refreshSchools,
        loading,
        error,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextType => useContext(ThemeContext);
