// import React, { useEffect, useState } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import { NavigationContainer } from '@react-navigation/native';
// import { ActivityIndicator, View } from 'react-native';
// import AuthNavigator from './AuthNavigator';

// const AuthNavigatorWrapper = () => {
//     const [initialRoute, setInitialRoute] = useState<string | null>(null);

//     useEffect(() => {
//         const checkFirstLaunch = async () => {
//             try {
//                 const hasLaunched = await AsyncStorage.getItem('hasLaunched');
//                 if (hasLaunched === null) {
//                     await AsyncStorage.setItem('hasLaunched', 'true');
//                     setInitialRoute('Language');
//                 } else {
//                     setInitialRoute('Login');
//                 }
//             } catch (error) {
//                 console.log('Error checking app launch status:', error);
//                 setInitialRoute('Login');
//             }
//         };

//         checkFirstLaunch();
//     }, []);

//     if (!initialRoute) {
//         // Show loading spinner while checking
//         return (
//             <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//                 <ActivityIndicator size="large" />
//             </View>
//         );
//     }

//     return (
//         <NavigationContainer>
//             <AuthNavigator initialRouteName={initialRoute} />
//         </NavigationContainer>
//     );
// };

// export default AuthNavigatorWrapper;
