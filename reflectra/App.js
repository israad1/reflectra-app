import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './screens/HomeScreen';
import JournalScreen from './screens/JournalScreen';
import WhatIfScreen from './screens/WhatIfScreen';
import WrappedScreen from './screens/WrappedScreen';
import JournalHistoryScreen from './screens/JournalHistoryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Journal" component={JournalScreen} />
        <Stack.Screen name="What If" component={WhatIfScreen} />
        <Stack.Screen name="Wrapped" component={WrappedScreen} />
        <Stack.Screen name="History" component={JournalHistoryScreen} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
