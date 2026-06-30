import React, { useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import ExpandableSection from '../../../../component/Card/ExpandableSection';
import { Button } from '../../../../component/Button';
import { useAppSelector, useAppDispatch } from '../../../../hooks/useStore';
import { visaApplicationTravelAdd } from '../../../../store/slices/visaApplication';
import { useNavigation } from '@react-navigation/native';
import { useAppNavigation } from '../../../../services/hooks';
import { Ionicons } from '@expo/vector-icons';
import { VisaApplicationFormState } from '../../../../types/VIsaApplication';
import ProgressDrawer from '../ui';
import { shallowEqual } from 'react-redux';
import { countryList } from '../../../../store/slices/country';
import Toast from 'react-native-toast-message';
import { cleanAdditionalInformation } from '../../../../utils/cleanPayload';
import dropdownOptions from '../../../../globalConstants/enum.json';

const ReviewApplicationScreen = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('window');
    const IS_SMALL_SCREEN = width < 375;
    const styles = getStyles(theme, insets, IS_SMALL_SCREEN);
    const dispatch = useAppDispatch();
    const navigation = useAppNavigation();

    useEffect(() => {
        dispatch(countryList());
    }, [dispatch]);
    
    const formData = useAppSelector(state => state.visaapplication.formData);
    const traveler = formData?.travelerForm;
    const InfoGroup = ({ children }) => (
        <View style={styles.infoGroup}>
            {children}
        </View>
    );
    const [countryModelListData, countryModelDataLoading] = useAppSelector(
        (state) => [
            state.country.countryModelListData,
            state.country.countryModelDataLoading,
        ],
        shallowEqual
    );

    // Get visa type list from Redux (if available)
    const [visaTypeListData] = useAppSelector(
        (state) => [state.visaType.visaTypeListData],
        shallowEqual
    );

    const getCountryNameById = (id: string) => {
        if (!id || id === '-') return '-';
        // Check if it's already a name (string that doesn't look like UUID)
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        const country = countryModelListData.find((country: any) => country.id === id || country.name === id);
        return country ? country.name : id ?? '-';
    };

    const getVisaTypeNameById = (id?: string) => {
        if (!id) return '-';
        // Check if it's already a name
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        const hit = visaTypeListData?.find((vt: any) => vt.id === id);
        return hit?.name ?? id ?? '-';
    };

    const getEnumLabel = (enumName: string, value?: string) => {
        if (!value) return '-';
        const enumArray = (dropdownOptions as any)[enumName];
        if (!enumArray) return value;
        const found = enumArray.find((item: any) => item.value === value);
        return found?.label ?? value;
    };

    const yesNo = (b?: boolean) => (b ? 'Yes' : 'No');
    const show = (v: any) => (v === undefined || v === null || v === '' ? '-' : String(v));

    const Info = ({ label, value }: { label: string; value?: React.ReactNode }) => (
        <View style={styles.row}>
            <Text style={styles.label} numberOfLines={IS_SMALL_SCREEN ? 2 : 1} ellipsizeMode="tail">• {label}:</Text>
            <Text style={styles.value}>{value ?? '-'}</Text>
        </View>
    );

    const handleSubmit = async () => {
        try {
            const traveler = formData.travelerForm;
            // Create a deep copy to avoid mutating frozen Redux state
            const travelerCopy = JSON.parse(JSON.stringify(traveler || {}));
            
            let payload: any = {
                ...travelerCopy,
                visaType: formData.visaType.id,
                bilateralVisaRule: formData.bilateralVisaRuleId,
            };

            // Ensure additionalInformation structure is correct
            if (!payload.additionalInformation) {
                payload.additionalInformation = {};
            }

            // Ensure financialInformation exists and is not empty
            if (!payload.additionalInformation.financialInformation) {
                payload.additionalInformation.financialInformation = {
                    sponsors: [],
                    sourceOfFund: {
                        sourceOfFund: '',
                        bankBalance: 0,
                        educationLoanAmount: 0
                    }
                };
            }

            // Ensure generalInformation exists with boolean values
            if (!payload.additionalInformation.generalInformation) {
                payload.additionalInformation.generalInformation = {
                    isFirstTimeInternationalTravaller: false,
                    isVisaRejectedBefore: false
                };
            } else {
                // Create a new object to avoid mutating frozen state
                payload.additionalInformation.generalInformation = {
                    ...payload.additionalInformation.generalInformation,
                    isVisaRejectedBefore: payload.additionalInformation.generalInformation.isVisaRejectedBefore !== undefined && 
                        payload.additionalInformation.generalInformation.isVisaRejectedBefore !== null
                        ? Boolean(payload.additionalInformation.generalInformation.isVisaRejectedBefore)
                        : false,
                    isFirstTimeInternationalTravaller: payload.additionalInformation.generalInformation.isFirstTimeInternationalTravaller !== undefined && 
                        payload.additionalInformation.generalInformation.isFirstTimeInternationalTravaller !== null
                        ? Boolean(payload.additionalInformation.generalInformation.isFirstTimeInternationalTravaller)
                        : false
                };
            }

            // Clean additionalInformation - remove empty/null values but keep required structure
            const cleaned = cleanAdditionalInformation(payload.additionalInformation);
            if (cleaned) {
                payload.additionalInformation = cleaned;
            }

            if (
                !payload.applicantInformations ||
                (Array.isArray(payload.applicantInformations) &&
                    payload.applicantInformations.length === 0)
            ) {
                delete payload.applicantInformations;
            }

            if (
                !payload.passportInformations ||
                (Array.isArray(payload.passportInformations) &&
                    payload.passportInformations.length === 0)
            ) {
                delete payload.passportInformations;
            }

            console.log("Final payload →", payload);

            await dispatch(visaApplicationTravelAdd(payload)).unwrap();
            navigation.navigate("Dashboard");
        } catch (error: any) {
            // Comprehensive error logging
            console.error('=== Travel Visa Application Submission Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error?.message);
            console.error('Error response:', error?.response);
            console.error('Error response data:', error?.response?.data);
            console.error('Error response status:', error?.response?.status);
            console.error('Error response headers:', error?.response?.headers);
            console.error('Error payload:', error?.payload);
            console.error('Error data:', error?.data);
            console.error('Full error stack:', error?.stack);
            console.error('===============================================');
            
            // Extract detailed error message
            const errorMessage = error?.response?.data?.message 
                || error?.data?.message 
                || error?.message 
                || error?.payload
                || 'Failed to submit visa application. Please try again.';
            
            // Log validation errors if present
            if (error?.response?.data?.errors || error?.data?.errors) {
                console.error('Validation errors:', error?.response?.data?.errors || error?.data?.errors);
            }
            
            Toast.show({
                type: 'error',
                text1: 'Submission Failed',
                text2: errorMessage,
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
                        progress={90}
                        size={36}
                        thickness={4}
                        activeStep={6}
                        label="View"
                        type="traveler"
                    />


                </View>
                <View style={styles.progressLine} /></View>

            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.heading}>Review Application Detail</Text>

                {/* Personal Information */}
                <ExpandableSection title="Personal Information">
                    <InfoGroup>
                        <Info
                            label="Name"
                            value={`${traveler?.myApplicantInformation?.firstName ?? ''} ${traveler?.myApplicantInformation?.middleName ?? ''} ${traveler?.myApplicantInformation?.lastName ?? ''}`
                                .replace(/\s+/g, ' ')
                                .trim()}
                        />
                        <Info label="Date of Birth" value={show(traveler?.myApplicantInformation?.dateOfBirth)} />
                        <Info label="Gender" value={getEnumLabel('GenderEnum', (traveler?.myApplicantInformation as any)?.gender) || show((traveler?.myApplicantInformation as any)?.gender)} />
                        <Info
                            label="Country of Birth"
                            value={getCountryNameById(traveler?.myPassportInformation?.countryOfBirth)}
                        />
                        <Info label="Email" value={show(traveler?.travelEmail)} />
                    </InfoGroup>

                    <InfoGroup>
                        <Info label="Passport Number" value={show(traveler?.myPassportInformation?.passportNumber)} />
                        <Info label="Nationality" value={getCountryNameById(traveler?.myPassportInformation?.nationality)} />
                        <Info
                            label="Passport Expiry Date"
                            value={show(traveler?.myPassportInformation?.passportExpiryDate)}
                        />
                    </InfoGroup>
                </ExpandableSection>

                {/* Travel Date & Plan */}
                <ExpandableSection title="Travel Date & Plan">
                    <InfoGroup>
                        <Info label="Travel Email" value={show(traveler?.travelEmail)} />
                        <Info label="Travel Mode" value={show(traveler?.travelDateMode)} />
                        {traveler?.travelDateMode === 'EXACT' && (
                            <Info label="Travel Date" value={show(traveler?.travelDate)} />
                        )}
                        {traveler?.travelDateMode === 'ESTIMATE' && (
                            <Info label="Travel Plan Estimate" value={show(traveler?.travelPlanEstimate)} />
                        )}
                    </InfoGroup>
                </ExpandableSection>

                {/* Travel Purpose */}
                <ExpandableSection title="Travel Purpose">
                    <InfoGroup>
                        <Info 
                            label="Travel Purpose" 
                            value={getEnumLabel('TravelPurposeEnum', traveler?.additionalInformation?.travelPurpose?.travelPurpose) || show(traveler?.additionalInformation?.travelPurpose?.travelPurpose)} 
                        />
                        <Info
                            label="Explanation"
                            value={show(traveler?.additionalInformation?.travelPurpose?.travelPurposeDescription)}
                        />
                    </InfoGroup>
                </ExpandableSection>

                {/* Financial Information */}
                <ExpandableSection title="Financial Information">
                    {traveler?.additionalInformation?.financialInformation?.sponsors && traveler.additionalInformation.financialInformation.sponsors.length > 0 && (
                        <InfoGroup>
                            <Text style={styles.sectionSubtitle}>Sponsors</Text>
                            {traveler.additionalInformation.financialInformation.sponsors.map((sponsor: any, idx: number) => (
                                <View key={idx} style={{ marginBottom: 16 }}>
                                    <Info label={`Sponsor ${idx + 1} - Relation`} value={getEnumLabel('FamilyRelationEnum', sponsor?.relation) || show(sponsor?.relation)} />
                                    <Info label={`Sponsor ${idx + 1} - Employment Status`} value={getEnumLabel('EmployymentStatusEnum', sponsor?.employmentStatus) || show(sponsor?.employmentStatus)} />
                                    {sponsor?.employmentStatus === 'EMPLOYED' && sponsor?.annualSalary && (
                                        <Info label={`Sponsor ${idx + 1} - Annual Salary`} value={show(sponsor?.annualSalary)} />
                                    )}
                                    {sponsor?.employmentStatus === 'SELF_EMPLOYED' && sponsor?.annualProfit && (
                                        <Info label={`Sponsor ${idx + 1} - Annual Profit`} value={show(sponsor?.annualProfit)} />
                                    )}
                                </View>
                            ))}
                        </InfoGroup>
                    )}
                    {traveler?.additionalInformation?.financialInformation?.sourceOfFund && (
                    <InfoGroup>
                            <Text style={styles.sectionSubtitle}>Source of Fund</Text>
                            <Info label="Source" value={getEnumLabel('SourceOfFundEnum', traveler.additionalInformation.financialInformation.sourceOfFund?.sourceOfFund) || show(traveler.additionalInformation.financialInformation.sourceOfFund?.sourceOfFund)} />
                            {traveler.additionalInformation.financialInformation.sourceOfFund?.sourceOfFund === 'BANK_BALANCE' && traveler.additionalInformation.financialInformation.sourceOfFund?.bankName && (
                                <Info label="Bank Name" value={show(traveler.additionalInformation.financialInformation.sourceOfFund.bankName)} />
                            )}
                            {traveler.additionalInformation.financialInformation.sourceOfFund?.sourceOfFund === 'BANK_BALANCE' && traveler.additionalInformation.financialInformation.sourceOfFund?.bankBalance !== undefined && (
                                <Info label="Bank Balance" value={show(traveler.additionalInformation.financialInformation.sourceOfFund.bankBalance)} />
                            )}
                            {traveler.additionalInformation.financialInformation.sourceOfFund?.sourceOfFund === 'EDUCATION_LOAN' && traveler.additionalInformation.financialInformation.sourceOfFund?.educationLoanAmount !== undefined && (
                                <Info label="Education Loan Amount" value={show(traveler.additionalInformation.financialInformation.sourceOfFund.educationLoanAmount)} />
                            )}
                    </InfoGroup>
                    )}
                </ExpandableSection>

                {/* Relatives Abroad */}
                <ExpandableSection title="Relatives Living Abroad">
                    {Array.isArray(traveler?.additionalInformation?.relativesLivingAbroad?.relatives) &&
                        traveler.additionalInformation.relativesLivingAbroad.relatives.map((r: any, idx: number) => (
                            <View key={idx} style={{ marginBottom: 12 }}>
                    <InfoGroup>
                                    <Info label="Family Relation" value={getEnumLabel('FamilyRelationEnum', r?.familyRelation) || show(r?.familyRelation)} />
                                    <Info label="Their Status" value={getEnumLabel('RelativeStatusEnum', r?.relativeStatus) || show(r?.relativeStatus)} />
                                    <Info label="Years of Living" value={show(r?.yearsOfLiving)} />
                                    {r?.numberOfRelatives !== undefined && <Info label="How Many?" value={show(r?.numberOfRelatives)} />}
                                </InfoGroup>
                            </View>
                        ))}
                </ExpandableSection>

                {/* Travel History */}
                <ExpandableSection title="Travel History">
                    <InfoGroup>
                        <Info
                            label="First Time International Traveller"
                            value={yesNo(traveler?.additionalInformation?.generalInformation?.isFirstTimeInternationalTravaller)}
                        />
                        <Info
                            label="Visa Rejected Before"
                            value={yesNo(traveler?.additionalInformation?.generalInformation?.isVisaRejectedBefore)}
                        />

                        {traveler?.additionalInformation?.travelHistory && (
                            <>
                                {traveler.additionalInformation.travelHistory.country && (
                                    <Info label="Country" value={getCountryNameById(traveler.additionalInformation.travelHistory.country)} />
                                )}
                                {(traveler.additionalInformation.travelHistory.visaTypes ?? []).map((t: any, i: number) => (
                                    <View key={`t-${i}`} style={{ marginTop: 12, marginBottom: 8 }}>
                                        {t?.visaType && <Info label="Visa Type" value={getVisaTypeNameById(t?.visaType)} />}
                                        {t?.totalApplications !== undefined && (
                                            <Info label="Total Applications" value={show(t?.totalApplications)} />
                                        )}
                                        {t?.accepted !== undefined && <Info label="Accepted" value={show(t?.accepted)} />}
                                        {t?.rejected !== undefined && <Info label="Rejected" value={show(t?.rejected)} />}
                            </View>
                        ))}
                            </>
                        )}
                    </InfoGroup>
                </ExpandableSection>



                {/* <View style={styles.feeBoxBlue}>
                    <Text style={styles.feeTitle}>For Estimate Only</Text>
                    <Text style={styles.feeText}>Final breakdown will appear if embassy fee payment is required at this stage.</Text>
                    <View style={styles.feeRow}>
                        <Text>Embassy Fee</Text>
                        <Text>NPR. 10,000</Text>
                    </View>
                    <View style={styles.feeRow}>
                        <Text>Government Fee</Text>
                        <Text>NPR. 2,000</Text>
                    </View>
                    <View style={styles.feeRow}>
                        <Text style={{ fontWeight: '600' }}>Total</Text>
                        <Text style={{ fontWeight: '600' }}>NPR. 12,000</Text>
                    </View>
                </View> */}

                {/* <View style={styles.feeBoxOrange}>
                    <Text style={styles.feeTitle}>No Payment Required Now</Text>
                    <Text style={styles.feeText}>You will be notified once your application has been successfully reviewed. If embassy fee payment is required, we will notify you accordingly.</Text>
                </View> */}

                <Button title="Submit Application" onPress={handleSubmit} style={styles.submitBtn} />
            </ScrollView>
        </>
    );
};

const getStyles = (theme, insets, isSmallScreen) => {
    const containerPaddingBottom = Math.max(120, insets.bottom + 100);
    const horizontalPadding = isSmallScreen ? 16 : 20;
    
    return StyleSheet.create({
        container: {
            padding: horizontalPadding,
            backgroundColor: theme.background,
            paddingBottom: containerPaddingBottom,
        },
        heading: {
            fontSize: isSmallScreen ? 16 : 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 10,
        },
        submitBtn: {
            marginTop: 20,
        },
        feeBoxBlue: {
            marginTop: 20,
            backgroundColor: '#E8F4FF',
            padding: isSmallScreen ? 12 : 16,
            borderRadius: 8,
        },
        feeBoxOrange: {
            marginTop: 20,
            backgroundColor: '#FFF5E5',
            padding: isSmallScreen ? 12 : 16,
            borderRadius: 8,
        },
        feeTitle: {
            fontWeight: '600',
            fontSize: isSmallScreen ? 13 : 14,
            marginBottom: 4,
        },
        feeText: {
            fontSize: isSmallScreen ? 12 : 13,
            color: '#666',
            marginBottom: 10,
        },
        infoGroup: {
            borderLeftWidth: 4,
            borderLeftColor: '#000',
            paddingLeft: isSmallScreen ? 10 : 12,
            marginBottom: 16,
            gap: 12
        },
        sectionSubtitle: {
            fontSize: isSmallScreen ? 13 : 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
            marginTop: 8,
        },
        feeRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginVertical: 2,
        },
        row: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: isSmallScreen ? 6 : 8,
            marginBottom: 8,
            alignItems: 'flex-start',
        },
        label: {
            fontWeight: '500',
            color: '#333',
            flexShrink: 1,
            flexGrow: 0,
            fontSize: isSmallScreen ? 13 : 14,
            minWidth: isSmallScreen ? 140 : 180,
            maxWidth: isSmallScreen ? 160 : 200,
        },
        value: {
            color: '#000',
            flex: 1,
            flexShrink: 0,
            textAlign: 'right',
            flexWrap: 'wrap',
            fontSize: isSmallScreen ? 13 : 14,
            marginLeft: isSmallScreen ? 4 : 8,
        },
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
            width: 390, // or '30%' based on how long you want it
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

    });
};

export default ReviewApplicationScreen;