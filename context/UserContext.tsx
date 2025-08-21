import React, { createContext, useContext, useState } from 'react';

type UserInfo = {
  name: string;
  email: string;
  setName: (name: string) => void;
  setEmail: (email: string) => void;
};

const UserContext = createContext<UserInfo | null>(null);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [name, setName] = useState('Nguyễn Công Minh Đức');
  const [email, setEmail] = useState('duc84ng@gmail.com');

  return (
    <UserContext.Provider value={{ name, email, setName, setEmail }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within UserProvider');
  return context;
};
