import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CameraScreen from './src/screens/CameraScreen';
import PhotoListScreen from './src/screens/PhotoListScreen';
import EditPhotoScreen from './src/screens/EditPhotoScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="PhotoList">
        <Stack.Screen name="PhotoList" component={PhotoListScreen} />
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="EditPhoto" component={EditPhotoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
