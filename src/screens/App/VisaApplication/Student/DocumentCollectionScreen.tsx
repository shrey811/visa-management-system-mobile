import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';


import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateFormData, updateStudentForm, visaApplicationStudentAdd } from '../../../../store/slices/visaApplication';
import ExpandableSection from '../../../../component/Card/ExpandableSection';
import ImageUpload from '../../../../component/ImageUpload/ImageUpload';
import { Button } from '../../../../component/Button';
import { Ionicons } from '@expo/vector-icons';
const DocumentCollectionScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();

    const [documents, setDocuments] = useState({
        passport: null,
        englishProficiencyCertificate: null,
        cvBioData: null,
        proofOfFunds: null,
        policeClearanceCertificate: null,
    });

    const handleChange = (key: keyof typeof documents, value: string) => {
        setDocuments((prev) => ({ ...prev, [key]: value }));
    };

    const formData = useAppSelector((state) => state.visaapplication.formData);


    const handleNext = () => {
        console.log('documents', documents);

        dispatch(updateStudentForm(documents));
        navigation.navigate('ReviewStudentApplication');
    };

    return (
        <>
        <View style={styles.backContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} style={styles.back} />
            </TouchableOpacity>
            <View style={styles.progressLine} />
        </View>

        <KeyboardAvoidingView
            style={styles.wrapper}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
        <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.title, { color: theme.text }]}>Document Collection</Text>

            <ExpandableSection title="Passport">
                <ImageUpload
                    label="Upload File"
                    value={documents.passport}
                    onChange={(val) => handleChange('passport', val)}
                    theme={theme}
                />
            </ExpandableSection>

            <ExpandableSection title="English Proficiency Test">
                <ImageUpload
                    label="Upload File"
                    value={documents.englishProficiencyCertificate}
                    onChange={(val) => handleChange('englishProficiencyCertificate', val)}
                    theme={theme}
                />
            </ExpandableSection>

            <ExpandableSection title="CV / Bio Data">
                <ImageUpload
                    label="Upload File"
                    value={documents.cvBioData}
                    onChange={(val) => handleChange('cvBioData', val)}
                    theme={theme}
                />
            </ExpandableSection>

            <ExpandableSection title="Proof of Funds">
                <ImageUpload
                    label="Upload File"
                    value={documents.proofOfFunds}
                    onChange={(val) => handleChange('proofOfFunds', val)}
                    theme={theme}
                />
            </ExpandableSection>

            <ExpandableSection title="Police Clearance Certificate">
                <ImageUpload
                    label="Upload File"
                    value={documents.policeClearanceCertificate}
                    onChange={(val) => handleChange('policeClearanceCertificate', val)}
                    theme={theme}
                />
            </ExpandableSection>

            <Button title="submit" onPress={handleNext} style={{ marginTop: 24 }} />
        </ScrollView>
       
</KeyboardAvoidingView>
</>
    );
};

const getStyles = (theme, insets) => {
    const scrollPaddingBottom = Math.max(100, insets.bottom + 80);
    
    return StyleSheet.create({
        wrapper: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 10 },
        scrollContent: { padding: 20, paddingBottom: scrollPaddingBottom },
    container: {
        padding: 16,
        paddingBottom: 60,
    },
    backContainer: {
        backgroundColor: theme.background,
        paddingBottom: 10,
    },
    backButton: { marginTop: 70, marginLeft: 20 },
    back: { color: theme.text },

    progressLine: {
        height: 2,
        width: 260,
        backgroundColor: 'green',
        marginTop: 10,
        borderRadius: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
});
};

export default DocumentCollectionScreen;
