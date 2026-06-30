import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { Button } from '../../../../component/Button';
import Dropdown from '../../../../component/DropDown';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateTravelerForm } from '../../../../store/slices/visaApplication';
import { countryList } from '../../../../store/slices/country';
import { shallowEqual } from 'react-redux';
import ProgressDrawer from '../ui';
import { visaTypeCountryListInfo } from '../../../../store/slices/visaTypeSlice';

const TravelHistoryScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();
    const [visaType, setVisaType] = useState([]);
    const [isFirstTimeTraveler, setIsFirstTimeTraveler] = useState(true);

    const [countries, setCountries] = useState([
        {
            country: null, // should be `Option` | null
            visaType: null, // single visa type per country
        },
    ]);



    const handleCountryChange = (index, selectedCountry) => {
        const updated = [...countries];
        updated[index].country = selectedCountry;
        setCountries(updated);
        const id = selectedCountry.value

        // const action = dispatch(visaTypeCountryListInfo({ id }))

        dispatch(visaTypeCountryListInfo({ id })).then(action => {
            if (Array.isArray(action?.payload?.data)) {
                setVisaType(action.payload.data);
            } else {
                setVisaType([]);
            }
        });
        console.log('visaType', visaType);

        // setVisaType()
    };

    const handleVisaChange = (countryIndex, value) => {
        const updated = [...countries];
        updated[countryIndex].visaType = value;
        setCountries(updated);
    };
    useEffect(() => {
        dispatch(countryList());
    }, [dispatch]);

    const [countryModelListData, isLoading] = useAppSelector(
        (state) => [
            state.country.countryModelListData,
            state.country.countryModelDataLoading,
        ],
        shallowEqual
    );
    const countriesList = Array.isArray(countryModelListData) ? countryModelListData : [];

    const addCountry = () => {
        setCountries([
            ...countries,
            { country: null, visaType: null },
        ]);
    };

    const deleteCountry = (index) => {
        const updated = countries.filter((_, i) => i !== index);
        setCountries(updated);
    };
    const visaTypeOptions = visaType.map(vt => ({
        label: vt.name, // e.g. "Tourist Visa"
        value: vt.id    // or vt.code if you prefer
    }));

    const handleSubmit = () => {
        const payload: any = {
            additionalInformation: {
                generalInformation: {
                    isFirstTimeInternationalTravaller: isFirstTimeTraveler,
                    isVisaRejectedBefore: false, // Always set to false (not traveled)
                },
            },
        };

        // Only add travelHistory if user has traveled before and has country data
        if (!isFirstTimeTraveler) {
            const travelHistory = countries
                .filter((c) => c.country?.value && c.visaType?.value)
                .map((c) => ({
                    country: c.country.value,
                    visaType: c.visaType.value,
                }));
            
            if (travelHistory.length > 0) {
                payload.additionalInformation.travelHistory = travelHistory;
            }
        }

        dispatch(updateTravelerForm(payload));
        navigation.navigate('ReviewApplication');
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
                        progress={80}
                        size={36}
                        thickness={4}
                        activeStep={5}
                        label="View"
                        type="traveler"
                    />


                </View>
                <View style={styles.progressLine} /></View>

            <KeyboardAvoidingView
                style={styles.wrapper}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <Text style={styles.title}>General Question</Text>

                    <Text style={styles.label}>Are you a first-time international traveler?</Text>

                    <TouchableOpacity
                        onPress={() => setIsFirstTimeTraveler(true)}
                        style={[styles.option, isFirstTimeTraveler && styles.selectedOption]}
                    >
                        <View style={styles.row}>
                            {isFirstTimeTraveler ? (
                                <View style={styles.outerCircle}>
                                    <View style={styles.innerCircle} />
                                </View>
                            ) : (
                                <View style={styles.circle} />
                            )}
                            <Text style={[styles.optionText, isFirstTimeTraveler && styles.selectedText]}>
                                Yes, it’s my first time
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setIsFirstTimeTraveler(false)}
                        style={[styles.option, !isFirstTimeTraveler && styles.selectedOption]}
                    >
                        <View style={styles.row}>
                            {!isFirstTimeTraveler ? (
                                <View style={styles.outerCircle}>
                                    <View style={styles.innerCircle} />
                                </View>
                            ) : (
                                <View style={styles.circle} />
                            )}
                            <Text style={[styles.optionText, !isFirstTimeTraveler && styles.selectedText]}>
                                No, I’ve traveled before
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Only show travel history if user has traveled before */}
                    {!isFirstTimeTraveler && (
                        <>
                    {countries.map((country, cIndex) => {
                        const hasCountry = country.country && country.country.value;
                        return (
                            <View key={cIndex} style={{ marginBottom: 20, marginTop: 20 }}>
                                {/* Travel History Header and Country Selection */}
                                <View style={styles.headerRow}>
                                    <Text style={styles.label}>Travel History #{cIndex + 1}</Text>
                                    {countries.length > 1 && (
                                        <TouchableOpacity onPress={() => deleteCountry(cIndex)}>
                                            <Ionicons name="trash-outline" size={18} color="red" />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <Dropdown
                                    label="Which country?"
                                    placeholder="Select Country"
                                    selected={country.country || null}
                                    options={countriesList.map((country) => ({
                                        label: country.name,
                                        value: country.id,
                                        imageUrl: country.countryFlag,
                                    }))}
                                    onSelect={(val) => handleCountryChange(cIndex, val)}
                                    noShadow
                                    searchable={true}
                                />

                                {/* Only show visa type if a country is selected */}
                                {hasCountry && (
                                    <Dropdown
                                        label="Visa Type"
                                        placeholder="Select Visa Type"
                                        selected={country.visaType || null}
                                        options={visaTypeOptions}
                                        onSelect={(val) => handleVisaChange(cIndex, val)}
                                        noShadow
                                        searchable={true}
                                    />
                                )}
                            </View>
                        );
                    })}

                    <TouchableOpacity onPress={addCountry}>
                        <Text style={styles.addText}>+ Add Another Country</Text>
                    </TouchableOpacity>
                        </>
                    )}
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button title="Next Step" onPress={handleSubmit} />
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
        title: { fontSize: 18, fontWeight: '600', color: theme.text, marginBottom: 20 },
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
        backButton: {
            marginTop: 70,
            marginLeft: 10,
        },
        back: {
            color: theme.text,
        },


        label: { fontSize: 15, fontWeight: '500', color: theme.text },
        subTitle: { fontWeight: '600', color: theme.text, fontSize: 14 },
        option: {
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            marginBottom: 10,
            marginTop: 10,
        },
        selectedOption: { borderColor: theme.reversebackground },
        optionText: { fontSize: 14, color: '#aaa' },
        selectedText: { color: theme.reversebackground },
        addText: {
            color: theme.reversebackground,
            fontWeight: '600',
            marginTop: 10,
            marginBottom: 20,
            textAlign: 'left',
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10
        },
        outerCircle: {
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: theme.reversebackground,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8, // spacing between circle and label
        },
        circle: {
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: '#ccc',
            marginRight: 10,
            justifyContent: 'center',
            alignItems: 'center',
        },
        innerCircle: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.reversebackground,
        },
    });
};

export default TravelHistoryScreen;
