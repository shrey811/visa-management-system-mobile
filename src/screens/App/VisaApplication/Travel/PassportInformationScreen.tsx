// screens/PassportInformationScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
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
import { updateFormData, updateTravelerForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';
import { countryList } from '../../../../store/slices/country';

const PassportInformationScreen = ({ navigation }) => {
    // const { myApplicantInfo, applicantInfos, origin, destination, visaType } = route.params || {};
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();

    const [countryModelListData, isLoading] = useAppSelector(
        (state) => [
            state.country.countryModelListData,
            state.country.countryModelDataLoading,
        ],
        shallowEqual
    );
    const { travelerForm } = useAppSelector(
        (state) => state.visaapplication.formData
    );

    useEffect(() => {
        dispatch(countryList());
    }, [dispatch]);

    const myApplicantInformation = travelerForm?.myApplicantInformation || {};
    const applicantInformations = travelerForm?.applicantInformations || [];
    const existingPassportInfos = travelerForm?.passportInformations || [];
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

    // Initialize state with proper conversion
    const initializePassportInfo = (existing: any): {
        nationality: string;
        passportNumber: string;
        passportExpiryDate: string;
        countryOfBirth: string;
    } => {
        if (!existing || typeof existing !== 'object') {
            return {
                nationality: '',
                passportNumber: '',
                passportExpiryDate: '',
                countryOfBirth: '',
            };
        }
        // Check if existing value is a name or ID
        const nationalityId = existing.nationality 
            ? (countries.find(c => c.name === existing.nationality)?.id || 
               (countries.find(c => c.id === existing.nationality) ? existing.nationality : ''))
            : '';
        const countryOfBirthId = existing.countryOfBirth
            ? (countries.find(c => c.name === existing.countryOfBirth)?.id || 
               (countries.find(c => c.id === existing.countryOfBirth) ? existing.countryOfBirth : ''))
            : '';
        return {
            nationality: nationalityId,
            passportNumber: existing.passportNumber || '',
            passportExpiryDate: existing.passportExpiryDate || '',
            countryOfBirth: countryOfBirthId,
        };
    };

    const [passportInfos, setPassportInfos] = useState(
        applicantInformations.map((_, index) => initializePassportInfo(existingPassportInfos[index]))
    );
    const [myPassportInfo, setMyPassportInfo] = useState(() => initializePassportInfo(myApplicantInformation));

    // Update state when countries are loaded (only once when countries become available)
    useEffect(() => {
        const hasMyPassportData = myApplicantInformation && ('nationality' in myApplicantInformation || 'countryOfBirth' in myApplicantInformation);
        if (countries.length > 0 && (hasMyPassportData || existingPassportInfos.length > 0)) {
            // Update my passport info if we have existing data and current state is empty
            if (hasMyPassportData && !myPassportInfo.nationality && !myPassportInfo.countryOfBirth) {
                const updated = initializePassportInfo(myApplicantInformation as any);
                setMyPassportInfo(updated);
            }
            // Update passport infos if we have existing data and current state is empty
            if (existingPassportInfos.length > 0 && passportInfos.length === 0) {
                setPassportInfos(
                    applicantInformations.map((_, index) => initializePassportInfo(existingPassportInfos[index] as any))
                );
            }
        }
    }, [countries.length]);
    const handlePassportChange = (index, key, value) => {
        setPassportInfos(prev => {
            const updated = [...prev];
            updated[index][key] = value;
            return updated;
        });
        // Clear error for this field when user starts typing
        if (errors.passports?.[index]?.[key]) {
            setErrors(prev => ({
                ...prev,
                passports: prev.passports?.map((passportErrors, i) => 
                    i === index 
                        ? { ...passportErrors, [key]: undefined }
                        : passportErrors
                ) || []
            }));
        }
    };
    const [myPassportExpanded, setMyPassportExpanded] = useState(true);
    const [passportSections, setPassportSections] = useState(
        applicantInformations.map(() => ({ expanded: true }))
    );
    const [errors, setErrors] = useState<{
        myPassport?: Record<string, string>;
        passports?: Array<Record<string, string>>;
    }>({});

    const handleMyPassportChange = (key, value) => {
        setMyPassportInfo((prev) => ({ ...prev, [key]: value }));
        // Clear error for this field when user starts typing
        if (errors.myPassport?.[key]) {
            setErrors(prev => ({
                ...prev,
                myPassport: {
                    ...prev.myPassport,
                    [key]: undefined,
                }
            }));
        }
    };
    const toggleExpand = (index) => {
        setPassportSections((prev) => {
            const updated = [...prev];
            updated[index].expanded = !updated[index].expanded;
            return updated;
        });
    };
    const getOptionFromId = (id: string) => {
        const match = countries.find((c) => c.id === id);
        return match ? { label: match.name, value: match.id } : null;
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
                        type="traveler"
                    />


                </View>
                <View style={styles.progressLine} /></View>
            <KeyboardAvoidingView
                style={styles.wrapper}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}

            ><ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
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
                                        if (errors.myPassport?.nationality) {
                                            setErrors(prev => ({
                                                ...prev,
                                                myPassport: {
                                                    ...prev.myPassport,
                                                    nationality: undefined,
                                                }
                                            }));
                                        }
                                    }}
                                    error={!!errors.myPassport?.nationality}
                                    errorMessage={errors.myPassport?.nationality}
                                    searchable={true}
                                />

                                <Text style={styles.detailLabel}>Passport Number</Text>
                                <InputBox
                                    value={myPassportInfo.passportNumber}
                                    icon="credit-card"
                                    placeholder="PA232325"
                                    onChangeText={(value) => handleMyPassportChange('passportNumber', value)}
                                    error={!!errors.myPassport?.passportNumber}
                                    errorMessage={errors.myPassport?.passportNumber}
                                />

                                <Text style={styles.detailLabel}>Expiry Date</Text>
                                <CalendarPicker
                                    value={myPassportInfo.passportExpiryDate}
                                    onChange={(value) => {
                                        handleMyPassportChange('passportExpiryDate', value);
                                        // Clear error when date is selected
                                        if (errors.myPassport?.passportExpiryDate) {
                                            setErrors(prev => ({
                                                ...prev,
                                                myPassport: {
                                                    ...prev.myPassport,
                                                    passportExpiryDate: undefined,
                                                }
                                            }));
                                        }
                                    }}
                                    error={!!errors.myPassport?.passportExpiryDate}
                                    errorMessage={errors.myPassport?.passportExpiryDate}
                                    minimumDate={new Date()}
                                />

                                <Text style={styles.detailLabel}>Country of Birth</Text>
                                <Dropdown
                                    icon="globe"
                                    placeholder="Select Country"
                                    options={countries.map((c) => ({ label: c.name, value: c.id, imageUrl: c.countryFlag }))}
                                    selected={getOptionFromId(myPassportInfo.countryOfBirth)}        // 👈 show label from stored id
                                    onSelect={(option) => {
                                        handleMyPassportChange('countryOfBirth', option.value);
                                        // Clear error when selected
                                        if (errors.myPassport?.countryOfBirth) {
                                            setErrors(prev => ({
                                                ...prev,
                                                myPassport: {
                                                    ...prev.myPassport,
                                                    countryOfBirth: undefined,
                                                }
                                            }));
                                        }
                                    }}
                                    error={!!errors.myPassport?.countryOfBirth}
                                    errorMessage={errors.myPassport?.countryOfBirth}
                                    searchable={true}
                                />


                                {/* <Text style={styles.detailLabel}>Place of Birth</Text> */}
                                {/* <InputBox
                                    value={myPassportInfo.placeOfBirth}
                                    icon="map-pin"
                                    placeholder="Dhaka"
                                    onChangeText={(value) => handleMyPassportChange('placeOfBirth', value)}
                                    error={!!errors.myPassport?.placeOfBirth}
                                    errorMessage={errors.myPassport?.placeOfBirth}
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

                    {passportInfos.map((passport, index) => {
                        const isExpanded = passportSections[index]?.expanded;
                        const traveler = applicantInformations[index];

                        return (
                            <View key={index} style={styles.card}>
                                <TouchableOpacity
                                    style={styles.cardHeader}
                                    onPress={() => toggleExpand(index)}
                                >
                                    <Text style={styles.cardHeaderText}>
                                        Traveler #{index + 1}: {traveler.firstName} {traveler.lastName}
                                    </Text>
                                    <Ionicons
                                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                        size={20}
                                        color={theme.reversetext}
                                    />
                                </TouchableOpacity>

                                {isExpanded && (
                                    <View style={styles.innerview}>
                                        <Text style={styles.detailLabel}>Nationality on Passport</Text>
                                        <Dropdown
                                            icon="globe"
                                            placeholder="Select Nationality"
                                            options={countries.map((c) => ({ label: c.name, value: c.id, imageUrl: c.countryFlag }))}
                                            selected={getOptionFromId(passport.nationality)}
                                            onSelect={(option) => {
                                                handlePassportChange(index, 'nationality', option.value);
                                                // Clear error when selected
                                                if (errors.passports?.[index]?.nationality) {
                                                    setErrors(prev => ({
                                                        ...prev,
                                                        passports: prev.passports?.map((passportErrors, i) => 
                                                            i === index 
                                                                ? { ...passportErrors, nationality: undefined }
                                                                : passportErrors
                                                        ) || []
                                                    }));
                                                }
                                            }}
                                            error={!!errors.passports?.[index]?.nationality}
                                            errorMessage={errors.passports?.[index]?.nationality}
                                            searchable={true}
                                        />

                                        <Text style={styles.detailLabel}>Passport Number</Text>
                                        <InputBox
                                            value={passport.passportNumber}
                                            icon="credit-card"
                                            placeholder="PA232325"
                                            onChangeText={(value) => handlePassportChange(index, 'passportNumber', value)}
                                            error={!!errors.passports?.[index]?.passportNumber}
                                            errorMessage={errors.passports?.[index]?.passportNumber}
                                        />

                                        <Text style={styles.detailLabel}>Expiry Date</Text>
                                        <CalendarPicker
                                            value={passport.passportExpiryDate}
                                            onChange={(value) => {
                                                handlePassportChange(index, 'passportExpiryDate', value);
                                                // Clear error when date is selected
                                                if (errors.passports?.[index]?.passportExpiryDate) {
                                                    setErrors(prev => ({
                                                        ...prev,
                                                        passports: prev.passports?.map((passportErrors, i) => 
                                                            i === index 
                                                                ? { ...passportErrors, passportExpiryDate: undefined }
                                                                : passportErrors
                                                        ) || []
                                                    }));
                                                }
                                            }}
                                            error={!!errors.passports?.[index]?.passportExpiryDate}
                                            errorMessage={errors.passports?.[index]?.passportExpiryDate}
                                            minimumDate={new Date()}
                                        />

                                        <Text style={styles.detailLabel}>Country of Birth</Text>
                                        <Dropdown
                                            icon="globe"
                                            placeholder="Select Country"
                                            options={countries.map((c) => ({ label: c.name, value: c.id, imageUrl: c.countryFlag }))}
                                            selected={getOptionFromId(passport.countryOfBirth)}                       // 👈 show label
                                            onSelect={(option) => {
                                                handlePassportChange(index, 'countryOfBirth', option.value);
                                                // Clear error when selected
                                                if (errors.passports?.[index]?.countryOfBirth) {
                                                    setErrors(prev => ({
                                                        ...prev,
                                                        passports: prev.passports?.map((passportErrors, i) => 
                                                            i === index 
                                                                ? { ...passportErrors, countryOfBirth: undefined }
                                                                : passportErrors
                                                        ) || []
                                                    }));
                                                }
                                            }}
                                            error={!!errors.passports?.[index]?.countryOfBirth}
                                            errorMessage={errors.passports?.[index]?.countryOfBirth}
                                            searchable={true}
                                        />

                                        {/* <Text style={styles.detailLabel}>Place of Birth</Text>
                                        <InputBox
                                            value={passport.placeOfBirth}
                                            icon="map-pin"
                                            placeholder="Dhaka"
                                            onChangeText={(value) => handlePassportChange(index, 'placeOfBirth', value)}
                                            error={!!errors.passports?.[index]?.placeOfBirth}
                                            errorMessage={errors.passports?.[index]?.placeOfBirth}
                                        />

                                        <ImageUpload
                                            label="Upload Passport Image"
                                            value={passport.passport}
                                            onChange={(id) => handlePassportChange(index, 'passport', id)}
                                            theme={theme}
                                        /> */}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button
                        title="Submit"
                        onPress={() => {
                            const validationErrors: {
                                myPassport?: Record<string, string>;
                                passports?: Array<Record<string, string>>;
                            } = {};

                            // Validate My Passport
                            const myPassportErrors: Record<string, string> = {};
                            if (!myPassportInfo.nationality?.trim()) {
                                myPassportErrors.nationality = 'Nationality is required';
                            }
                            if (!myPassportInfo.passportNumber?.trim()) {
                                myPassportErrors.passportNumber = 'Passport number is required';
                            }
                            if (!myPassportInfo.passportExpiryDate?.trim()) {
                                myPassportErrors.passportExpiryDate = 'Expiry date is required';
                            }
                            if (!myPassportInfo.countryOfBirth?.trim()) {
                                myPassportErrors.countryOfBirth = 'Country of birth is required';
                            }
                            // Place of birth validation removed - field is not required
                            if (Object.keys(myPassportErrors).length > 0) {
                                validationErrors.myPassport = myPassportErrors;
                            }

                            // Validate each traveler's passport
                            const passportErrors: Array<Record<string, string>> = [];
                            passportInfos.forEach((passport, index) => {
                                const errors: Record<string, string> = {};
                                if (!passport.nationality?.trim()) {
                                    errors.nationality = 'Nationality is required';
                                }
                                if (!passport.passportNumber?.trim()) {
                                    errors.passportNumber = 'Passport number is required';
                                }
                                if (!passport.passportExpiryDate?.trim()) {
                                    errors.passportExpiryDate = 'Expiry date is required';
                                }
                                if (!passport.countryOfBirth?.trim()) {
                                    errors.countryOfBirth = 'Country of birth is required';
                                }
                                // Place of birth validation removed - field is not required
                                passportErrors.push(errors);
                            });

                            if (passportErrors.some(err => Object.keys(err).length > 0)) {
                                validationErrors.passports = passportErrors;
                            }

                            // If there are validation errors, set them and don't navigate
                            if (Object.keys(validationErrors).length > 0) {
                                setErrors(validationErrors);
                                return;
                            }

                            // Clear errors if validation passes
                            setErrors({});

                            // Convert country IDs to country names before sending
                            const convertToPayload = (passportData: any) => {
                                const { placeOfBirth, passport, ...rest } = passportData; // Remove placeOfBirth and passport from payload
                                return {
                                    ...rest,
                                    nationality: getCountryNameFromId(rest.nationality) || rest.nationality,
                                    countryOfBirth: getCountryNameFromId(rest.countryOfBirth) || rest.countryOfBirth,
                                };
                            };

                            const payload = {
                                myPassportInformation: convertToPayload(myPassportInfo),
                                passportInformations: passportInfos.map(convertToPayload),
                            };

                            console.log("Passport form payload:", JSON.stringify(payload, null, 2));

                            dispatch(updateTravelerForm(payload));
                            navigation.navigate('TravelDatePlans');
                        }}
                    />
                </View>
            </KeyboardAvoidingView>
        </>
    );
};

const getStyles = (theme, insets) => {
    const buttonBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 10 },
    scrollContent: { padding: 20, paddingBottom: 100 },
    title: { fontSize: 20, fontWeight: '600', color: theme.text, marginBottom: 24 },
    view: {
        backgroundColor: theme.background,
    },
    cardHeader: {
        backgroundColor: theme.reversebackground,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    spacer: {
        flex: 1, // pushes ProgressDrawer to the right
    },
    cardHeaderText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.reversetext,
    },
    card: { backgroundColor: theme.cardBackground, borderRadius: 12, padding: 10 },
    innerview: { padding: 10 },
    detailLabel: { fontSize: 14, color: theme.text, marginBottom: 10, marginTop: 12 },
    backButton: { marginTop: 70, marginLeft: 20 },
    back: {
        color: theme.text,
    },
    backContainer: {
        backgroundColor: theme.background,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    buttonWrapper: { position: 'absolute', bottom: buttonBottom, left: 20, right: 20 },
    progressLine: {
        height: 2,
        width: 150, // or '30%' based on how long you want it
        backgroundColor: 'green',
        marginTop: 10,

        borderRadius: 1,
    },
});
};

export default PassportInformationScreen;
