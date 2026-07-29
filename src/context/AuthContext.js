import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDB } from '../database/db';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLoginState();
  }, []);

  const checkLoginState = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loginAdmin = async (email, password) => {
    try {
      const cleanEmail = email ? email.trim().toLowerCase() : '';
      const cleanPassword = password ? password.trim() : '';
      const db = getDB();
      const result = await db.getAllAsync(`SELECT * FROM Admin WHERE email = ? AND password = ?`, [cleanEmail, cleanPassword]);
      if (result.length > 0) {
        const userData = { ...result[0], role: 'admin' };
        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, message: 'Invalid credentials' };
    } catch (e) {
      console.error(e);
      return { success: false, message: 'Database error' };
    }
  };

  const loginMember = async (phone, password) => {
    try {
      const cleanPhone = phone ? phone.trim() : '';
      const cleanPassword = password ? password.trim() : '';
      const db = getDB();
      const result = await db.getAllAsync(`SELECT * FROM Members WHERE phone = ? AND password = ?`, [cleanPhone, cleanPassword]);
      if (result.length > 0) {
        const member = result[0];
        if (member.status === 'Pending') {
          return { success: false, message: 'Waiting for administrator approval.' };
        }
        if (member.status === 'Rejected') {
          return { success: false, message: 'Registration rejected. Contact administrator.' };
        }
        if (member.status === 'Suspended') {
          return { success: false, message: 'Account suspended.' };
        }
        
        const userData = { ...member, role: 'member' };
        setUser(userData);
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, message: 'Invalid phone number or password.' };
    } catch (e) {
      console.error(e);
      return { success: false, message: 'Database error' };
    }
  };

  const registerMember = async (memberData) => {
    try {
      const db = getDB();
      const { fullName, phone, companyName, communityId, referencePhone, password, photo } = memberData;
      
      const checkResult = await db.getAllAsync(`SELECT * FROM Members WHERE phone = ?`, [phone]);
      if (checkResult.length > 0) {
        return { success: false, message: 'Phone number already registered.' };
      }

      await db.runAsync(
        `INSERT INTO Members (photo, fullName, phone, companyName, communityId, referencePhone, password, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [photo || '', fullName, phone, companyName, communityId, referencePhone, password]
      );
      
      return { success: true };
    } catch(e) {
      console.error(e);
      return { success: false, message: 'Registration failed.' };
    }
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('user');
  };

  const updateUser = async (newData) => {
    const updated = { ...user, ...newData };
    setUser(updated);
    await AsyncStorage.setItem('user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginAdmin, loginMember, registerMember, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
