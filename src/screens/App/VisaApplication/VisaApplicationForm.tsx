import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Modal, Image, InteractionManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Dropdown from '../../../component/DropDown';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { countryList } from '../../../store/slices/country';
import { shallowEqual } from 'react-redux';
import { Ionicons } from '@expo/vector-icons'; // or use any other icon library
import AppLayout from '../../../layouts/AppLayout';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import { visaTypeList, visaTypeListInfo } from '../../../store/slices/visaTypeSlice';
import { Button } from '../../../component/Button';
import { useAppNavigation } from '../../../services/hooks';
import plane from '../../../assets/PlaneIcon.png'
import Divider from '../../../component/Divider';
import { resetFormData, updateFormData } from '../../../store/slices/visaApplication';
import CustomCard from '../../../component/Card/customcard';
import { bilateralVisaRuleList } from '../../../store/slices/bilateralVisaRule';
import ProgressDrawer from './ui';
const VisaApplicationForm = ({ navigation }) => {
    const [nationality, setNationality] = useState(null);
    const [origin, setOrigin] = useState(null);
    const [destination, setDestination] = useState(null);
    const [visaType, setVisaType] = useState(null);
    const [bilateralvisaId, setBilateralvisaId] = useState(null);
    const dispatch = useAppDispatch();
    const { isDarkMode, toggleTheme } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const [showDrawer, setShowDrawer] = useState(false);
    const [isModalReady, setIsModalReady] = useState(false);
    
    // Calculate progress (0% since this is the first step)
    const progress = 0;
    const activeStep = 0;

    // Handle modal opening with deferred rendering for better performance
    const handleOpenDrawer = () => {
        setShowDrawer(true);
        // Defer heavy rendering until after the modal animation starts
        InteractionManager.runAfterInteractions(() => {
            setIsModalReady(true);
        });
    };

    const handleCloseDrawer = () => {
        setShowDrawer(false);
        setIsModalReady(false);
    };

    useEffect(() => {
        dispatch(resetFormData());
        dispatch(countryList());
    }, [dispatch]);

    const [countryModelListData, isLoading] = useAppSelector(
        (state) => [
            state.country.countryModelListData,
            state.country.countryModelDataLoading,
        ],
        shallowEqual
    );
    useEffect(() => {
        if (nationality && origin && destination) {
            const action = dispatch(visaTypeList({
                nationalityId: nationality.value || nationality,
                originId: origin.value || origin,
                destinationId: destination.value || destination,
            }));

            console.log('visaType', visaType);

        }
    }, [nationality, origin, destination]);

    useEffect(() => {
        if (nationality && origin && destination && visaType) {
            dispatch(
                bilateralVisaRuleList({
                    nationalityId: nationality.value || nationality,
                    originId: origin.value || origin,
                    destinationId: destination.value || destination,
                    visaType: visaType.value || visaType,
                })
            ).then((res) => {
                if (res?.payload?.data?.id) {
                    setBilateralvisaId(res.payload.data.id)
                }
            });
        }
    }, [nationality, origin, destination, visaType, dispatch]);





    const [visaTypeListData, visaTypeDataLoading] = useAppSelector(
        (state) => [
            state.visaType.visaTypeListData,
            state.visaType.visaTypeDataLoading,
        ],
        shallowEqual
    );
    const [selectedVisaInfo, setSelectedVisaInfo] = useState(null);

    useEffect(() => {
        if (visaType?.value) {
            dispatch(visaTypeListInfo({ id: visaType.value }))
                .unwrap()
                .then((res) => {
                    if (res?.data) {
                        setSelectedVisaInfo(res.data);
                    }
                });
        }
    }, [visaType]);


    const countries = Array.isArray(countryModelListData) ? countryModelListData : [];
    const visaTypeOptions = Array.isArray(visaTypeListData) ? visaTypeListData : [];
    const selectedVisaType = visaTypeOptions.find(
        (type) => String(type.id) === String(visaType?.value)
    );

    // Helper function to get country name by ID
    const getCountryNameById = (id: string | number) => {
        if (!id) return '';
        const country = countries.find((country) => String(country.id) === String(id));
        return country ? country.name : '';
    };



    return (

        <KeyboardAvoidingView
            style={styles.wrapper}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}

        >
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} style={styles.back} />
            </TouchableOpacity>

            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>What are your travel plans?</Text>

                    <View>
                        <Text style={styles.label}>Nationality</Text>
                        <Dropdown
                            icon="globe"
                            placeholder="Choose Nationality"
                            options={countries.map((country) => ({
                                label: country.name,
                                value: country.id,
                                imageUrl: country.countryFlag,
                            }))}
                            selected={nationality}
                            onSelect={(value) => setNationality(value)}
                            searchable={true}
                        />
                    </View>

                    <View>
                        <Text style={styles.label}>My Passport is from</Text>
                        <Dropdown
                            icon="globe"
                            placeholder="Choose Location"
                            options={countries.map((country) => ({
                                label: country.name,
                                value: country.id,
                                imageUrl: country.countryFlag,
                            }))}
                            selected={origin}
                            onSelect={(value) => setOrigin(value)}
                            searchable={true}
                        />
                    </View>

                    <View>
                        <Text style={styles.label}>I'm going to</Text>
                        <Dropdown
                            icon={plane}
                            placeholder="Choose Location"
                            options={countries
                                .filter((country) => country.id !== origin?.value)
                                .map((country) => ({
                                    label: country.name,
                                    value: country.id,
                                    imageUrl: country.countryFlag,
                                }))}
                            selected={destination}
                            onSelect={(value) => setDestination(value)}
                            searchable={true}
                        />
                    </View>

                    {nationality && origin && destination && (
                        <View>
                            <Text style={styles.label}>Visa Type</Text>
                            {visaTypeDataLoading ? (
                                <View style={styles.loadingContainer}>
                                    <Text style={styles.loadingText}>Loading visa types...</Text>
                                </View>
                            ) : visaTypeOptions.length > 0 ? (
                            <Dropdown
                                icon={plane}
                                placeholder="Choose Visa Type"
                                options={visaTypeOptions.map((type) => ({
                                    label: type.name,
                                    value: String(type.id),
                                }))}
                                selected={visaType}
                                onSelect={(value) => setVisaType(value)}
                            />
                            ) : (
                                <View style={styles.noVisaTypeContainer}>
                                    <Text style={styles.noVisaTypeText}>
                                        No visa types available for {getCountryNameById(nationality.value || nationality)} passport holder traveling from {getCountryNameById(origin.value || origin)} to {getCountryNameById(destination.value || destination)} yet.
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}
                    {selectedVisaType && (
                        <CustomCard style={{ borderWidth: 0, shadowColor: 'transparent', elevation: 0 }}>
                            <Text style={styles.visaHeader}>
                                {selectedVisaType.name} - {selectedVisaType.validityPeriod} years, multiple entries
                            </Text>

                            <View style={styles.detailBlock}>
                                <Ionicons name="calendar-outline" size={18} style={styles.icon} />
                                <View>
                                    <Text style={styles.detailLabel}>Validity</Text>
                                    <Text style={styles.detailValue}>Up to {selectedVisaType.validityPeriod} years multiple entry</Text>
                                </View>
                            </View>

                            <View style={styles.detailBlock}>
                                <Ionicons name="information-circle-outline" size={18} style={styles.icon} />
                                <View>
                                    <Text style={styles.detailLabel}>Purpose</Text>
                                    <Text style={styles.detailValue}>{selectedVisaType.description}</Text>
                                </View>
                            </View>

                            <View style={styles.detailBlock}>
                                <Ionicons name="time-outline" size={18} style={styles.icon} />
                                <View>
                                    <Text style={styles.detailLabel}>Stay Duration</Text>
                                    <Text style={styles.detailValue}>Up to {selectedVisaType.maxStayPeriod} days per visit</Text>
                                </View>
                            </View>

                            <View style={styles.detailBlock}>
                                <Ionicons name="checkmark-circle-outline" size={18} style={styles.icon} />
                                <View>
                                    <Text style={styles.detailLabel}>Eligibility</Text>
                                    <Text style={styles.detailValue}>
                                        {selectedVisaType.eligibilityCriteria || 'Not decided'}
                                    </Text>
                                </View>
                            </View>

                            {/* <View style={styles.detailBlock}>
                                <Ionicons name="card-outline" size={18} style={styles.icon} />
                                <View>
                                    <Text style={styles.detailLabel}>Estimated Fee</Text>
                                    <Text style={styles.detailValue}>${selectedVisaType.baseFee} USD / NRs. {Number(selectedVisaType.baseFee * 135).toLocaleString()}</Text>
                                </View>
                            </View> */}

                                <Modal
                                    visible={showDrawer}
                                    animationType="slide"
                                    transparent={true}
                                onRequestClose={handleCloseDrawer}
                                >
                                    <View style={styles.fullScreenModal}>
                                        <View style={styles.drawerContent}>
                                        {isModalReady ? (
                                            <ScrollView 
                                                contentContainerStyle={{ padding: 16, gap: 16 }}
                                                removeClippedSubviews={true}
                                                keyboardShouldPersistTaps="handled"
                                                showsVerticalScrollIndicator={true}
                                            >
                                                <TouchableOpacity style={styles.backButton} onPress={handleCloseDrawer}>
                                                    <Ionicons name="chevron-back-outline" size={24} style={styles.back} />
                                                </TouchableOpacity>
                                                {/* 1. Visa Summary */}
                                                <CustomCard>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>{selectedVisaType?.name}</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="calendar-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Validity</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.basicInfo?.validity} year(s) after visa issued
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="calendar-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Max Stay Duration</Text>
                                                            <Text style={styles.summaryValue}>
                                                                Up to {selectedVisaInfo?.basicInfo?.maxStayDuration} days per visit
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="calendar-clear-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Extendable</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.basicInfo?.isExtendable || 'Not specified'}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </CustomCard>

                                                {/* 2. Processing & Fees */}
                                                <CustomCard>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>Processing & Fees</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="card-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Base Fee:</Text>
                                                            <Text style={styles.summaryValue}>
                                                                NPR. {selectedVisaInfo?.processingAndFees?.baseFee}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="time-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Processing Time</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.processingAndFees?.processingTime}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="trending-up-outline" size={26} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Success Rate</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.processingAndFees?.successRate}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </CustomCard>

                                                {/* 3. Requirements */}
                                                <CustomCard>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>Requirements</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="finger-print-outline" size={26} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Biometrics</Text>
                                                            <Text style={styles.summaryValueRed}>
                                                                {selectedVisaInfo?.requirements?.biometrics || 'Not specified'}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="chatbubble-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Interview</Text>
                                                            <Text style={styles.summaryValueRed}>
                                                                {selectedVisaInfo?.requirements?.interview || 'Not specified'}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </CustomCard>

                                                {/* 4. Eligibility Criteria */}
                                                <CustomCard>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>Eligibility Criteria</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>
                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="calendar-clear-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Minimum Age</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.eligibilityCriteria?.minimumAge}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="school-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Education Level</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.eligibilityCriteria?.educationLevel}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="language-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Language Requirement</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.eligibilityCriteria?.languageRequirement}
                                                            </Text>
                                                        </View>
                                                    </View>

                                                    <View style={styles.summaryRow}>
                                                        <View style={styles.iconBox}>
                                                            <Ionicons name="cash-outline" size={20} color={theme.text} />
                                                        </View>
                                                        <View>
                                                            <Text style={styles.summaryLabel}>Financial Proof</Text>
                                                            <Text style={styles.summaryValue}>
                                                                {selectedVisaInfo?.eligibilityCriteria?.financialProof}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </CustomCard>

                                                {/* 5. Required Documents */}
                                                <CustomCard>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>Required Documents</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>
                                                    {Array.isArray(selectedVisaInfo?.requiredDocuments) &&
                                                        selectedVisaInfo.requiredDocuments.map((doc, index) => (
                                                            <View key={index} style={styles.item}>
                                                                <Image
                                                                    source={require('../../../assets/check-circle.png')}
                                                                    style={styles.icon}
                                                                    resizeMode="contain"
                                                                />
                                                                <Text style={styles.summaryValue}>{doc.displayName}</Text>
                                                            </View>
                                                        ))}
                                                </CustomCard>

                                                {/* 6. Description */}
                                                <CustomCard height={343}>
                                                    <View style={styles.cardHeaderSection}>
                                                    <Text style={styles.visaTitle}>Description</Text>
                                                        <Divider color={theme.subtext} thickness={1} style={styles.cardDivider} />
                                                    </View>
                                                    <Text style={styles.descriptionText}>
                                                        {selectedVisaInfo?.description || 'No description available.'}
                                                    </Text>
                                                </CustomCard>

                                                {/* 6. Description */}
                                                {/* <CustomCard height={343}>
                                                    <Text style={styles.visaTitle}>Description</Text>
                                                    <Divider color="#8C8D8D"
                                                        thickness={1}
                                                        length={365} />
                                                    <Text style={styles.descriptionText}>
                                                        {selectedVisaType?.description || 'This visa allows international students to study abroad at recognized institutions and provides temporary residence status for the duration of their studies.'}
                                                    </Text>
                                                </CustomCard> */}

                                                <Button title="Start My Application" onPress={() => {
                                                    if (!selectedVisaType) return;

                                                    const isStudent = selectedVisaType.name?.toLowerCase().includes('student');
                                                    console.log('test');
                                                    handleCloseDrawer();
                                                    navigation.navigate(isStudent ? 'StudentApplicationInformation' : 'ApplicationInformation', {
                                                        nationality,
                                                        origin,
                                                        destination,
                                                        visaType: selectedVisaType,
                                                        bilateralVisaRuleId: bilateralvisaId,

                                                    });
                                                }} />
                                            </ScrollView>
                                        ) : (
                                            <View style={styles.modalLoadingContainer}>
                                                <Text style={styles.modalLoadingText}>Loading...</Text>
                                            </View>
                                        )}
                                        </View>
                                    </View>
                                </Modal>

                        </CustomCard>
                    )}
                </ScrollView>
                <View style={styles.buttonWrapper}>
                    {selectedVisaType && (
                        <Button title="View More ↓" variant="text" onPress={handleOpenDrawer} />
                    )}

                    <Button
                        title="Save & Continue"
                        onPress={() => {
                            if (!selectedVisaType) return;

                            const isStudent = selectedVisaType.name?.toLowerCase().includes('student');

                            dispatch(updateFormData({
                                nationality,
                                origin,
                                destination,
                                visaType: selectedVisaType,
                                bilateralVisaRuleId: bilateralvisaId,
                            }));

                            navigation.navigate(isStudent ? 'StudentApplicationInformation' : 'ApplicationInformation');


                        }}
                    />
                </View>
            </View>


        </KeyboardAvoidingView >

    );
};

