import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import Dropdown from '../../../../component/DropDown';
import { Button } from '../../../../component/Button';
import CustomCard from '../../../../component/Card/customcard';
import InputBox from '../../../../component/Input';
import { useAppDispatch } from '../../../../hooks/useStore';
import { updateFormData, updateTravelerForm } from '../../../../store/slices/visaApplication';
import ProgressDrawer from '../ui';
import dropdownOptions from '../../../../globalConstants/enum.json';


const VisaAdditionalInfoScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();
    const [travelPurpose, setTravelPurpose] = useState(null);
    const [travelPurposeDesc, setTravelPurposeDesc] = useState('');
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
        travelPurpose?: string;
        travelPurposeDescription?: string;
        sponsors?: string;
        sourceOfFund?: string;
        bankName?: string;
        bankBalance?: string;
        educationLoanAmount?: string;
    }>({});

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
        // Clear the other field when employment status changes
        if (field === 'employmentStatus') {
            updated[index].annualSalary = '';
            updated[index].annualProfit = '';
        }
        setSponsors(updated);
    };

    const validateForm = () => {
        const newErrors: typeof errors = {};

        // Validate Travel Purpose
        if (!travelPurpose) {
            newErrors.travelPurpose = 'Travel purpose is required';
        }
        if (!travelPurposeDesc || travelPurposeDesc.trim() === '') {
            newErrors.travelPurposeDescription = 'Travel purpose description is required';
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
            // Validate based on employment status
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

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validateForm()) {
            return;
        }

        const sourceOfFundData: any = {
            sourceOfFund: sourceOfFund,
            bankName: sourceOfFund === 'BANK_BALANCE' ? bankName : undefined,
            bankBalance: sourceOfFund === 'BANK_BALANCE' ? (parseFloat(bankBalance) || 0) : 0,
            educationLoanAmount: sourceOfFund === 'EDUCATION_LOAN' ? (parseFloat(educationLoanAmount) || 0) : 0
        };

        const payload = {
            additionalInformation: {
                travelPurpose: {
                    travelPurpose: travelPurpose,
                    travelPurposeDescription: travelPurposeDesc,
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
            },
        }

        console.log(payload);

        dispatch(updateTravelerForm(payload));
        navigation.navigate('RelativesLivingAbroad');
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
                        progress={55}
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
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} style={styles.backIcon} />
                </TouchableOpacity> */}

                    <Text style={styles.sectionTitle}>Additional Information</Text>

                    {/* Travel Purpose */}
                    <CustomCard>
                        <Text style={styles.label}>Travel Purpose <Text style={styles.required}>*</Text></Text>
                        <Text style={styles.subtitleLabel}>Please provide a detailed explanation of your travel purpose</Text>
                        <Dropdown

                            placeholder="Select Purpose"
                            options={dropdownOptions.TravelPurposeEnum}
                            selected={travelPurpose}
                            onSelect={(item) => {
                                setTravelPurpose(item.value);
                                if (errors.travelPurpose) {
                                    setErrors(prev => ({ ...prev, travelPurpose: undefined }));
                                }
                            }}
                            noShadow
                            searchable={true}
                            error={!!errors.travelPurpose}
                            errorMessage={errors.travelPurpose}
                        />
                        <InputBox

                            placeholder="Detailed explanation of travel purpose"
                            value={travelPurposeDesc}
                            onChangeText={(text) => {
                                setTravelPurposeDesc(text);
                                if (errors.travelPurposeDescription) {
                                    setErrors(prev => ({ ...prev, travelPurposeDescription: undefined }));
                                }
                            }}
                            multiline
                            showDivider={false}
                            noShadow
                            error={!!errors.travelPurposeDescription}
                            errorMessage={errors.travelPurposeDescription}
                        />
                    </CustomCard>

                    {/* Financial Information */}
                    <CustomCard>
                        <Text style={styles.label}>Financial Information <Text style={styles.required}>*</Text></Text>
                        <Text style={styles.subtitleLabel}>Proof of financial capacity for your travel</Text>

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
                                        label="Bank Balance*"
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
                                    label="Education Loan Amount  *"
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
                    <Button title="Next Step"

                        onPress={handleSubmit}

                    />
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
            flex: 1, // pushes ProgressDrawer to the right
        },
        back: {
            color: theme.text,
        },
        progressLine: {
            height: 2,
            width: 220, // or '30%' based on how long you want it
            backgroundColor: 'green',
            marginTop: 10,

            borderRadius: 1,
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
            gap: 12
        },
        backButton: {
            marginTop: 70,
            marginLeft: 10,
        },
        backIcon: {
            color: theme.text,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 16,
        },
        card: {
            backgroundColor: theme.cardBackground || theme.background,
            padding: 16,
            borderRadius: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
            gap: 16,
            height: 252
        },
        label: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,

            fontFamily: 'Poppins-SemiBold'
        },
        subLabel: {
            fontSize: 14,
            fontWeight: '500',
            color: theme.text,
            marginTop: 5,
            marginBottom: 4,
            fontFamily: 'Poppins',
            // fontSize: 14,
            // fontWeight: '400',
        },
        subtitleLabel: {
            fontSize: 12,
            fontWeight: '400',
            color: theme.textSecondary,

            marginBottom: 4,
            fontFamily: 'Poppins',
            // fontSize: 14,
            // fontWeight: '400',
        },
        required: {
            color: 'red',
            fontSize: 16,
            fontWeight: '600',
        },
        input: {
            backgroundColor: theme.inputBackground,
            color: theme.text,
            padding: 12,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#ccc',
            marginBottom: 8,
        },
        footer: {
            position: 'absolute',
            bottom: footerBottom,
            left: 20,
            right: 20,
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
    });
};

export default VisaAdditionalInfoScreen;
