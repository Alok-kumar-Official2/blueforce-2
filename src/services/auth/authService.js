import { storeToken } from '../../utils/auth';
import API from '../api/client'; // Your axios instance

export const loginWithGoogle = async (idToken) => {
  try {
    const res = await API.post('/auth/google', { idToken }); // Your backend route
    const { token } = res.data;

    await storeToken(token);
    return token;
  } catch (err) {
    console.error('Error logging in with Google:', err);
    return null;
  }
};
