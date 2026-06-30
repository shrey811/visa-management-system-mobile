import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import ExpandableSection from '../../../../component/Card/ExpandableSection';
import { Button } from '../../../../component/Button';
import { useAppSelector, useAppDispatch } from '../../../../hooks/useStore';
import { visaApplicationStudentAdd } from '../../../../store/slices/visaApplication';
import { useAppNavigation } from '../../../../services/hooks';
import { Ionicons } from '@expo/vector-icons';
import { shallowEqual } from 'react-redux';
import ProgressDrawer from '../ui';
import Toast from 'react-native-toast-message';
import { cleanAdditionalInformation } from '../../../../utils/cleanPayload';
import dropdownOptions from '../../../../globalConstants/enum.json';
import { stateCountryList } from '../../../../store/slices/state';
import { universitiesIDList } from '../../../../store/slices/universities';
import { collegeUniversitiesList } from '../../../../store/slices/college';
import { courseCollegeList } from '../../../../store/slices/course';

const ReviewStudentApplicationScreen = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const { width } = Dimensions.get('window');
    const IS_SMALL_SCREEN = width < 375;
    const styles = getStyles(theme, insets, IS_SMALL_SCREEN);
    const dispatch = useAppDispatch();
    const navigation = useAppNavigation();

    const [countryModelListData] = useAppSelector(
        (state) => [state.country.countryModelListData],
        shallowEqual
    );

    const formData = useAppSelector((state) => state.visaapplication.formData);
    const student = formData?.studentForm;

    // Get visa type list from Redux (if available)
    const [visaTypeListData] = useAppSelector(
        (state) => [state.visaType.visaTypeListData],
        shallowEqual
    );

    // State for college-related data lookups
    const [statesMap, setStatesMap] = useState<Record<string, string>>({});
    const [universitiesMap, setUniversitiesMap] = useState<Record<string, string>>({});
    const [collegesMap, setCollegesMap] = useState<Record<string, string>>({});
    const [coursesMap, setCoursesMap] = useState<Record<string, string>>({});

    // helpers
    const getCountryNameById = (id?: string) => {
        if (!id) return '-';
        // Check if it's already a name (string that doesn't look like UUID)
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        const hit = countryModelListData?.find((c: any) => c.id === id || c.name === id);
        return hit?.name ?? id ?? '-';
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

    // Helper functions to get names by ID
    const getStateNameById = (id?: string) => {
        if (!id) return '-';
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        return statesMap[id] ?? id ?? '-';
    };

    const getUniversityNameById = (id?: string) => {
        if (!id) return '-';
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        return universitiesMap[id] ?? id ?? '-';
    };

    const getCollegeNameById = (id?: string) => {
        if (!id) return '-';
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        return collegesMap[id] ?? id ?? '-';
    };

    const getCourseNameById = (id?: string) => {
        if (!id) return '-';
        if (typeof id === 'string' && !id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
            return id; // Already a name
        }
        return coursesMap[id] ?? id ?? '-';
    };

    // Fetch college-related data based on form data
    useEffect(() => {
        const fetchCollegeData = async () => {
            const countryId = formData?.destination?.value;
            if (!countryId || !student?.collegeInformations?.length) return;

            // Fetch all states for the country
            try {
                const stateAction = await dispatch(stateCountryList(countryId));
                if (stateAction?.payload?.data) {
                    const states = stateAction.payload.data;
                    const newStatesMap: Record<string, string> = {};
                    states.forEach((s: any) => {
                        newStatesMap[s.id] = s.stateName;
                    });
                    setStatesMap(newStatesMap);

                    // For each college information, fetch universities, colleges, and courses
                    const uniqueStateIds = [...new Set(student.collegeInformations.map((c: any) => c.interestedState).filter(Boolean))];
                    const uniqueUniversityIds = [...new Set(student.collegeInformations.map((c: any) => c.interestedUniversity).filter(Boolean))];
                    const uniqueCollegeIds = [...new Set(student.collegeInformations.map((c: any) => c.interestedCollege).filter(Boolean))];

                    // Fetch universities for each state
                    const newUniversitiesMap: Record<string, string> = {};
                    for (const stateId of uniqueStateIds) {
                        try {
                            const univAction = await dispatch(universitiesIDList(stateId));
                            if (univAction?.payload?.data) {
                                univAction.payload.data.forEach((u: any) => {
                                    newUniversitiesMap[u.id] = u.universityName;
                                });
                            }
                        } catch (err) {
                            console.error(`Error fetching universities for state ${stateId}:`, err);
                        }
                    }
                    setUniversitiesMap(newUniversitiesMap);

                    // Fetch colleges for each university
                    const newCollegesMap: Record<string, string> = {};
                    for (const universityId of uniqueUniversityIds) {
                        try {
                            const collegeAction = await dispatch(collegeUniversitiesList(universityId));
                            if (collegeAction?.payload?.data) {
                                collegeAction.payload.data.forEach((c: any) => {
                                    newCollegesMap[c.id] = c.collegeName;
                                });
                            }
                        } catch (err) {
                            console.error(`Error fetching colleges for university ${universityId}:`, err);
                        }
                    }
                    setCollegesMap(newCollegesMap);

                    // Fetch courses for each college
                    const newCoursesMap: Record<string, string> = {};
                    for (const collegeId of uniqueCollegeIds) {
                        try {
                            const courseAction = await dispatch(courseCollegeList(collegeId));
                            if (courseAction?.payload?.data) {
                                courseAction.payload.data.forEach((c: any) => {
                                    newCoursesMap[c.id] = c.courseName;
                                });
                            }
                        } catch (err) {
                            console.error(`Error fetching courses for college ${collegeId}:`, err);
                        }
                    }
                    setCoursesMap(newCoursesMap);
                }
            } catch (err) {
                console.error('Error fetching college data:', err);
            }
        };

        fetchCollegeData();
    }, [formData?.destination?.value, student?.collegeInformations, dispatch]);

    const yesNo = (b?: boolean) => (b ? 'Yes' : 'No');
    const show = (v: any) => (v === undefined || v === null || v === '' ? '-' : String(v));

    const InfoGroup = ({ children }: { children: React.ReactNode }) => (
        <View style={styles.infoGroup}>{children}</View>
    );

    const Info = ({ label, value }: { label: string; value?: React.ReactNode }) => (
        <View style={styles.row}>
            <Text style={styles.label} numberOfLines={IS_SMALL_SCREEN ? 2 : 1} ellipsizeMode="tail">• {label}:</Text>
            <Text style={styles.value}>{value ?? '-'}</Text>
        </View>
    );

    const handleSubmit = async () => {
        try {
            // Create a deep copy to avoid mutating frozen Redux state
            const studentCopy = JSON.parse(JSON.stringify(student || {}));
            
            let payload: any = {
                ...studentCopy,
                visaType: formData?.visaType?.id,
                bilateralVisaRule: formData?.bilateralVisaRuleId,
            };

            // Transform applicantInformations (plural) to applicantInformation (singular) for API
            if (payload.applicantInformations) {
                payload.applicantInformation = payload.applicantInformations;
                delete payload.applicantInformations;
            }

            // Transform graduationYear to ISO date format if it exists
            if (payload.additionalInformation?.academicBackground?.graduationYear) {
                const year = payload.additionalInformation.academicBackground.graduationYear;
                // If it's just a year string (e.g., "2020"), convert to ISO date
                if (typeof year === 'string' && year.length === 4 && /^\d{4}$/.test(year)) {
                    payload.additionalInformation.academicBackground = {
                        ...payload.additionalInformation.academicBackground,
                        graduationYear: `${year}-06-01T00:00:00.000Z`
                    };
                }
            }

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

            console.log('Student application payload:', JSON.stringify(payload, null, 2));
            
            await dispatch(visaApplicationStudentAdd(payload)).unwrap();
            navigation.navigate('Dashboard');
        } catch (error: any) {
            // Comprehensive error logging
            console.error('=== Student Visa Application Submission Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error?.message);
            console.error('Error response:', error?.response);
            console.error('Error response data:', error?.response?.data);
            console.error('Error response status:', error?.response?.status);
            console.error('Error response headers:', error?.response?.headers);
            console.error('Error payload:', error?.payload);
            console.error('Error data:', error?.data);
            console.error('Full error stack:', error?.stack);
            console.error('Payload sent:', {
                ...student,
                visaType: formData?.visaType?.id,
                bilateralVisaRule: formData?.bilateralVisaRuleId,
            });
            console.error('================================================');
            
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

    const acad = student?.additionalInformation?.academicBackground;
    const fin = student?.additionalInformation?.financialInformation;
    const gen = student?.additionalInformation?.generalInformation;
    const relatives = student?.additionalInformation?.relativesLivingAbroad?.relatives ?? [];
    const travels = Array.isArray(student?.additionalInformation?.travelHistory)
        ? student?.additionalInformation?.travelHistory
        : [];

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
                        type="student"
                    />


                </View>
                <View style={styles.progressLine} /></View>

            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.heading}>Review Application Detail</Text>

                {/* Personal */}
                <ExpandableSection title="Personal Information">
                    <InfoGroup>
                        <Info
                            label="Name"
                            value={`${student?.applicantInformations?.firstName ?? ''} ${student?.applicantInformations?.middleName ?? ''} ${student?.applicantInformations?.lastName ?? ''}`
                                .replace(/\s+/g, ' ')
                                .trim()}
                        />
                        <Info label="Date of Birth" value={show(student?.applicantInformations?.dateOfBirth)} />
                        <Info
                            label="Country of Birth"
                            value={getCountryNameById(student?.passportInformation?.countryOfBirth)}
                        />
                        {/* <Info label="Place of Birth" value={show(student?.passportInformation?.placeOfBirth)} /> */}
                        <Info label="Email" value={show(student?.degreeRequirement?.degreeEmail)} />
                    </InfoGroup>

                    <InfoGroup>
                        <Info label="Passport Number" value={show(student?.passportInformation?.passportNumber)} />
                        <Info label="Nationality" value={getCountryNameById(student?.passportInformation?.nationality)} />
                        <Info
                            label="Passport Expiry Date"
                            value={show(student?.passportInformation?.passportExpiryDate)}
                        />
                    </InfoGroup>
                </ExpandableSection>

                {/* Degree */}
                <ExpandableSection title="Degree Detail">
                    <InfoGroup>
                        <Info label="Degree Type" value={getEnumLabel('EducationLevelEnum', student?.degreeRequirement?.degreeType) || show(student?.degreeRequirement?.degreeType)} />
                        <Info label="Intake Term" value={show(student?.degreeRequirement?.intakeTerm)} />
                        <Info label="English Test" value={show(student?.degreeRequirement?.englishTest)} />
                        <Info
                            label={`${student?.degreeRequirement?.englishTest ?? 'Test'} Score`}
                            value={show(student?.degreeRequirement?.overallScore)}
                        />
                    </InfoGroup>
                </ExpandableSection>

                {/* Interested Colleges */}
                <ExpandableSection title="Interested College Detail">
                    {(student?.collegeInformations ?? []).map((c: any, i: number) => (
                        <View key={`${i}`}>
                            <InfoGroup>
                                <Info label="Interested State" value={getStateNameById(c?.interestedState)} />
                                <Info label="Interested University" value={getUniversityNameById(c?.interestedUniversity)} />
                                <Info label="Interested College" value={getCollegeNameById(c?.interestedCollege)} />
                                <Info label="Interested Course" value={getCourseNameById(c?.interestedCourse)} />
                            </InfoGroup>
                        </View>
                    ))}
                </ExpandableSection>

                {/* Academic Background */}
                <ExpandableSection title="Academic Background">
                    <InfoGroup>
                        <Info label="Education Level" value={getEnumLabel('EducationLevelEnum', acad?.educationLevel) || show(acad?.educationLevel)} />
                        <Info label="Graduation Year" value={show(acad?.graduationYear)} />
                        <Info label="GPA/Percentage" value={show(acad?.gpa || acad?.percentage)} />

                    </InfoGroup>
                    <InfoGroup>
                        <Info label="Study Gap" value={yesNo(acad?.hasStudyGap)} />
                        {acad?.hasStudyGap ? (
                            <>
                                <Info label="Gap Reason" value={getEnumLabel('StudyGapReasonEnum', acad?.studyGapReason) || show(acad?.studyGapReason)} />
                                <Info label="Gap Activities" value={show(acad?.studyGapActivities)} />
                            </>
                        ) : null}
                    </InfoGroup>
                </ExpandableSection>

                {/* Relatives Abroad */}
                <ExpandableSection title="Relatives Living Abroad">
                    {Array.isArray(relatives) &&
                        relatives.map((r: any, idx: number) => (
                            <View key={idx} style={{ marginBottom: 12 }}>
                                <InfoGroup>
                                    <Info label="Family Relation" value={getEnumLabel('FamilyRelationEnum', r?.familyRelation) || show(r?.familyRelation)} />
                                    <Info label="Their Status" value={getEnumLabel('RelativeStatusEnum', r?.relativeStatus) || show(r?.relativeStatus)} />
                                    <Info label="Years of Living" value={show(r?.yearsOfLiving)} />
                                    {/* If your data has "how many", include here only if present */}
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
                            value={yesNo(gen?.isFirstTimeInternationalTravaller)}
                        />

                        {travels.map((t: any, i: number) => (
                            <View key={`t-${i}`} style={{ marginTop: 12, marginBottom: 8 }}>
                                {t?.country && <Info label="Country" value={getCountryNameById(t?.country)} />}
                                {t?.visaType && <Info label="Visa Type" value={getVisaTypeNameById(t?.visaType)} />}
                                {t?.totalApplications !== undefined && (
                                    <Info label="Total Applications" value={show(t?.totalApplications)} />
                                )}
                                {t?.accepted !== undefined && <Info label="Accepted" value={show(t?.accepted)} />}
                                {t?.rejected !== undefined && <Info label="Rejected" value={show(t?.rejected)} />}
                            </View>
                        ))}
                    </InfoGroup>
                </ExpandableSection>

                {/* Financial Information */}
                <ExpandableSection title="Financial Information">
                    {fin?.sponsors && fin.sponsors.length > 0 && (
                    <InfoGroup>
                            <Text style={styles.sectionSubtitle}>Sponsors</Text>
                            {fin.sponsors.map((sponsor: any, idx: number) => (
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
                    {fin?.sourceOfFund && (
                    <InfoGroup>
                            <Text style={styles.sectionSubtitle}>Source of Fund</Text>
                            <Info label="Source" value={getEnumLabel('SourceOfFundEnum', fin.sourceOfFund?.sourceOfFund) || show(fin.sourceOfFund?.sourceOfFund)} />
                            {fin.sourceOfFund?.sourceOfFund === 'BANK_BALANCE' && fin.sourceOfFund?.bankName && (
                                <Info label="Bank Name" value={show(fin.sourceOfFund.bankName)} />
                            )}
                            {fin.sourceOfFund?.sourceOfFund === 'BANK_BALANCE' && fin.sourceOfFund?.bankBalance !== undefined && (
                                <Info label="Bank Balance" value={show(fin.sourceOfFund.bankBalance)} />
                            )}
                            {fin.sourceOfFund?.sourceOfFund === 'EDUCATION_LOAN' && fin.sourceOfFund?.educationLoanAmount !== undefined && (
                                <Info label="Education Loan Amount" value={show(fin.sourceOfFund.educationLoanAmount)} />
                            )}
                    </InfoGroup>
                    )}
                </ExpandableSection>

                {/* Fee boxes (static UI) */}
                {/* <View style={styles.feeBoxBlue}>
                    <Text style={styles.feeTitle}>For Estimate Only</Text>
                    <Text style={styles.feeText}>
                        Final breakdown will appear if embassy fee payment is required at this stage.
                    </Text>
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
{/* 
                <View style={styles.feeBoxOrange}>
                    <Text style={styles.feeTitle}>No Payment Required Now</Text>
                    <Text style={styles.feeText}>
                        You will be notified once your application has been successfully reviewed. If embassy fee
                        payment is required, we will notify you accordingly.
                    </Text>
                </View> */}

                <Button title="Submit Application" onPress={handleSubmit} style={styles.submitBtn} />
            </ScrollView>
        </>
    );
};

const getStyles = (theme: any, insets: any, isSmallScreen: boolean) => {
    const containerPaddingBottom = Math.max(120, insets.bottom + 100);
    const horizontalPadding = isSmallScreen ? 16 : 20;
    
    return StyleSheet.create({
        container: { padding: horizontalPadding, backgroundColor: theme.background, paddingBottom: containerPaddingBottom },
        heading: { fontSize: isSmallScreen ? 16 : 18, fontWeight: '600', color: theme.text, marginBottom: 10 },
        submitBtn: { marginTop: 20 },
        feeBoxBlue: { marginTop: 20, backgroundColor: '#E8F4FF', padding: isSmallScreen ? 12 : 16, borderRadius: 8 },
        feeBoxOrange: { marginTop: 20, backgroundColor: '#FFF5E5', padding: isSmallScreen ? 12 : 16, borderRadius: 8 },
        feeTitle: { fontWeight: '600', fontSize: isSmallScreen ? 13 : 14, marginBottom: 4 },
        feeText: { fontSize: isSmallScreen ? 12 : 13, color: '#666', marginBottom: 10 },
        feeRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 },
        row: { flexDirection: 'row', justifyContent: 'space-between', gap: isSmallScreen ? 6 : 8, marginBottom: 8, alignItems: 'flex-start' },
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
        infoGroup: { borderLeftWidth: 4, borderLeftColor: '#000', paddingLeft: isSmallScreen ? 10 : 12, marginBottom: 16, gap: 12 },
        sectionSubtitle: {
            fontSize: isSmallScreen ? 13 : 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
            marginTop: 8,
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

export default ReviewStudentApplicationScreen;
