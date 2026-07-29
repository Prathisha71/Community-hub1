import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/theme';

// Placeholder screens for now
import DiscussionsList from '../screens/member/DiscussionsList';
import CreateDiscussion from '../screens/member/CreateDiscussion';
import DiscussionDetails from '../screens/member/DiscussionDetails';
import OffersList from '../screens/member/OffersList';
import CreateOffer from '../screens/member/CreateOffer';
import OfferDetails from '../screens/member/OfferDetails';
import PollsList from '../screens/member/PollsList';
import AnnouncementsList from '../screens/member/AnnouncementsList';

import EventsList from '../screens/member/events/EventsList';
import EventDetails from '../screens/member/events/EventDetails';
import EventQRCode from '../screens/member/events/EventQRCode';
import CreateEditEvent from '../screens/admin/events/CreateEditEvent';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const DiscussionsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DiscussionsList" component={DiscussionsList} />
    <Stack.Screen name="CreateDiscussion" component={CreateDiscussion} />
    <Stack.Screen name="DiscussionDetails" component={DiscussionDetails} />
  </Stack.Navigator>
);

const OffersStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="OffersList" component={OffersList} />
    <Stack.Screen name="CreateOffer" component={CreateOffer} />
    <Stack.Screen name="OfferDetails" component={OfferDetails} />
  </Stack.Navigator>
);

const EventsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="EventsList" component={EventsList} />
    <Stack.Screen name="EventDetails" component={EventDetails} />
    <Stack.Screen name="EventQRCode" component={EventQRCode} />
    <Stack.Screen name="CreateEditEvent" component={CreateEditEvent} />
  </Stack.Navigator>
);

import { useTheme } from '../theme/theme';

export default function CommunityFeedNavigator({ route }) {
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
        name="Discussions" 
        component={DiscussionsStack} 
        options={{ tabBarIcon: ({ color }) => <Feather name="message-square" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Offers" 
        component={OffersStack} 
        options={{ tabBarIcon: ({ color }) => <Feather name="tag" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Events" 
        component={EventsStack} 
        options={{ tabBarIcon: ({ color }) => <Feather name="calendar" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Polls" 
        component={PollsList} 
        options={{ tabBarIcon: ({ color }) => <Feather name="bar-chart-2" size={24} color={color} /> }}
      />
      <Tab.Screen 
        name="Announcements" 
        component={AnnouncementsList} 
        options={{ tabBarIcon: ({ color }) => <Feather name="bell" size={24} color={color} /> }}
      />
    </Tab.Navigator>
  );
}
