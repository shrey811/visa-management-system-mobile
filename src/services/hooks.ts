// src/navigation/hooks.ts
// hooks/useAuthNavigation.ts
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList, AuthStackParamList } from './types';


export const useAuthNavigation = () =>
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

export const useAppNavigation = () =>
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
