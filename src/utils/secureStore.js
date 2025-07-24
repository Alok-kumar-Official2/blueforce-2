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

// Generic storage functions for other data
export async function setItem(key, value) {
  try {
    const jsonValue = JSON.stringify(value);
    await SecureStore.setItemAsync(key, jsonValue);
  } catch (error) {
    console.error('Error storing data:', error);
  }
}

export async function getItem(key) {
  try {
    const jsonValue = await SecureStore.getItemAsync(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error('Error retrieving data:', error);
    return null;
  }
}

export async function removeItem(key) {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error('Error removing data:', error);
  }
}

