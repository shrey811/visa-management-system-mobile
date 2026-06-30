import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import Dropdown from '../../../../component/DropDown';
import InputBox from '../../../../component/Input';
import { Button } from '../../../../component/Button';
import CustomCard from '../../../../component/Card/customcard';
import { useAppDispatch } from '../../../../hooks/useStore';
import { updateStudentForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';
import dropdownOptions from '../../../../globalConstants/enum.json';

const StudentRiskInformationScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();

    // Single state for all fields
    const [formData, setFormData] = useState({
        educationLevel: null,
        gpa: '',
        graduationYear: '',
        hasGap: null,
        gapReason: null,
        returnPlans: '',
    });

    const [sponsors, setSponsors] = useState([{
        relation: null,
        employmentStatus: null,
        annualSalary: '',
        annualProfit: ''
    }]);
    const [sourceOfFund, setSourceOfFund] = useState(null);
    const [bankName, setBankName] = useState('');
    const [bankBalance, setBankBalance] = useState('');
    const [educationLoanAmount, setEducationLoanAmount] = useState('');
    const [errors, setErrors] = useState<{
        educationLevel?: string;
        gpa?: string;
        graduationYear?: string;
        hasGap?: string;
        gapReason?: string;
        returnPlans?: string;
        sponsors?: string;
        sourceOfFund?: string;
        bankName?: string;
        bankBalance?: string;
        educationLoanAmount?: string;
    }>({});

    // Generic handler
    const handleChange = (field, value) => {
        setFormData(prev => {
            const updated = {
                ...prev,
                [field]: value
            };
            // Clear gap-related fields if user selects "No" for gap
            if (field === 'hasGap' && value === 'false') {
                updated.gapReason = null;
                updated.returnPlans = '';
            }
            return updated;
        });
        // Clear error when user makes a change
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: undefined
            }));
        }
    };

    const addSponsor = () => {
        setSponsors([...sponsors, {
            relation: null,
            employmentStatus: null,
            annualSalary: '',
            annualProfit: ''
        }]);
    };

    const removeSponsor = (index: number) => {
        const updated = sponsors.filter((_, i) => i !== index);
        setSponsors(updated);
    };

    const updateSponsor = (index: number, field: string, value: any) => {
        const updated = [...sponsors];
        updated[index] = { ...updated[index], [field]: value };
        setSponsors(updated);
    };

    const handleSubmit = () => {
        // Validate
        const newErrors: typeof errors = {};

        // Validate Academic Background
        if (!formData.educationLevel) {
            newErrors.educationLevel = 'Education level is required';
        }
        if (!formData.gpa || formData.gpa.trim() === '') {
            newErrors.gpa = 'GPA/Percentage is required';
        }
        if (!formData.graduationYear || formData.graduationYear.trim() === '') {
            newErrors.graduationYear = 'Graduation year is required';
        }
        if (formData.hasGap === null || formData.hasGap === undefined) {
            newErrors.hasGap = 'Please indicate if you have any gap in studies';
        }
        // If gap is true, validate gap-related fields
        if (formData.hasGap === 'true') {
            if (!formData.gapReason) {
                newErrors.gapReason = 'Reason for gap is required';
            }
            if (!formData.returnPlans || formData.returnPlans.trim() === '') {
                newErrors.returnPlans = 'Return plans & home plans is required';
            }
        }

        // Validate Sponsors
        for (let i = 0; i < sponsors.length; i++) {
            const sponsor = sponsors[i];
            if (!sponsor.relation) {
                newErrors.sponsors = `Sponsor ${i + 1}: Relation is required`;
                break;
            }
            if (!sponsor.employmentStatus) {
                newErrors.sponsors = `Sponsor ${i + 1}: Employment status is required`;
                break;
            }
            if (sponsor.employmentStatus === 'EMPLOYED') {
            if (!sponsor.annualSalary || Number(sponsor.annualSalary) <= 0) {
                newErrors.sponsors = `Sponsor ${i + 1}: Annual salary is required`;
                break;
                }
            } else if (sponsor.employmentStatus === 'SELF_EMPLOYED') {
                if (!sponsor.annualProfit || Number(sponsor.annualProfit) <= 0) {
                    newErrors.sponsors = `Sponsor ${i + 1}: Annual profit is required`;
                    break;
                }
            }
        }

        // Validate Source of Fund
        if (!sourceOfFund) {
            newErrors.sourceOfFund = 'Source of fund is required';
        } else {
            if (sourceOfFund === 'BANK_BALANCE') {
                if (!bankName || bankName.trim() === '') {
                    newErrors.bankName = 'Bank name is required';
                }
                if (!bankBalance || parseFloat(bankBalance) <= 0) {
                    newErrors.bankBalance = 'Bank balance is required';
                }
            } else if (sourceOfFund === 'EDUCATION_LOAN') {
                if (!educationLoanAmount || parseFloat(educationLoanAmount) <= 0) {
                    newErrors.educationLoanAmount = 'Education loan amount is required';
                }
            }
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        const sourceOfFundData: any = {
            sourceOfFund: sourceOfFund,
            bankName: sourceOfFund === 'BANK_BALANCE' ? bankName : undefined,
            bankBalance: sourceOfFund === 'BANK_BALANCE' ? (parseFloat(bankBalance) || 0) : 0,
            educationLoanAmount: sourceOfFund === 'EDUCATION_LOAN' ? (parseFloat(educationLoanAmount) || 0) : 0
        };

        dispatch(updateStudentForm({
            additionalInformation: {
                academicBackground: {
                    educationLevel: formData.educationLevel,
                    graduationYear: formData.graduationYear ? (() => {
                        // Convert year string to ISO date format if it's just a year
                        const year = formData.graduationYear;
                        if (typeof year === 'string' && year.length === 4 && /^\d{4}$/.test(year)) {
                            return `${year}-06-01T00:00:00.000Z`;
                        }
                        return year;
                    })() : '',
                    gpa: parseFloat(formData.gpa) || 0,
                    percentage: parseFloat(formData.gpa) || 0,
                    hasStudyGap: formData.hasGap === 'true',
                    studyGapReason: formData.gapReason,
                    studyGapActivities: formData.returnPlans,
                },
                financialInformation: {
                    sponsors: sponsors.map(sponsor => ({
                        relation: sponsor.relation,
                        employmentStatus: sponsor.employmentStatus,
                        annualSalary: Number(sponsor.annualSalary) || 0,
                        annualProfit: Number(sponsor.annualProfit) || 0
                    })),
                    sourceOfFund: sourceOfFundData
                },
            }
        }));

        navigation.navigate('RelativesLivingAbroadStudent');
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
                        progress={45}
                        size={36}
                        thickness={4}
                        activeStep={4}
                        label="View"
                        type="student"
                    />
                </View>
                <View style={styles.progressLine} />
            </View>

            <KeyboardAvoidingView style={styles.wrapper} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.sectionTitle}>Additional Information</Text>

                    {/* Academic Background */}
                    <CustomCard>
                        <Text style={styles.label}>Academic Background <Text style={styles.required}>*</Text></Text>
                        <Text style={styles.subtitleLabel}>Your education history and any gaps in studies</Text>

                        <Dropdown
                            placeholder="Select Edu level"
                            options={[
                                { label: 'Hight School', value: 'HIGH_SCHOOL' },
                            
                                { label: 'Bachelor', value: 'BACHELOR' },
                                { label: 'Diploma', value: 'DIPLOMA' },
                                { label: 'Master', value: 'MASTER' },
                                { label: 'Phd', value: 'PHD' },
                            ]}
                            selected={formData.educationLevel}
                            onSelect={(option) => handleChange('educationLevel', option?.value)}
                            noShadow
                            label='Highest Education level'
                            searchable={true}
                            error={!!errors.educationLevel}
                            errorMessage={errors.educationLevel}
                        />

                        <InputBox
                            placeholder="3.5 / 90%"
                            value={formData.gpa}
                            onChangeText={(text) => handleChange('gpa', text)}
                            keyboardType="default"
                            noShadow
                            showDivider={false}
                            label='GPA/Percentage'
                            error={!!errors.gpa}
                            errorMessage={errors.gpa}
                        />

                        <InputBox
                            placeholder="2020"
                            value={formData.graduationYear}
                            onChangeText={(text) => handleChange('graduationYear', text)}
                            keyboardType="numeric"
                            noShadow
                            showDivider={false}
                            label='Graduation Year'
                            error={!!errors.graduationYear}
                            errorMessage={errors.graduationYear}
                        />

                        <Dropdown
                            placeholder="Any Gap in studies"
                            options={[
                                { label: 'Yes', value: 'true' },
                                { label: 'No', value: 'false' },
                            ]}
                            selected={formData.hasGap}
                            onSelect={(option) => handleChange('hasGap', option?.value)}
                            noShadow
                            label='Any Gap in studies'
                            searchable={true}
                            error={!!errors.hasGap}
                            errorMessage={errors.hasGap}
                        />

                        {formData.hasGap === 'true' && (
                            <>
                                <Dropdown
                                    placeholder="Select Reason"
                                    options={[
                                        { label: 'Employment', value: 'EMPLOYMENT' },
                                        { label: 'Health issue', value: 'HEALTH_ISSUES' },
                                        { label: 'Family issue', value: 'FAMILY_ISSUES' },
                                        { label: 'Travel', value: 'TRAVEL' },
                                        { label: 'Research', value: 'RESEARCH' },
                                        { label: 'Other', value: 'OTHER' },
                                    ]}
                                    selected={formData.gapReason}
                                    onSelect={(option) => handleChange('gapReason', option?.value)}
                                    noShadow
                                    label='Reason for gap'
                                    searchable={true}
                                    error={!!errors.gapReason}
                                    errorMessage={errors.gapReason}
                                />

                                <InputBox
                                    placeholder="Describe what you did during your gap year"
                                    value={formData.returnPlans}
                                    onChangeText={(text) => handleChange('returnPlans', text)}
                                    multiline
                                    showDivider={false}
                                    noShadow
                                    label='Return Plans & Home plans'
                                    error={!!errors.returnPlans}
                                    errorMessage={errors.returnPlans}
                                />
                            </>
                        )}
                    </CustomCard>

                    {/* Financial Information */}
                    <CustomCard>
                        <Text style={styles.label}>Financial Information <Text style={styles.required}>*</Text></Text>
                        <Text style={styles.subtitleLabel}>Proof of financial capacity for your studies</Text>

                        {/* Sponsors Section */}
                        <View style={{ marginBottom: 20 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <Text style={styles.subLabel}>Sponsors <Text style={styles.required}>*</Text></Text>
                                <TouchableOpacity onPress={addSponsor} style={styles.addButton}>
                                    <Ionicons name="add" size={20} color={theme.reversebackground} />
                                    <Text style={[styles.addButtonText, { color: theme.reversebackground }]}>Add Sponsor</Text>
                                </TouchableOpacity>
                            </View>
                            {errors.sponsors && <Text style={styles.errorText}>{errors.sponsors}</Text>}

                            {sponsors.map((sponsor, index) => (
                                <View key={index} style={styles.sponsorCard}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <Text style={styles.sponsorLabel}>Sponsor {index + 1}</Text>
                                        {sponsors.length > 1 && (
                                            <TouchableOpacity onPress={() => removeSponsor(index)}>
                                                <Ionicons name="trash-outline" size={18} color="red" />
                                            </TouchableOpacity>
                                        )}
                                    </View>

                                    <Dropdown
                                        label="Relation *"
                                        placeholder="e.g., Parent, Spouse, Sibling"
                                        options={dropdownOptions.FamilyRelationEnum}
                                        selected={sponsor.relation ? { label: dropdownOptions.FamilyRelationEnum.find(r => r.value === sponsor.relation)?.label || '', value: sponsor.relation } : null}
                                        onSelect={(item) => updateSponsor(index, 'relation', item.value)}
                            noShadow
                                        searchable={true}
                        />

                        <Dropdown
                                        label="Employment Status *"
                                        placeholder="Select Status"
                                        options={dropdownOptions.EmployymentStatusEnum}
                                        selected={sponsor.employmentStatus ? { label: dropdownOptions.EmployymentStatusEnum.find(e => e.value === sponsor.employmentStatus)?.label || '', value: sponsor.employmentStatus } : null}
                                        onSelect={(item) => updateSponsor(index, 'employmentStatus', item.value)}
                            noShadow
                            searchable={true}
                        />

                        {sponsor.employmentStatus === 'EMPLOYED' && (
                        <InputBox
                                        label="Annual Salary*"
                                        placeholder="Enter annual salary"
                                        keyboardType="numeric"
                                        value={sponsor.annualSalary}
                                        onChangeText={(text) => updateSponsor(index, 'annualSalary', text)}
                                        showDivider={false}
                            noShadow
                                    />
                        )}

                        {sponsor.employmentStatus === 'SELF_EMPLOYED' && (
                                    <InputBox
                                label="Annual Profit *"
                                placeholder="Enter annual profit"
                                        keyboardType="numeric"
                                        value={sponsor.annualProfit}
                                        onChangeText={(text) => updateSponsor(index, 'annualProfit', text)}
                                        showDivider={false}
                                        noShadow
                                    />
                        )}
                                </View>
                            ))}
                        </View>

                        {/* Source of Fund Section */}
                        <View style={{ marginTop: 20 }}>
                            <Text style={styles.subLabel}>Source of Fund <Text style={styles.required}>*</Text></Text>
                        <Dropdown
                                placeholder="Select Source of Fund"
                                options={dropdownOptions.SourceOfFundEnum}
                                selected={sourceOfFund ? { label: dropdownOptions.SourceOfFundEnum.find(s => s.value === sourceOfFund)?.label || '', value: sourceOfFund } : null}
                                onSelect={(item) => {
                                    setSourceOfFund(item.value);
                                    if (errors.sourceOfFund) {
                                        setErrors(prev => ({ ...prev, sourceOfFund: undefined }));
                                    }
                                }}
                            noShadow
                            searchable={true}
                                error={!!errors.sourceOfFund}
                                errorMessage={errors.sourceOfFund}
                            />

                            {sourceOfFund === 'BANK_BALANCE' && (
                                <>
                                    <InputBox
                                        label="Bank Name *"
                                        placeholder="Enter bank name"
                                        value={bankName}
                                        onChangeText={(text) => {
                                            setBankName(text);
                                            if (errors.bankName) {
                                                setErrors(prev => ({ ...prev, bankName: undefined }));
                                            }
                                        }}
                                        showDivider={false}
                                        noShadow
                                        error={!!errors.bankName}
                                        errorMessage={errors.bankName}
                                    />
                        <InputBox
                                        label="Bank Balance "
                                        placeholder="Enter bank balance"
                            keyboardType="numeric"
                                        value={bankBalance}
                                        onChangeText={(text) => {
                                            setBankBalance(text);
                                            if (errors.bankBalance) {
                                                setErrors(prev => ({ ...prev, bankBalance: undefined }));
                                            }
                                        }}
                                        showDivider={false}
                            noShadow
                                        error={!!errors.bankBalance}
                                        errorMessage={errors.bankBalance}
                        />
                                </>
                            )}

                            {sourceOfFund === 'EDUCATION_LOAN' && (
                        <InputBox
                                    label="Education Loan Amount *"
                                    placeholder="Enter education loan amount"
                            keyboardType="numeric"
                                    value={educationLoanAmount}
                                    onChangeText={(text) => {
                                        setEducationLoanAmount(text);
                                        if (errors.educationLoanAmount) {
                                            setErrors(prev => ({ ...prev, educationLoanAmount: undefined }));
                                        }
                                    }}
                                    showDivider={false}
                            noShadow
                                    error={!!errors.educationLoanAmount}
                                    errorMessage={errors.educationLoanAmount}
                        />
                            )}
                        </View>
                    </CustomCard>
                </ScrollView>

                <View style={styles.footer}>
                    <Button title="Next Step" onPress={handleSubmit} />
                </View>
            </KeyboardAvoidingView>
        </>
    );
};

const getStyles = (theme, insets) => {
    const footerBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
        wrapper: {
            flex: 1,
            backgroundColor: theme.background,
        },
        view: {
            backgroundColor: theme.background,
        },
        backContainer: {
            backgroundColor: theme.background,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 16,
        },
        spacer: {
            flex: 1,
        },
        progressLine: {
            height: 2,
            width: 90,
            backgroundColor: 'green',
            marginTop: 10,
            borderRadius: 1,
        },
        backButton: {
            marginTop: 50,
            marginLeft: 10,
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
            gap: 12,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 16,
        },
        label: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            fontFamily: 'Poppins-SemiBold',
        },
        subtitleLabel: {
            fontSize: 12,
            fontWeight: '400',
            color: theme.textSecondary,
            marginBottom: 4,
            fontFamily: 'Poppins',
        },
        footer: {
            position: 'absolute',
            bottom: footerBottom,
            left: 20,
            right: 20,
        },
        required: {
            color: 'red',
            fontSize: 16,
            fontWeight: '600',
        },
        addButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 6,
            borderWidth: 1,
            borderColor: theme.reversebackground,
        },
        addButtonText: {
            fontSize: 14,
            fontWeight: '500',
        },
        sponsorCard: {
            backgroundColor: theme.cardBackground || theme.background,
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: theme.textSecondary + '20',
        },
        sponsorLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
        },
        errorText: {
            color: 'red',
            fontSize: 12,
            marginBottom: 8,
        },
        subLabel: {
            fontSize: 14,
            fontWeight: '500',
            color: theme.text,
            marginTop: 5,
            marginBottom: 4,
            fontFamily: 'Poppins',
        },
    });
};

export default StudentRiskInformationScreen;
