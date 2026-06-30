import AsyncStorage from "@react-native-async-storage/async-storage";
import { rootConstants, STORAGE_KEY } from "../globalConstants/rootConstants";

export async function refreshTokenIfNeeded() {
    const refreshToken = await AsyncStorage.getItem(`${STORAGE_KEY}_REFRESH`);
    if (!refreshToken) return null;

    try {
        const response = await fetch(`${rootConstants.REFERESH_TOKEN}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
        });

        if (response.ok) {
            const { accessToken, refreshToken: newRefreshToken } = await response.json();
            await AsyncStorage.setItem(`${STORAGE_KEY}_ACCESS`, accessToken);
            await AsyncStorage.setItem(`${STORAGE_KEY}_REFRESH`, newRefreshToken);
            return accessToken;
        } else {
            console.warn("Refresh failed", await response.text());
            await AsyncStorage.multiRemove([
                `${STORAGE_KEY}_ACCESS`,
                `${STORAGE_KEY}_REFRESH`,
            ]);
            return null;
        }
    } catch (e) {
        console.error("Refresh error", e);
        return null;
    }
}
