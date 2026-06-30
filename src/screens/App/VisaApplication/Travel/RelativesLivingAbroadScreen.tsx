import React, { useState } from 'react';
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
import ProgressDrawer from '../ui';
import { Ionicons } from '@expo/vector-icons';
import InputBox from '../../../../component/Input';
import Dropdown from '../../../../component/DropDown';
import { Button } from '../../../../component/Button';
import { useAppDispatch } from '../../../../hooks/useStore';
import { useTheme } from '../../../../context/ThemeContext';
import CustomCard from '../../../../component/Card/customcard';
import dropdownOptions from '../../../../globalConstants/enum.json';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { updateFormData, updateTravelerForm } from '../../../../store/slices/visaApplication';
const RelativesLivingAbroadScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();

    const [hasRelatives, setHasRelatives] = useState(true);

    const [relatives, setRelatives] = useState([
        { familyRelation: '', numberOfRelatives: '', relativeStatus: '', yearsOfLiving: '' },
    ]);

    const handleRelativeChange = (index, key, value) => {
        const updated = [...relatives];
        updated[index][key] = value;
        setRelatives(updated);
    };



    const addRelative = () => {
        setRelatives([...relatives, { familyRelation: '', numberOfRelatives: '', relativeStatus: '', yearsOfLiving: '' }]);
    };

    const handleSubmit = () => {
        const normalized = hasRelatives
            ? relatives.map(r => ({
                familyRelation: r.familyRelation || null,        // "COUSIN"
                numberOfRelatives: Number(r.numberOfRelatives),    // 2
                relativeStatus: r.relativeStatus || null,        // "PERMANENT_RESIDENT"
                yearsOfLiving: Number(r.yearsOfLiving),           // 5
            }))
            : [];

        const payload = {
            additionalInformation: {
                relativesLivingAbroad: {
                    isRelativesLivingAbroad: hasRelatives,
                    relatives: normalized,
                },
            }
        };

        console.log('payload:', JSON.stringify(payload, null, 2));
        dispatch(updateTravelerForm(payload));
        navigation.navigate('TravelHistory');
    };
    const deleteRelative = (index) => {
        const updated = relatives.filter((_, i) => i !== index);
        setRelatives(updated);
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
                        progress={65}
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
                    <Text style={styles.title}>Additional Information</Text>

                    <View style={styles.card}>
                        <Text style={styles.label}>Relatives Living Abroad</Text>
                        <Text style={styles.description}>
                            Information about family connections in your destination country can be relevant for visa decisions.
                        </Text>
                        <Text style={styles.labelheader}>Do you have any relatives or family members currently living in the United States?</Text>
                        <TouchableOpacity
                            onPress={() => setHasRelatives(true)}
                            style={[styles.option, hasRelatives && styles.selectedOption]}
                        >
                            <View style={styles.row}>
                                {hasRelatives ? (
                                    <View style={styles.outerCircle}>
                                        <View style={styles.innerCircle} />
                                    </View>
                                ) : (
                                    <View style={styles.circle} />
                                )}
                                <Text style={[styles.optionText, hasRelatives && styles.selectedText]}>
                                    Yes, I have relatives there
                                </Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => setHasRelatives(false)}
                            style={[styles.option, !hasRelatives && styles.selectedOption]}
                        >
                            <View style={styles.row}>
                                {!hasRelatives ? (
                                    <View style={styles.outerCircle}>
                                        <View style={styles.innerCircle} />
                                    </View>
                                ) : (
                                    <View style={styles.circle} />
                                )}
                                <Text style={[styles.optionText, !hasRelatives && styles.selectedText]}>
                                    No, I don’t have relatives there
                                </Text>
                            </View>
                        </TouchableOpacity>
                        <CustomCard>
                            {hasRelatives &&
                                relatives.map((rel, index) => {
                                    const selectedRelationOption = dropdownOptions.FamilyRelationEnum.find(o => o.value === rel.familyRelation) || null;
                                    const selectedStatusOption = dropdownOptions.RelativeStatusEnum.find(o => o.value === rel.relativeStatus) || null;

                                    return (
                                        <View key={index} >
                                            <View style={styles.relativeHeader}>
                                                <Text style={styles.subTitle}>Family Member/Relative #{index + 1}</Text>
                                                {relatives.length > 1 && (
                                                    <TouchableOpacity onPress={() => deleteRelative(index)}>
                                                        <Ionicons name="trash-outline" size={20} color="red" />
                                                    </TouchableOpacity>
                                                )}
                                            </View>

                                            <Dropdown
                                                label="Family Relation"
                                                placeholder="Select Relation"
                                                options={dropdownOptions.FamilyRelationEnum}
                                                selected={rel.familyRelation}
                                                onSelect={(val) => handleRelativeChange(index, 'familyRelation', val.value)}
                                                noShadow
                                                searchable={true}
                                            />


                                            <InputBox
                                                label="How Many?"
                                                placeholder="0"
                                                keyboardType="numeric"
                                                value={rel.numberOfRelatives}
                                                onChangeText={(val) => handleRelativeChange(index, 'numberOfRelatives', val)}
                                                showDivider={false}
                                                noShadow
                                            />

                                            <Dropdown
                                                label="Their Status"
                                                placeholder="Select Status"
                                                options={dropdownOptions.RelativeStatusEnum}
                                                selected={rel.relativeStatus} // string
                                                onSelect={(opt) => handleRelativeChange(index, 'relativeStatus', opt.value)}
                                                noShadow
                                                searchable={true}
                                            />

                                            <InputBox
                                                label="Years of Living"
                                                placeholder="0"
                                                keyboardType="numeric"
                                                value={rel.yearsOfLiving}
                                                onChangeText={(val) => handleRelativeChange(index, 'yearsOfLiving', val)}
                                                showDivider={false}
                                                noShadow
                                            />
                                        </View>
                                    );
                                })}

                            {hasRelatives && (
                                <TouchableOpacity onPress={addRelative}>
                                    <Text style={styles.addText}>+ Add Other Relatives</Text>
                                </TouchableOpacity>
                            )}
                        </CustomCard>
                    </View>
                </ScrollView>

                <View style={styles.buttonWrapper}>
                    <Button title="Next Step" onPress={handleSubmit} />
                </View>
            </KeyboardAvoidingView>
        </>
    );
};

