import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../theme/theme';

import AdminDashboard from '../screens/admin/AdminDashboard';
import AdminProfile from '../screens/admin/AdminProfile';
import CommunitiesList from '../screens/admin/CommunitiesList';
import ManageCommunity from '../screens/admin/ManageCommunity';
import MembersList from '../screens/admin/MembersList';
import MemberProfile from '../screens/admin/MemberProfile';
import ApprovalsScreen from '../screens/admin/ApprovalsScreen';
import NotificationsScreen from '../screens/admin/NotificationsScreen';

import EngagementDashboard from '../screens/admin/engagement/EngagementDashboard';
import AdminDiscussionsList from '../screens/admin/engagement/AdminDiscussionsList';
import AdminPollsList from '../screens/admin/engagement/AdminPollsList';
import CreatePoll from '../screens/admin/engagement/CreatePoll';
import AdminAnnouncementsList from '../screens/admin/engagement/AdminAnnouncementsList';
import CreateAnnouncement from '../screens/admin/engagement/CreateAnnouncement';

import AdminEventsList from '../screens/admin/events/AdminEventsList';
import CreateEditEvent from '../screens/admin/events/CreateEditEvent';
import ManageEvent from '../screens/admin/events/ManageEvent';
import ScanQR from '../screens/admin/events/ScanQR';
import ModerationDashboard from '../screens/admin/ModerationDashboard';

import GlobalSearch from '../screens/shared/GlobalSearch';
import NotificationCenter from '../screens/shared/NotificationCenter';
import SettingsScreen from '../screens/shared/SettingsScreen';
import CalendarScreen from '../screens/shared/CalendarScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DashboardHome" component={AdminDashboard} />
    <Stack.Screen name="Notifications" component={NotificationCenter} />
    <Stack.Screen name="AdminProfile" component={AdminProfile} />
    <Stack.Screen name="GlobalSearch" component={GlobalSearch} />
    <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
    <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
    <Stack.Screen name="ModerationDashboard" component={ModerationDashboard} />
  </Stack.Navigator>
);

const CommunitiesStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CommunitiesList" component={CommunitiesList} />
    <Stack.Screen name="ManageCommunity" component={ManageCommunity} />
    <Stack.Screen name="AdminEventsList" component={AdminEventsList} />
    <Stack.Screen name="CreateEditEvent" component={CreateEditEvent} />
    <Stack.Screen name="ManageEvent" component={ManageEvent} />
    <Stack.Screen name="ScanQR" component={ScanQR} />
  </Stack.Navigator>
);

const MembersStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MembersList" component={MembersList} />
    <Stack.Screen name="MemberProfile" component={MemberProfile} />
  </Stack.Navigator>
);

const EngagementStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="EngagementDashboard" component={EngagementDashboard} />
    <Stack.Screen name="AdminDiscussionsList" component={AdminDiscussionsList} />
    <Stack.Screen name="AdminPollsList" component={AdminPollsList} />
    <Stack.Screen name="CreatePoll" component={CreatePoll} />
    <Stack.Screen name="AdminAnnouncementsList" component={AdminAnnouncementsList} />
    <Stack.Screen name="CreateAnnouncement" component={CreateAnnouncement} />
  </Stack.Navigator>
);

import { useTheme } from '../theme/theme';

export const AdminNavigator = () => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        }
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardStack} 
        options={{ tabBarIcon: () => null }}
      />
      <Tab.Screen 
        name="Communities" 
        component={CommunitiesStack} 
        options={{ tabBarIcon: () => null }}
      />
      <Tab.Screen 
        name="Members" 
        component={MembersStack} 
        options={{ tabBarIcon: () => null }}
      />
      <Tab.Screen 
        name="Approvals" 
        component={ApprovalsScreen} 
        options={{ tabBarIcon: () => null }}
      />
      <Tab.Screen 
        name="Engagement" 
        component={EngagementStack} 
        options={{ tabBarIcon: () => null }}
      />
    </Tab.Navigator>
  );
};
