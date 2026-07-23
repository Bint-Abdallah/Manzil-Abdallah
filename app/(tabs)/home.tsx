import { Redirect } from 'expo-router';
import React from 'react';

// This tab is never actually shown — pressing it is intercepted in the
// tabs layout to just go back to the Home stack screen. The redirect here
// is only a fallback in case this route is reached some other way.
export default function TabHomeRedirect() {
  return <Redirect href="/screens/HomeScreens" />;
}
