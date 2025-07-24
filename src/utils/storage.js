import * as SecureStore from 'expo-secure-store';

export async function saveToken(token) {
  await SecureStore.setItemAsync('jwt', token); // Store as plain string
}

export async function getToken() {
  return await SecureStore.getItemAsync('jwt'); // No JSON.parse
}

export async function removeToken() {
  await SecureStore.deleteItemAsync('jwt');
}

