import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Platform,
    Modal,
    Pressable,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';

interface CalendarPickerProps {
    label?: string;
    placeholder?: string;
    value: string;
    onChange: (date: string) => void;
    error?: boolean;
    errorMessage?: string;
    minimumDate?: Date;
    maximumDate?: Date;
}

const CalendarPicker: React.FC<CalendarPickerProps> = ({
    label,
    placeholder = 'Select Date',
    value,
    onChange,
    error,
    errorMessage,
    minimumDate,
    maximumDate,
}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;

    const [showModal, setShowModal] = useState(false);
    const [tempDate, setTempDate] = useState(new Date(value || Date.now()));

    const handleConfirm = () => {
        onChange(tempDate.toISOString().split('T')[0]);
        setShowModal(false);
    };

    return (
        <View style={{ marginBottom: 16 }}>
            <TouchableOpacity
                onPress={() => setShowModal(true)}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 14,
                    minHeight: 52,
                    height: 52,
                    borderRadius: 12,
                    // borderWidth: 1,
                    borderColor: error ? theme.errorText : theme.divider,
                    backgroundColor: theme.inputBackground,
                    shadowColor: theme.text,
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.08,
                    shadowRadius: 3,
                    elevation: 2,
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.7}
            >
                <Icon name="calendar" size={18} color={theme.iconColor} style={{ marginRight: 12 }} />
                <View
                    style={{
                        width: 1,
                        height: '60%',
                        backgroundColor: theme.divider,
                        marginRight: 12,
                    }}
                />
                <Text style={{ color: value ? theme.text : theme.subtext, fontSize: 16 }}>
                    {value || placeholder}
                </Text>
            </TouchableOpacity>

            {error && errorMessage && (
                <Text style={{ marginTop: 4, marginLeft: 6, fontSize: 12, color: theme.errorText }}>
                    {errorMessage}
                </Text>
            )}

            {/* Modal for date picker */}
            {Platform.OS === 'android' ? (
                showModal && (
                    <DateTimePicker
                        value={tempDate}
                        mode="date"
                        display="default"
                        minimumDate={minimumDate}
                        maximumDate={maximumDate}
                        onChange={(event, date) => {
                            if (event.type === 'set' && date) {
                                onChange(date.toISOString().split('T')[0]);
                            }
                            setShowModal(false);
                        }}
                        themeVariant={isDarkMode ? 'dark' : 'light'}
                    />
                )
            ) : (
                <Modal transparent visible={showModal} animationType="fade">
                    <Pressable
                        onPress={() => setShowModal(false)}
                        style={{
                            flex: 1,
                            backgroundColor: 'rgba(0,0,0,0.4)',
                            justifyContent: 'center',
                            alignItems: 'center',
                            padding: 20,
                        }}
                    >
                        <Pressable
                            onPress={(e) => e.stopPropagation()}
                            style={{
                                backgroundColor: theme.inputBackground,
                                padding: 20,
                                borderRadius: 16,
                                width: '100%',
                                maxWidth: 360,
                                shadowColor: theme.text,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.2,
                                shadowRadius: 12,
                                elevation: 5,
                            }}
                        >
                            <DateTimePicker
                                value={tempDate}
                                mode="date"
                                display="spinner"
                                minimumDate={minimumDate}
                                maximumDate={maximumDate}
                                onChange={(event, date) => {
                                    if (date) {
                                        setTempDate(date);
                                    }
                                }}
                                themeVariant={isDarkMode ? 'dark' : 'light'}
                            />

                            <TouchableOpacity
                                onPress={handleConfirm}
                                style={{
                                    marginTop: 16,
                                    backgroundColor: theme.text,
                                    paddingVertical: 12,
                                    borderRadius: 8,
                                    alignItems: 'center',
                                    minHeight: 44,
                                }}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                activeOpacity={0.7}
                            >
                                <Text style={{ color: theme.background, fontSize: 16 }}>Select</Text>
                            </TouchableOpacity>
                        </Pressable>
                    </Pressable>
                </Modal>
            )}
        </View>
    );
};

export default CalendarPicker;
