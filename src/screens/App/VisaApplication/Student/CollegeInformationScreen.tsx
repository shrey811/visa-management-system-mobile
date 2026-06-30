import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import InputBox from '../../../../component/Input';
import CalendarPicker from '../../../../component/Calander';
import { Button } from '../../../../component/Button';
import { useTheme } from '../../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../../../hooks/useStore';
import { updateStudentForm } from '../../../../store/slices/visaApplication';
import { stateCountryList } from '../../../../store/slices/state';
import Dropdown from '../../../../component/DropDown';
import { universitiesIDList } from '../../../../store/slices/universities';
import { collegeNonAffiliatedList, collegeUniversitiesList } from '../../../../store/slices/college';
import { courseCollegeList } from '../../../../store/slices/course';
import ProgressDrawer from '../ui';

const initialCollegeData = {
    state: '',
    college: '',
    interestedCourse: '',
    university: '',
    isAffiliated: true,
    collegeOptions: [],
    courseOptions: [],
};

const CollegeInformationScreen = ({ navigation }) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const styles = getStyles(theme, insets);
    const dispatch = useAppDispatch();
    const [collegeEntries, setCollegeEntries] = useState([{ ...initialCollegeData, expanded: true }]);
    const [submitted, setSubmitted] = useState(false);
    const [hasNoInterestedCollege, setHasNoInterestedCollege] = useState(false);
    const formData = useAppSelector(state => state.visaapplication.formData);
    const countryId = formData?.destination.value;
    const [state, setState] = useState([]);
    const [university, setuniversity] = useState([]);

    useEffect(() => {
        if (countryId) {
            const fetchApplications = async () => {
                const action = await dispatch(stateCountryList(countryId));
                if (action?.payload?.data) {
                    setState(action.payload.data);
                }
            };
            fetchApplications();
        }

    }, [countryId]);

    const stateOptions = state.map(s => ({
        label: s.stateName,
        value: s.id
    }));

    const universityOptions = university.map(s => ({
        label: s.universityName,
        value: s.id
    }));



    const handleChange = (index: number, key: keyof typeof initialCollegeData) => (value: string | boolean) => {
        setCollegeEntries(prev => {
            const updated = [...prev];
            const currentIsAffiliated = updated[index].isAffiliated;

            // Handle isAffiliated toggle - clear dependent fields
            if (key === 'isAffiliated') {
                const newIsAffiliated = value as boolean;
                
                if (newIsAffiliated !== currentIsAffiliated) {
                    // When switching from true to false: clear university, college, and interestedCourse
                    if (!newIsAffiliated) {
                        updated[index].university = '';
                        updated[index].college = '';
                        updated[index].interestedCourse = '';
                        updated[index].collegeOptions = [];
                        updated[index].courseOptions = [];
                    } else {
                        // When switching from false to true: clear college and interestedCourse
                        updated[index].college = '';
                        updated[index].interestedCourse = '';
                        updated[index].collegeOptions = [];
                        updated[index].courseOptions = [];
                    }
                }
            }

            updated[index][key] = value as never;

            // Clear dependent fields when state changes
            if (key === 'state') {
                updated[index].university = '';
                updated[index].college = '';
                updated[index].interestedCourse = '';
                updated[index].collegeOptions = [];
                updated[index].courseOptions = [];
            }

            if (key === 'state' || (key === 'isAffiliated' && updated[index].state)) {
                const stateId = updated[index].state;
                const isAffiliated = key === 'isAffiliated' ? value : updated[index].isAffiliated;

                if (!isAffiliated) {
                    // Not affiliated: fetch non-affiliated colleges
                    dispatch(collegeNonAffiliatedList()).then(action => {
                        if (action?.payload?.data) {
                            updated[index].collegeOptions = action.payload.data.map(col => ({
                                label: col.collegeName,
                                value: col.id
                            }));
                            setCollegeEntries([...updated]);
                        }
                    });
                } else {
                    // Affiliated: fetch universities for the state
                    if (key === 'state') {
                        dispatch(universitiesIDList(value as string)).then(action => {
                            if (action?.payload?.data) {
                                setuniversity(action.payload.data);
                            }
                        });
                    } else if (key === 'isAffiliated' && stateId) {
                        // When toggling isAffiliated to true and state exists, fetch universities
                        dispatch(universitiesIDList(stateId)).then(action => {
                            if (action?.payload?.data) {
                                setuniversity(action.payload.data);
                            }
                        });
                    }
                }
            }

            if (key === 'university') {
                // Clear college and course when university changes
                updated[index].college = '';
                updated[index].interestedCourse = '';
                updated[index].courseOptions = [];
                
                dispatch(collegeUniversitiesList(value as string)).then(action => {
                    if (action?.payload?.data) {
                        updated[index].collegeOptions = action.payload.data.map(col => ({
                            label: col.collegeName,
                            value: col.id
                        }));
                        setCollegeEntries([...updated]);
                    }
                });
            }
            
            if (key === 'college') {
                // Clear course when college changes
                updated[index].interestedCourse = '';
                
                dispatch(courseCollegeList(value)).then(action => {
                    if (action?.payload?.data) {
                        updated[index].courseOptions = action.payload.data.map(course => ({
                            label: course.courseName,
                            value: course.id,
                        }));
                        setCollegeEntries([...updated]);
                    }
                });
            }

            return updated;
        });
    };


    const toggleExpand = (index: number) => {
        const updated = [...collegeEntries];
        updated[index].expanded = !updated[index].expanded;
        setCollegeEntries(updated);
    };

    const addCollege = () => {
        setCollegeEntries(prev => [...prev, { ...initialCollegeData, expanded: false }]);
    };

    const handleContinue = () => {
        setSubmitted(true);

        // If user selected "I don't have an interested college", allow proceeding
        if (hasNoInterestedCollege) {
            dispatch(updateStudentForm({ collegeInformations: [] }));
            navigation.navigate('StudentRiskInformation');
            return;
        }

        const hasEmpty = collegeEntries.some(
            (entry) => !entry.state || !entry.college
        );
        if (hasEmpty) return;

        const collegeInformations = collegeEntries.map((entry) => ({
            interestedState: entry.state,
            interestedCollege: entry.college,
            interestedUniversity: entry.university,
            interestedCourse: entry.interestedCourse,

        }));

        dispatch(updateStudentForm({ collegeInformations }));

        navigation.navigate('StudentRiskInformation');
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
                <View style={styles.progressLine} /></View>
            <KeyboardAvoidingView
                style={styles.wrapper}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>College Information</Text>

                    {/* Option: I don't have an interested college */}
                    {/* <View style={styles.card}> */}
                        <TouchableOpacity
                            onPress={() => {
                                setHasNoInterestedCollege(!hasNoInterestedCollege);
                                // If selected, clear all college entries
                                if (!hasNoInterestedCollege) {
                                    setCollegeEntries([{ ...initialCollegeData, expanded: false }]);
                                }
                            }}
                            style={[styles.noCollegeOption, hasNoInterestedCollege && styles.noCollegeOptionSelected]}
                        >
                            <View style={styles.row}>
                                {hasNoInterestedCollege ? (
                                    <View style={styles.outerCircle}>
                                        <View style={styles.innerCircle} />
                                    </View>
                                ) : (
                                    <View style={styles.circle} />
                                )}
                                <Text style={[styles.optionText, hasNoInterestedCollege && styles.selectedText]}>
                                    I don't have an interested college
                                </Text>
                            </View>
                        </TouchableOpacity>
                    {/* </View> */}

                    {!hasNoInterestedCollege && collegeEntries.map((entry, index) => (
                        <View style={styles.card} key={index}>
                            <TouchableOpacity
                                onPress={() => toggleExpand(index)}
                                style={styles.cardHeader}
                            >
                                <Text style={styles.cardHeaderText}>Interested College #{index + 1}</Text>
                                <Ionicons
                                    name={entry.expanded ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color={theme.reversetext}
                                />
                            </TouchableOpacity>

                            {entry.expanded && (
                                <View style={styles.innerview}>

                                    <Dropdown
                                        label="Interested State"
                                        options={stateOptions}
                                        selected={stateOptions.find(opt => opt.value === entry.state) || null}
                                        onSelect={(selected) => handleChange(index, 'state')(selected.value)}
                                        placeholder="Select a state"
                                        error={submitted && !entry.state}
                                        errorMessage="State is required"
                                        noShadow
                                        searchable={true}
                                    />

                                    <View style={{ marginTop: 16 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text style={styles.detailLabel}>Affiliated University</Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Text style={{ color: theme.text, marginRight: 8 }}>
                                                    {entry.isAffiliated ? 'Yes' : 'No'}
                                                </Text>
                                                <Switch
                                                    value={entry.isAffiliated}
                                                    onValueChange={(val) => handleChange(index, 'isAffiliated')(val)}
                                                    trackColor={{ false: '#767577', true: theme.iconColor }}
                                                    thumbColor={entry.isAffiliated ? theme.background : '#f4f3f4'}
                                                />
                                            </View>
                                        </View>

                                        <Dropdown
                                            label="University"
                                            options={universityOptions}
                                            selected={universityOptions.find(opt => opt.value === entry.university) || null}
                                            onSelect={(selected) => handleChange(index, 'university')(selected.value)}
                                            placeholder="Select university"
                                            error={submitted && entry.isAffiliated && !entry.university}
                                            errorMessage="University is required"
                                            disabled={!entry.isAffiliated}
                                            noShadow
                                            searchable={true}
                                        />
                                    </View>


                                    <Dropdown
                                        label="Interested College"
                                        options={entry.collegeOptions}
                                        selected={entry.collegeOptions.find(opt => opt.value === entry.college) || null}
                                        onSelect={(selected) => handleChange(index, 'college')(selected.value)}
                                        placeholder="Select college"
                                        error={submitted && !entry.college}
                                        errorMessage="College is required"
                                        noShadow
                                        searchable={true}
                                    />

                                    <Dropdown
                                        label="Interested Course"
                                        options={entry.courseOptions}
                                        selected={entry.courseOptions.find(opt => opt.value === entry.interestedCourse) || null}
                                        onSelect={(selected) => handleChange(index, 'interestedCourse')(selected.value)}
                                        placeholder="Select course"
                                        // error={submitted && !entry.interestedCourse}
                                        // errorMessage="Course is required"
                                        noShadow
                                        searchable={true}
                                    />
                                </View>
                            )}
                        </View>
                    ))}

                    {!hasNoInterestedCollege && (
                    <TouchableOpacity onPress={addCollege} style={styles.addButton}>
                        <Text style={styles.addButtonText}>Add Intrested Collage</Text>
                    </TouchableOpacity>
                    )}

                    <View style={styles.buttonWrapper}>
                        <Button title="Save & Continue" onPress={handleContinue} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
};

const getStyles = (theme, insets) => {
    const buttonBottom = Math.max(20, insets.bottom + 12);
    
    return StyleSheet.create({
        wrapper: {
            flex: 1,
            backgroundColor: theme.background,
            paddingHorizontal: 10,
        },
        scrollContent: {
            padding: 20,
            paddingBottom: 100,
        },
        title: {
            fontSize: 20,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 24,
            textAlign: 'center',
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
            marginTop: 50,
            marginLeft: 10,
        },
        card: {
            backgroundColor: theme.cardBackground,
            borderRadius: 12,
            marginBottom: 24,
            overflow: 'hidden',
            elevation: 2,
            borderWidth: 1,
            borderColor: '#ebeaeaff',
        },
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
        innerview: {
            backgroundColor: theme.cardBackground,
            padding: 10,
        },
        detailLabel: {
            fontSize: 14,
            fontWeight: '400',
            color: theme.text,
            marginBottom: 10,
            marginTop: 12,
        },
        addButton: {
            alignSelf: 'flex-start',
            paddingVertical: 10,
            paddingHorizontal: 16,
            marginBottom: 10,
            borderRadius: 8,
            backgroundColor: theme.inputBackground,
        },
        addButtonText: {
            color: theme.primary || '#007AFF',
            fontWeight: '500',
            fontSize: 14,
        },
        buttonWrapper: {
            position: 'absolute',
            bottom: buttonBottom,
            left: 20,
            right: 20,
        },
        noCollegeOption: {
            borderWidth: 1,
            borderColor: '#ccc',
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
            marginBottom: 10,
        },
        noCollegeOptionSelected: {
            borderColor: theme.reversebackground,
        },
        optionText: {
            color: '#aaa',
            fontSize: 14,
        },
        selectedText: {
            color: theme.reversebackground,
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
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
        outerCircle: {
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: theme.reversebackground,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8,
        },
        innerCircle: {
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.reversebackground,
        },
    });
};

export default CollegeInformationScreen;
