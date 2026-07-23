import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import Index from './screens/index'; // ta page de départ

const Stack = createNativeStackNavigator();

export default function App() {
  React.useEffect(() => {
    // Initialize notifications
    const initNotifications = async () => {
      try {
        const { notificationService } = await import('../services/NotificationService');
        await notificationService.configure();
        await notificationService.requestPermissions();
      } catch (e) {
        console.error("Error initializing notifications", e);
      }
    };
    initNotifications();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Index">
        <Stack.Screen name="Index" component={Index} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
