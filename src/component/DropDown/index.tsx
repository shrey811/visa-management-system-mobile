import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ViewStyle,
    Modal,
    FlatList,
    ImageSourcePropType,
    Image,
    ScrollView,
    TextInput,
    Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../context/ThemeContext';
import Divider from '../Divider';
import { darkTheme, lightTheme } from '../../constants/colors';

interface Option {
    label: string;
    value: string;
    imageUrl?: string; // Optional flag/image URL for countries
}

interface DropdownProps {
    icon?: string | ImageSourcePropType;
    label?: string;
    options: Option[];
    selected: Option | string | null;
    onSelect: (option: Option) => void;
    placeholder?: string;
    style?: ViewStyle;
    error?: boolean;
    errorMessage?: string;
    noShadow?: boolean;
    disabled?: boolean;
    searchable?: boolean;

}

const Dropdown: React.FC<DropdownProps> = ({
    icon,
    label,
    options,
    selected,
    onSelect,
    placeholder,
    style,
    error,
    errorMessage,
    noShadow,
    disabled,
    searchable = false,
}) => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const [open, setOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const showError = !!error;

    // Filter options based on search query
    const filteredOptions = searchable && searchQuery
        ? options.filter(option =>
            option.label.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : options;

    return (
        <View style={{ marginBottom: 16 }}>
            {label && (
                <View style={styles.labelWrapper}>
                    <Text style={styles.labelText}>{label}</Text>
                </View>
            )}
            <TouchableOpacity
                style={[
                    styles.inputBox,
                    { backgroundColor: disabled ? theme.disabledBackground : theme.inputBackground },
                    showError && { borderColor: theme.errorText, borderWidth: 1 },
                    noShadow
                        ? {
                            shadowOpacity: 0,
                            elevation: 0,
                            borderWidth: 1,
                            borderColor: theme.borderColor || '#ccc'
                        }
                        : {},
                    style,
                    disabled && { opacity: 0.5 } // 🔹 Make it visually look disabled
                ]}
                onPress={() => !disabled && setOpen(true)} // 🔹 Prevent open if disabled
                activeOpacity={disabled ? 1 : 0.8} // 🔹 No visual feedback when disabled
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                {icon && (
                    <>
                        {typeof icon === 'string' ? (
                            <Icon name={icon} size={18} style={[styles.icon, { color: theme.iconColor }]} />
                        ) : (
                            <Image source={icon} style={[styles.icon, { width: 20, height: 20, resizeMode: 'contain' }]} />
                        )}
                        <Divider
                            direction="vertical"
                            color={theme.divider}
                            thickness={1}
                            length={28}
                            margin={8}
                        />
                    </>
                )}

                {/* <Divider direction="vertical" color={theme.divider} thickness={1} length={28} margin={8} /> */}
                {(() => {
                    const selectedOption = selected === null || selected === undefined || selected === ''
                        ? null
                        : typeof selected === 'object' 
                            ? selected 
                            : options.find(opt => opt.value === selected);
                    
                    return (
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                            {selectedOption?.imageUrl && (
                                <>
                                    <Image 
                                        source={{ uri: selectedOption.imageUrl }} 
                                        style={[styles.flagIcon, { width: 24, height: 18 }]} 
                                        resizeMode="contain"
                                    />
                                    <View style={{ width: 8 }} />
                                </>
                            )}
                            <Text style={[styles.label, { color: selected ? theme.text : theme.subtext }]}>
                                {selectedOption?.label || placeholder || 'Select one'}
                            </Text>
                        </View>
                    );
                })()}
                <Icon name="chevron-down" size={20} style={{ color: theme.iconColor }} />
            </TouchableOpacity>

            {showError && errorMessage && (
                <Text style={[styles.errorText, { color: theme.errorText }]}>{errorMessage}</Text>
            )}

            <Modal visible={open} transparent animationType="fade">
                <TouchableOpacity
                    activeOpacity={1}
                    style={styles.overlay}
                    onPressOut={() => {
                        setOpen(false);
                        setSearchQuery('');
                    }}
                >
                    <View
                        style={[
                            styles.modalBox,
                            { backgroundColor: theme.inputBackground, shadowColor: theme.text },
                            noShadow
                                ? {
                                    shadowOpacity: 0,
                                    elevation: 0,
                                    borderWidth: 1,
                                    borderColor: theme.borderColor || '#ccc',
                                    shadowOffset: { width: 0, height: 0 },
                                    shadowRadius: 0,
                                }
                                : {}
                        ]}
                    >
                        {searchable && (
                            <View style={styles.searchContainer}>
                                <Icon name="search" size={18} style={[styles.searchIcon, { color: theme.iconColor }]} />
                                <TextInput
                                    style={[styles.searchInput, { color: theme.text }]}
                                    placeholder="Search..."
                                    placeholderTextColor={theme.subtext}
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity 
                                        onPress={() => setSearchQuery('')}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        activeOpacity={0.7}
                                    >
                                        <Icon name="x" size={18} style={{ color: theme.iconColor }} />
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((item) => {
                                    const isSelected = item.value === (typeof selected === 'string' ? selected : selected?.value);
                                    return (
                                        <TouchableOpacity
                                            key={item.value}
                                            style={[
                                                styles.option,
                                                styles.optionRow,
                                                isSelected && {
                                                    backgroundColor: isDarkMode ? '#333' : '#f0f0f0',
                                                    borderRadius: 8,
                                                },
                                            ]}
                                            onPress={() => {
                                                onSelect(item);
                                                setOpen(false);
                                                setSearchQuery('');
                                            }}
                                            hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                                            activeOpacity={0.7}
                                        >
                                            {item.imageUrl && (
                                                <Image 
                                                    source={{ uri: item.imageUrl }} 
                                                    style={styles.flagIcon} 
                                                    resizeMode="contain"
                                                />
                                            )}
                                            <Text style={{
                                                color: isSelected ? theme.primary : theme.text,
                                                fontWeight: isSelected ? '600' : '400',
                                                flex: 1,
                                            }}>
                                                {item.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })
                            ) : (
                                <View style={styles.noResultsContainer}>
                                    <Text style={[styles.noResultsText, { color: theme.subtext }]}>
                                        No results found
                                    </Text>
                                </View>
                            )}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const getStyles = (theme) =>
    StyleSheet.create({
        inputBox: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 14,
            borderRadius: 14,
            minHeight: 52,
            height: 52,
            elevation: 1,
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },

        icon: {
            marginRight: 6,
        },
        label: {
            flex: 1,
            fontSize: 15,
        },
        errorText: {
            marginTop: 4,
            marginLeft: 6,
            fontSize: 12,
        },
        overlay: {
            flex: 1,
            justifyContent: 'center',
            padding: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
        },
        modalBox: {
            borderRadius: 16,
            maxHeight: 500,
            padding: 10,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
            elevation: 5,
        },
        option: {
            paddingVertical: 12,
            paddingHorizontal: 10,
            marginBottom: 4,
        },
        optionRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        flagIcon: {
            width: 24,
            height: 18,
            borderRadius: 2,
        },
        labelWrapper: {
            marginBottom: Platform.select({
                ios: 8,
                android: 4, // Reduced spacing for Android
                default: 8,
            }),
            marginLeft: 4,
        },
        labelText: {
            fontFamily: 'Poppins',
            fontWeight: '500',
            fontSize: 14,
            lineHeight: 20,
            color: theme.text, // Or use theme.text if dynamic theming is preferred
            includeFontPadding: false, // Android specific - removes extra padding
            textAlignVertical: 'center', // Android specific
        },
        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.background,
            borderRadius: 8,
            paddingHorizontal: 10,
            marginBottom: 10,
            borderWidth: 1,
            borderColor: theme.borderColor || '#ccc',
        },
        searchIcon: {
            marginRight: 8,
        },
        searchInput: {
            flex: 1,
            paddingVertical: 10,
            fontSize: 15,
        },
        noResultsContainer: {
            padding: 20,
            alignItems: 'center',
        },
        noResultsText: {
            fontSize: 14,
            fontStyle: 'italic',
        },
    });

export default Dropdown;
