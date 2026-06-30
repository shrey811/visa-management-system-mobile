import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { rootConstants, STORAGE_KEY } from '../../globalConstants/rootConstants';

const ImageUpload = ({ value, onChange, label, theme }) => {
    const [uploading, setUploading] = useState(false);
    const [previewUri, setPreviewUri] = useState(value || null);

    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert('Permission required', 'Media access is needed to upload image.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images, // fallback to older working version
            quality: 0.5,
        });

        if (result?.assets?.length > 0) {
            const asset = result.assets[0];
            setPreviewUri(asset.uri);

            const formData = new FormData();
            // For React Native, use the file URI format
            formData.append('media', {
                uri: asset.uri,
                name: asset.fileName || 'image.jpg',
                type: asset.mimeType || 'image/jpeg',
            } as any);

            setUploading(true);
            try {
                const token = await AsyncStorage.getItem(`${STORAGE_KEY}_ACCESS`);
                
                // Use fetch API directly for better FormData handling in React Native
                const response = await fetch(rootConstants.IMAGE_UPLOAD, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        // Don't set Content-Type - fetch will set it automatically with boundary
                    },
                    body: formData,
                });

                const responseData = await response.json();
                
                if (response.status === 201 && responseData?.data?.id) {
                    onChange(responseData.data.id);
                } else {
                    console.error('=== ImageUpload Unexpected Response ===');
                    console.error('Status:', response.status);
                    console.error('Response data:', responseData);
                    console.error('=======================================');
                    Alert.alert('Upload failed', responseData?.message || 'Unexpected response from server.');
                }
            } catch (err: any) {
                // Detailed error logging
                console.error('=== ImageUpload Error ===');
                console.error('Error object:', err);
                console.error('Error message:', err?.message);
                console.error('Error name:', err?.name);
                console.error('Full error stack:', err?.stack);
                console.error('FormData:', formData);
                console.error('Asset URI:', asset.uri);
                console.error('Asset type:', asset.mimeType);
                console.error('========================');
                
                const errorMessage = err?.message || 'Unknown error occurred';
                
                Alert.alert(
                    'Upload failed', 
                    `Error: ${errorMessage}\nCheck console for details.`
                );
            } finally {
                setUploading(false);
            }
        }
    };

    return (
        <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
            <TouchableOpacity
                style={styles.uploadBox}
                onPress={pickImage}
                disabled={uploading}
            >
                {uploading ? (
                    <ActivityIndicator size="small" color={theme.text} />
                ) : previewUri ? (
                    <Image source={{ uri: previewUri }} style={styles.imagePreview} />
                ) : (
                    <Ionicons name="image-outline" size={32} color={theme.text} />
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    label: { fontSize: 14, marginBottom: 8 },
    uploadBox: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    imagePreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
});

export default ImageUpload;
