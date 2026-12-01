import React from 'react';
import { View, Text, Button } from 'react-native';

export default function HomeScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24 }}>Welcome to Reflectra 🌿</Text>
      <Button title="Go to Journal" onPress={() => navigation.navigate('Journal')} />
      <Button title="View History" onPress={() => navigation.navigate('History')} />

    </View>
  );
}
