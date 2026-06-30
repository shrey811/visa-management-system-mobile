
import { refreshTokenIfNeeded } from './refreshToken';
import { notifyAuthFailure } from './sessionEvents';

export async function handleResponse(response: Response, originalRequest?: () => Promise<any>) {
  const text = await response.text();

  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    return Promise.reject({
      code: 'INVALID_JSON',
      message: 'Response was not valid JSON',
      raw: text,
    });
  }

  if (!response.ok) {
    if (response.status === 401 && originalRequest) {
      console.log('🔄 Token expired, attempting refresh...');
      const newAccessToken = await refreshTokenIfNeeded();
      if (newAccessToken) {
        return originalRequest(); // retry with new token
      }
    }

    if (response.status === 401) {
      notifyAuthFailure('TOKEN_EXPIRED');
    }

    return Promise.reject({
      code: response.status,
      message: data?.message || response.statusText,
      data,
    });
  }

  return data;
}
