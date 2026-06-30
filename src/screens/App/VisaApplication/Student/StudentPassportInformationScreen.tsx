// screens/PassportInformationScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { Button } from '../../../../component/Button';
import { Ionicons } from '@expo/vector-icons';
import CalendarPicker from '../../../../component/Calander';
import InputBox from '../../../../component/Input';
import Dropdown from '../../../../component/DropDown';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { shallowEqual } from 'react-redux';
import ImageUpload from '../../../../component/ImageUpload/ImageUpload';
import { updateStudentForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';
import { countryList } from '../../../../store/slices/country';

const StudentPassportInformationScreen = ({ navigation }) => {

    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();
    
    const [countryModelListData] = useAppSelector(
        (state) => [state.country.countryModelListData],
        shallowEqual
    );

    const { studentForm } = useAppSelector(
        (state) => state.visaapplication.formData
    );

    useEffect(() => {
        dispatch(countryList());
    }, [dispatch]);

    const countries = Array.isArray(countryModelListData) ? countryModelListData : [];

    // Helper function to get country name from ID
    const getCountryNameFromId = (countryId: string) => {
        if (!countryId) return '';
        const country = countries.find((c) => c.id === countryId);
        return country ? country.name : '';
    };

    // Helper function to get country ID from name (for loading existing data)
    const getCountryIdFromName = (countryName: string) => {
        if (!countryName) return '';
        const country = countries.find((c) => c.name === countryName);
        return country ? country.id : countryName; // Return name if not found (might be ID already)
    };

    const getOptionFromId = (id: string) => {
        const match = countries.find((c) => c.id === id);
        return match ? { label: match.name, value: match.id } : null;
    };

    // Initialize state with existing form data
    const existingPassportInfo: any = studentForm?.passportInformation || {};
    const [myPassportInfo, setMyPassportInfo] = useState(() => {
        // Check if existing data has names, convert to IDs; if IDs, keep as is
        const nationalityId = existingPassportInfo?.nationality
            ? (countries.find(c => c.name === existingPassportInfo.nationality)?.id || 
               (countries.find(c => c.id === existingPassportInfo.nationality) ? existingPassportInfo.nationality : ''))
            : '';
        const countryOfBirthId = existingPassportInfo?.countryOfBirth
            ? (countries.find(c => c.name === existingPassportInfo.countryOfBirth)?.id || 
               (countries.find(c => c.id === existingPassportInfo.countryOfBirth) ? existingPassportInfo.countryOfBirth : ''))
            : '';
        return {
            nationality: nationalityId,
            passportNumber: existingPassportInfo?.passportNumber || '',
            passportExpiryDate: existingPassportInfo?.passportExpiryDate || '',
            countryOfBirth: countryOfBirthId,
            placeOfBirth: existingPassportInfo?.placeOfBirth || 'ktm',
        };
    });

    // Update state when countries are loaded (only if form is empty)
    useEffect(() => {
        if (countries.length > 0 && (existingPassportInfo?.nationality || existingPassportInfo?.countryOfBirth) && 
            (!myPassportInfo.nationality && !myPassportInfo.countryOfBirth)) {
            const nationalityId = existingPassportInfo?.nationality
                ? (countries.find(c => c.name === existingPassportInfo.nationality)?.id || 
                   (countries.find(c => c.id === existingPassportInfo.nationality) ? existingPassportInfo.nationality : ''))
                : '';
            const countryOfBirthId = existingPassportInfo?.countryOfBirth
                ? (countries.find(c => c.name === existingPassportInfo.countryOfBirth)?.id || 
                   (countries.find(c => c.id === existingPassportInfo.countryOfBirth) ? existingPassportInfo.countryOfBirth : ''))
                : '';
            setMyPassportInfo(prev => ({
                ...prev,
                nationality: nationalityId || prev.nationality,
                countryOfBirth: countryOfBirthId || prev.countryOfBirth,
            }));
        }
    }, [countries.length]);

    const [myPassportExpanded, setMyPassportExpanded] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleMyPassportChange = (key, value) => {
        setMyPassportInfo((prev) => ({ ...prev, [key]: value }));
        // Clear error for this field when user starts typing
        if (errors[key]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[key];
                return newErrors;
            });
        }
    };

    return (
        <>
            <View style={styles.view}>
                <View style={styles.backContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.spacer} />

                    <ProgressDrawer
                        progress={25}
                        size={36}
                        thickness={4}
                        activeStep={2}
                        label="View"
                        type="student"
                    />


                </View>
                <View style={styles.progressLine} /></View>
            <View style={styles.wrapper}>
                {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} style={styles.back} />
                </TouchableOpacity> */}

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <Text style={styles.title}>Passport Information</Text>


                    <View style={styles.card}>
                        <TouchableOpacity
                            style={styles.cardHeader}
                            onPress={() => setMyPassportExpanded(!myPassportExpanded)}
                        >
                            <Text style={styles.cardHeaderText}>My Passport</Text>
                            <Ionicons
                                name={myPassportExpanded ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color={theme.reversetext}
                            />
                        </TouchableOpacity>

                        {myPassportExpanded && (
                            <View style={styles.innerview}>
                                <Text style={styles.detailLabel}>Nationality on Passport</Text>
                                <Dropdown
                                    icon="globe"
                                    placeholder="Select Nationality"
                                    options={countries.map((c) => ({ label: c.name, value: c.id, imageUrl: c.countryFlag }))}
                                    selected={getOptionFromId(myPassportInfo.nationality)}
                                    onSelect={(option) => {
                                        handleMyPassportChange('nationality', option.value);
                                        // Clear error when selected
                                        if (errors.nationality) {
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.nationality;
                                                return newErrors;
                                            });
                                        }
                                    }}
                                    error={!!errors.nationality}
                                    errorMessage={errors.nationality}
                                    searchable={true}
                                />

                                <Text style={styles.detailLabel}>Passport Number</Text>
                                <InputBox
                                    value={myPassportInfo.passportNumber}
                                    icon="credit-card"
                                    placeholder="PA232325"
                                    onChangeText={(value) => handleMyPassportChange('passportNumber', value)}
                                    error={!!errors.passportNumber}
                                    errorMessage={errors.passportNumber}
                                />

                                <Text style={styles.detailLabel}>Expiry Date</Text>
                                <CalendarPicker
                                    value={myPassportInfo.passportExpiryDate}
                                    onChange={(value) => {
                                        handleMyPassportChange('passportExpiryDate', value);
                                        // Clear error when date is selected
                                        if (errors.passportExpiryDate) {
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.passportExpiryDate;
                                                return newErrors;
                                            });
                                        }
                                    }}
                                    error={!!errors.passportExpiryDate}
                                    errorMessage={errors.passportExpiryDate}
                                    minimumDate={new Date()}
                                />

                                <Text style={styles.detailLabel}>Country of Birth</Text>
                                <Dropdown
                                    icon="globe"
                                    placeholder="Select Country"
                                    options={countries.map((c) => ({ label: c.name, value: c.id, imageUrl: c.countryFlag }))}
                                    selected={getOptionFromId(myPassportInfo.countryOfBirth)}
                                    onSelect={(option) => {
                                        handleMyPassportChange('countryOfBirth', option.value);
                                        // Clear error when selected
                                        if (errors.countryOfBirth) {
                                            setErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors.countryOfBirth;
                                                return newErrors;
                                            });
                                        }
                                    }}
                                    error={!!errors.countryOfBirth}
                                    errorMessage={errors.countryOfBirth}
                                    searchable={true}
                                />

                                {/* <Text style={styles.detailLabel}>Place of Birth</Text> */}
                                {/* <InputBox
                                    value={myPassportInfo.placeOfBirth}
                                    icon="map-pin"
                                    placeholder="Dhaka"
                                    onChangeText={(value) => handleMyPassportChange('placeOfBirth', value)}
                                    error={!!errors.placeOfBirth}
                                    errorMessage={errors.placeOfBirth}
                                /> */}

                                {/* <ImageUpload
                                label="Upload Passport Image"
                                value={myPassportInfo.passport}
                                onChange={(id) => handleMyPassportChange('passport', id)}
                                theme={theme}
                            /> */}
                            </View>
                        )}
                    </View>


                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button
                        title="Save & Continue"
                        onPress={() => {
                            const validationErrors: Record<string, string> = {};

                            // Validate all required fields
                            if (!myPassportInfo.nationality?.trim()) {
                                validationErrors.nationality = 'Nationality is required';
                            }
                            if (!myPassportInfo.passportNumber?.trim()) {
                                validationErrors.passportNumber = 'Passport number is required';
                            }
                            if (!myPassportInfo.passportExpiryDate?.trim()) {
                                validationErrors.passportExpiryDate = 'Expiry date is required';
                            }
                            if (!myPassportInfo.countryOfBirth?.trim()) {
                                validationErrors.countryOfBirth = 'Country of birth is required';
                            }
                            if (!myPassportInfo.placeOfBirth?.trim()) {
                                validationErrors.placeOfBirth = 'Place of birth is required';
                            }

                            // If there are validation errors, set them and don't navigate
                            if (Object.keys(validationErrors).length > 0) {
                                setErrors(validationErrors);
                                return;
                            }

                            // Clear errors if validation passes
                            setErrors({});

                            // Convert country IDs to country names before sending
                            const payload = {
                                passportInformation: {
                                    nationality: getCountryNameFromId(myPassportInfo.nationality) || myPassportInfo.nationality,
                                    passportNumber: myPassportInfo.passportNumber,
                                    passportExpiryDate: myPassportInfo.passportExpiryDate,
                                    countryOfBirth: getCountryNameFromId(myPassportInfo.countryOfBirth) || myPassportInfo.countryOfBirth,
                                    placeOfBirth: myPassportInfo.placeOfBirth,
                                },
                            };

                            console.log("Student Passport form payload:", JSON.stringify(payload, null, 2));

                            dispatch(updateStudentForm(payload));

                            navigation.navigate('DegreeRequirementScreen');
                        }}
                    />
                </View>
            </View>
        </>
    );
};

const getStyles = (theme, insets) => {
    const buttonBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 10 },
    scrollContent: { padding: 20, paddingBottom: 100 },
    title: { fontSize: 20, fontWeight: '600', color: theme.text, marginBottom: 24 },
    cardHeader: {
        backgroundColor: theme.reversebackground,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardHeaderText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.reversetext,
    },
    card: { backgroundColor: theme.cardBackground, borderRadius: 12, padding: 10 },
    innerview: { padding: 10 },
    detailLabel: { fontSize: 14, color: theme.text, marginBottom: 10, marginTop: 12 },
    backButton: { marginTop: 50, marginLeft: 10 },
    back: { color: theme.text },
    buttonWrapper: { position: 'absolute', bottom: buttonBottom, left: 20, right: 20 },
    view: {
        backgroundColor: theme.background,
    },
    backContainer: {
        backgroundColor: theme.background,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        // paddingTop: 10,
    },

    spacer: {
        flex: 1, // pushes ProgressDrawer to the right
    },
    progressLine: {
        height: 2,
        width: 90, // or '30%' based on how long you want it
        backgroundColor: 'green',
        marginTop: 10,

        borderRadius: 1,
    },
});
};

export default StudentPassportInformationScreen;
