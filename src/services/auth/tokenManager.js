// utils/tokenManager.js
import * as SecureStore from 'expo-secure-store';

export const saveToken = async (token) => {
  try {
    await SecureStore.setItemAsync('jwt', token);
  } catch (err) {
    console.error('Failed to save token', err);
  }
};

export const getToken = async () => {
  try {
    return await SecureStore.getItemAsync('jwt');
  } catch (err) {
    console.error('Failed to get token', err);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await SecureStore.deleteItemAsync('jwt');
  } catch (err) {
    console.error('Failed to remove token', err);
  }
};
