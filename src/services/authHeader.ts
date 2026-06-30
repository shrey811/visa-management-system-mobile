import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../globalConstants/rootConstants';

export async function authHeader(jsonType = true) {
  const accessToken = await AsyncStorage.getItem(`${STORAGE_KEY}_ACCESS`);

  const headers: any = {};
  if (jsonType) headers['Content-Type'] = 'application/json';
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;

  return headers;
}
