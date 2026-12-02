import { useState } from 'react';
import { AuthContext, useData } from './useAppContexts';

export function AuthProvider({ children }) {
  const { users, updateUserSection } = useData();
  const [role, setRole] = useState('citizen');
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const activeUser =
    role === 'staff' ? users?.staff || null : users?.citizen || null;

  const loginAs = (nextRole) => {
    setRole(nextRole === 'staff' ? 'staff' : 'citizen');
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const updateProfile = (targetRole, updates) => {
    updateUserSection(targetRole, updates);
  };

  return (
    <AuthContext.Provider
      value={{
        role,
        setRole,
        isAuthenticated,
        activeUser,
        citizenProfile: users?.citizen || null,
        staffProfile: users?.staff || null,
        staffOfficers: users?.staffOfficers || [],
        loginAs,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
