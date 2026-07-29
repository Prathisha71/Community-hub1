import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { LoadingScreen } from '../components';

import SplashScreen from '../screens/SplashScreen';
import AdminLogin from '../screens/auth/AdminLogin';
import MemberLogin from '../screens/auth/MemberLogin';
import MemberRegistration from '../screens/auth/MemberRegistration';
import RegistrationSuccess from '../screens/auth/RegistrationSuccess';
import CheckStatus from '../screens/auth/CheckStatus';
import MemberDashboard from '../screens/member/MemberDashboard';
import CommunityPortal from '../screens/member/CommunityPortal';
import CommunityFeedNavigator from './CommunityFeedNavigator';

import MyProfile from '../screens/member/MyProfile';
import SettingsScreen from '../screens/shared/SettingsScreen';
import CalendarScreen from '../screens/shared/CalendarScreen';
import NotificationCenter from '../screens/shared/NotificationCenter';
import GlobalSearch from '../screens/shared/GlobalSearch';

import { AdminNavigator } from './AdminNavigator';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        // Auth Stack
        <>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="MemberLogin" component={MemberLogin} />
          <Stack.Screen name="AdminLogin" component={AdminLogin} />
          <Stack.Screen name="MemberRegistration" component={MemberRegistration} />
          <Stack.Screen name="RegistrationSuccess" component={RegistrationSuccess} />
          <Stack.Screen name="CheckStatus" component={CheckStatus} />
        </>
      ) : user.role === 'admin' ? (
        // Admin Stack
        <>
          <Stack.Screen name="AdminRoot" component={AdminNavigator} />
        </>
      ) : (
        // Member Stack
        <>
          <Stack.Screen name="MemberDashboard" component={MemberDashboard} />
          <Stack.Screen name="CommunityPortal" component={CommunityPortal} />
          <Stack.Screen name="CommunityFeed" component={CommunityFeedNavigator} />
          <Stack.Screen name="MyProfile" component={MyProfile} />
          <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
          <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
          <Stack.Screen name="Notifications" component={NotificationCenter} />
          <Stack.Screen name="GlobalSearch" component={GlobalSearch} />
        </>
      )}
    </Stack.Navigator>
  );
};

