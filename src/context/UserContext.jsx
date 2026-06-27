import { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [trustedContacts, setTrustedContacts] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('safeHavenUser');
    const contacts = localStorage.getItem('safeHavenContacts');
    if (saved) setUser(JSON.parse(saved));
    if (contacts) setTrustedContacts(JSON.parse(contacts));
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('safeHavenUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('safeHavenUser');
  };

  const saveContacts = (contacts) => {
    setTrustedContacts(contacts);
    localStorage.setItem('safeHavenContacts', JSON.stringify(contacts));
  };

  return (
    <UserContext.Provider value={{ user, login, logout, trustedContacts, saveContacts }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
