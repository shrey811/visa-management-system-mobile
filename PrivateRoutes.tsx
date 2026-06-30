// src/navigation/PrivateRoutes.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { authHeader } from './src/services/authHeader';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const PrivateRoutes = () => {
  const headers = authHeader();
  const isAuthenticated = 'Authorization' in headers;

  return (
    <Stack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <View style={styles.center}>
          <Text style={styles.text}>Dashboard</Text>
        </View>
      ) : (
        <Stack.Screen
          name="RedirectToLogin"
          component={() => null} // No UI shown
          listeners={({ navigation }) => ({
            focus: () => navigation.replace('Login'),
          })}
        />
      )}
    </Stack.Navigator>
  );
};

export default PrivateRoutes;

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