const getStyles = (theme: any, insets: any) =>
    StyleSheet.create({
        wrapper: {
            flex: 1,
            backgroundColor: theme.background,
            paddingHorizontal: 10,
        },
        backButton: {
            marginTop: 50,
            marginLeft: 20,
        },
        scrollContent: {
            paddingHorizontal: 20,
            paddingBottom: 20,
            gap: 16,

        },
        container: {
            flex: 1,
            justifyContent: 'space-between',
            marginTop: 32,
        },
        buttonWrapper: {
            paddingHorizontal: 20,
            paddingVertical: 12,
            // borderTopWidth: 1,
            marginBottom: Math.max(32, insets.bottom + 12),

        },
        itemText: {
            marginLeft: 10,

            fontFamily: 'Poppins',
            fontSize: 14,
            fontWeight: '400',
            color: theme.text,
            lineHeight: 21,
            // width: '100%',
        },
        item: {
            backgroundColor: theme.iconBackGroundColor,
            paddingVertical: 12,
            paddingHorizontal: 12,
            borderRadius: 12,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
        },
        title: {
            width: 304,
            height: 29,
            fontSize: 24,
            fontWeight: '600',
            lineHeight: 28.8,
            letterSpacing: -0.48,
            textAlign: 'center',
            color: theme.text,
            marginBottom: 32,
        },
        back: {
            color: theme.text,
        },
        label: {
            fontSize: 14,
            fontWeight: '400',
            lineHeight: 18.2,
            color: theme.text,
            marginBottom: 10,
        },

        detailsCard: {
            marginTop: 5,
            backgroundColor: theme.background,
            padding: 16,
            borderRadius: 12,
            gap: 16,
        },

        visaHeader: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 4,
        },

        detailBlock: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
        },

        icon: {
            color: theme.textSecondary,
            marginTop: 2,
        },

        detailLabel: {
            fontSize: 13,
            fontWeight: '400',
            color: theme.text,
        },

        detailValue: {
            fontSize: 13,
            fontWeight: '300',
            fontStyle: 'italic',
            color: theme.textSecondary,
            marginTop: 2,
        },

        fullScreenModal: {
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            paddingHorizontal: 10,
        },

        drawerOverlay: {
            ...StyleSheet.absoluteFillObject,
        },

        drawerContent: {
            backgroundColor: theme.background,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingBottom: 30,
            maxHeight: '100%',
            flex: 1,
        },
        modalLoadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 40,
        },
        modalLoadingText: {
            fontSize: 16,
            color: theme.text,
            fontFamily: 'Poppins',
        },
        summaryLabel: {
            fontFamily: 'Poppins',
            fontSize: 12,
            fontWeight: '500',
            color: theme.subtext,
            marginTop: 1,
            marginBottom: 2,
        },

        summaryRow: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
        },

        iconBox: {
            width: 46,
            height: 47,
            borderRadius: 9,
            backgroundColor: theme.iconBackGroundColor,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 1,
        },


        summaryValue: {
            fontFamily: 'Poppins',
            fontSize: 14,
            fontWeight: '400',
            color: theme.text,
            lineHeight: 21,
            width: '100%',
        },
        summaryValueRed: {
            fontFamily: 'Poppins',
            fontSize: 14,
            fontWeight: '400',
            color: theme.errorText,
            lineHeight: 21,
            width: 174,
        },
        drawerHandle: {
            alignSelf: 'center',
            width: 40,
            height: 5,
            backgroundColor: '#ccc',
            borderRadius: 3,
            marginVertical: 10,
        },

        drawerTitle: {
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 12,
            color: theme.text,
        },
        card: {
            backgroundColor: theme.cardBackground || theme.background,
            padding: 16,
            borderRadius: 12,
            marginBottom: 20,
            gap: 8,
        },
        cardHeaderSection: {
            marginBottom: 12,
        },
        visaTitle: {
            fontSize: 16,
            fontWeight: '600',
            marginBottom: 12,
            color: theme.text,
        },
        cardDivider: {
            width: '100%',
        },
        descriptionText: {
            fontFamily: 'Poppins',
            fontSize: 14,
            fontWeight: '400',
            color: theme.text,
            lineHeight: 18,
        },
        loadingContainer: {
            padding: 16,
            alignItems: 'center',
            justifyContent: 'center',
        },
        loadingText: {
            fontSize: 14,
            color: theme.subtext,
            fontStyle: 'italic',
        },
        noVisaTypeContainer: {
            padding: 16,
            backgroundColor: theme.inputBackground,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.borderColor,
        },
        noVisaTypeText: {
            fontSize: 14,
            color: theme.subtext,
            lineHeight: 20,
            textAlign: 'center',
        },


    });

export default VisaApplicationForm;