const getStyles = (theme, insets) => {
    const buttonBottom = Math.max(40, insets.bottom + 20);
    
    return StyleSheet.create({
        wrapper: { flex: 1, backgroundColor: theme.background, paddingHorizontal: 10 },
        scrollContent: { padding: 20, paddingBottom: 100 },
        title: { fontSize: 20, fontWeight: '600', color: theme.text, marginBottom: 24 },
        card: {
            backgroundColor: theme.cardBackground,
            // borderRadius: 12,
            // padding: 16,
            // borderWidth: 1,
            // borderColor: '#ebeaeaff',
            gap: 12,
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
        label: { fontSize: 16, fontWeight: '500', color: theme.text },
        inputlabel: {
            fontSize: 15,
            fontWeight: '500',
            color: theme.text,
            marginBottom: 8,
            marginTop: 16,
            fontFamily: 'Poppins',

        },
        labelheader: { fontSize: 14, fontWeight: '400', color: theme.text },
        description: { fontSize: 13, color: theme.subtext, marginBottom: 10 },
        option: {
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            marginBottom: 10,
        },
        selectedOption: {
            borderColor: theme.reversebackground,
        },
        optionText: {
            fontSize: 14,
            color: '#aaa',
        },
        selectedText: {
            color: theme.reversebackground,
        },
        relativeCard: {
            marginTop: 20,
            padding: 12,
            borderRadius: 10,
            backgroundColor: theme.backgroundSecondary || '#f9f9f9',
        },
        subTitle: {
            fontWeight: '600',
            marginBottom: 15,
            color: theme.text,
            marginLeft: 5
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
        addText: {
            color: theme.reversebackground,
            fontWeight: '600',
            marginTop: 16,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        relativeHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },

    });
};

export default RelativesLivingAbroadScreen;
