import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    Pressable,
    Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../constants/colors';
import { useAppDispatch, useAppSelector } from '../../hooks/useStore';
import { fetchCurrentUser, changePassword } from '../../store/slices/loginSlice';
import { formatDate } from '../../utils/formatDate';
import InputBox from '../../component/Input';
import { Button } from '../../component/Button';
import Toast from 'react-native-toast-message';

interface UserProfile {
    id: string;
    office: string;
    email: string;
    contact: string;
    applicantProfile: {
        id: string;
        firstName: string;
        middleName: string | null;
        lastName: string;
        gender: string;
        profilePicture: string | null;
    } | null;
    staffProfile: {
        firstName: string;
        middleName: string | null;
        lastName: string;
        gender: string;
        dateOfBirth: string;
        isFirstlogin: boolean;
        firstloginAt: string;
    } | null;
    firstName: string;
    middlename: string | null;
    lastName: string;
    gender: string;
    dateOfBirth: string | null;
    isFirstlogin: boolean;
    firstLoginAt: string | null;
    lastLoginAt: string | null;
    profilePicture: string | null;
    roles: string[];
    permissions: Array<{
        code: string;
        description: string;
    }>;
}

const Profile = () => {
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const insets = useSafeAreaInsets();
    const dispatch = useAppDispatch();
    const { user, loginDataLoading } = useAppSelector((state) => state.login);
    const [profileData, setProfileData] = useState<UserProfile | null>(null);
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    const styles = getStyles(theme, isDarkMode, insets);

    // Validate password strength
    const validatePasswordStrength = (password: string): string | null => {
        if (!password) return null;
        
        if (password.length < 8) {
            return 'Password must contain at least 8 characters';
        }
        
        if (!/[A-Z]/.test(password)) {
            return 'Password must contain at least one uppercase letter';
        }
        
        if (!/[a-z]/.test(password)) {
            return 'Password must contain at least one lowercase letter';
        }
        
        if (!/[0-9]/.test(password)) {
            return 'Password must contain at least one number';
        }
        
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            return 'Password must contain at least one special character';
        }
        
        return null;
    };

    useEffect(() => {
        const loadProfile = async () => {
            const action = await dispatch(fetchCurrentUser());
            if (fetchCurrentUser.fulfilled.match(action)) {
                setProfileData(action.payload.data);
            }
        };
        loadProfile();
    }, [dispatch]);

    const getFullName = () => {
        if (!profileData) return '';
        const firstName = profileData.firstName || profileData.applicantProfile?.firstName || '';
        const middleName = profileData.middlename || profileData.applicantProfile?.middleName || '';
        const lastName = profileData.lastName || profileData.applicantProfile?.lastName || '';
        return [firstName, middleName, lastName].filter(Boolean).join(' ');
    };

    const getInitials = () => {
        const fullName = getFullName();
        if (!fullName) return '';
        
        const nameParts = fullName.trim().split(' ').filter(Boolean);
        if (nameParts.length === 0) return '';
        
        if (nameParts.length === 1) {
            return nameParts[0].charAt(0).toUpperCase();
        }
        
        // Get first letter of first name and first letter of last name
        return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
    };

    const getProfilePicture = () => {
        return profileData?.profilePicture || profileData?.applicantProfile?.profilePicture || null;
    };

    const getInitialsBackgroundColor = () => {
        // Generate a color based on the user's name for consistency
        const name = getFullName();
        if (!name) return theme.primary;
        
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
            '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52BE80',
            '#E74C3C', '#3498DB', '#9B59B6', '#1ABC9C', '#F39C12'
        ];
        
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        return colors[Math.abs(hash) % colors.length];
    };

    const getGender = () => {
        return profileData?.gender || profileData?.applicantProfile?.gender || 'Not specified';
    };

    const getDateOfBirth = () => {
        const dob = profileData?.dateOfBirth || profileData?.staffProfile?.dateOfBirth;
        if (!dob) return 'Not provided';
        return formatDate(dob);
    };

    const formatRole = (role: string) => {
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    };

    const handleChangePassword = async () => {
        Keyboard.dismiss();
        
        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'All Fields Required',
                text2: 'Please fill in all password fields',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        // Validate password strength
        const passwordValidationError = validatePasswordStrength(newPassword);
        if (passwordValidationError) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Password',
                text2: passwordValidationError,
                position: 'top',
                visibilityTime: 4000,
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'Password Mismatch',
                text2: 'New password and confirm password do not match',
                position: 'top',
                visibilityTime: 3000,
            });
            return;
        }

        setIsChangingPassword(true);
        try {
            const resultAction = await dispatch(changePassword({ 
                currentPassword, 
                newPassword, 
                confirmPassword 
            }));
            
            if (changePassword.fulfilled.match(resultAction)) {
                const result = resultAction.payload;
                if (result?.statusCode === 200) {
                    Toast.show({
                        type: 'success',
                        text1: 'Password Changed',
                        text2: 'Your password has been changed successfully',
                        position: 'top',
                        visibilityTime: 3000,
                    });
                    // Reset form and close modal
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setShowChangePasswordModal(false);
                }
            } else if (changePassword.rejected.match(resultAction)) {
                const errorMessage = resultAction.payload || 'Failed to change password';
                Toast.show({
                    type: 'error',
                    text1: 'Change Password Failed',
                    text2: errorMessage,
                    position: 'top',
                    visibilityTime: 4000,
                });
            }
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Change Password Failed',
                text2: error?.message || 'Please try again later',
                position: 'top',
                visibilityTime: 4000,
            });
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleCloseModal = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError('');
        setShowChangePasswordModal(false);
    };

    const handleNewPasswordChange = (text: string) => {
        setNewPassword(text);
        // Validate password strength as user types
        const error = validatePasswordStrength(text);
        setPasswordError(error || '');
    };

    if (loginDataLoading || !profileData) {
        return (
            <AppLayout title="Profile">
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.primary} />
                    <Text style={[styles.loadingText, { color: theme.text }]}>Loading profile...</Text>
                </View>
            </AppLayout>
        );
    }

    return (
        <AppLayout title="Profile">
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Header Section */}
                <View style={styles.profileHeader}>
                    <View style={styles.profileImageContainer}>
                        {getProfilePicture() ? (
                            <Image
                                source={{ uri: getProfilePicture() }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <View style={[styles.profileImagePlaceholder, { backgroundColor: getInitialsBackgroundColor() }]}>
                                <Text style={styles.profileInitials}>{getInitials()}</Text>
                            </View>
                        )}
                        {/* <TouchableOpacity style={styles.editImageButton}>
                            <Icon name="camera" size={16} color="#fff" />
                        </TouchableOpacity> */}
                    </View>

                    <Text style={[styles.profileName, { color: theme.text }]}>{getFullName()}</Text>
                    <Text style={[styles.profileEmail, { color: theme.subtext }]}>{profileData.email}</Text>

                    {/* Role Badge */}
                    <View style={styles.roleContainer}>
                        {profileData.roles.map((role, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.roleBadge,
                                    { backgroundColor: isDarkMode ? '#333' : '#f0f0f0' },
                                ]}
                            >
                                <Text style={[styles.roleText, { color: theme.text }]}>
                                    {formatRole(role)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Personal Information Card */}
                <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
                    <View style={styles.cardHeader}>
                        <Icon name="user" size={20} color={theme.primary} />
                        <Text style={[styles.cardTitle, { color: theme.text }]}>Personal Information</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Icon name="mail" size={16} color={theme.subtext} />
                            <View style={styles.infoContent}>
                                <Text style={[styles.infoLabel, { color: theme.subtext }]}>Email</Text>
                                <Text style={[styles.infoValue, { color: theme.text }]}>{profileData.email}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Icon name="phone" size={16} color={theme.subtext} />
                            <View style={styles.infoContent}>
                                <Text style={[styles.infoLabel, { color: theme.subtext }]}>Contact</Text>
                                <Text style={[styles.infoValue, { color: theme.text }]}>
                                    {profileData.contact || 'Not provided'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Icon name="calendar" size={16} color={theme.subtext} />
                            <View style={styles.infoContent}>
                                <Text style={[styles.infoLabel, { color: theme.subtext }]}>Date of Birth</Text>
                                <Text style={[styles.infoValue, { color: theme.text }]}>{getDateOfBirth()}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Icon name="users" size={16} color={theme.subtext} />
                            <View style={styles.infoContent}>
                                <Text style={[styles.infoLabel, { color: theme.subtext }]}>Gender</Text>
                                <Text style={[styles.infoValue, { color: theme.text }]}>{getGender()}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Account Information Card */}
                <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
                    <View style={styles.cardHeader}>
                        <Icon name="settings" size={20} color={theme.primary} />
                        <Text style={[styles.cardTitle, { color: theme.text }]}>Account Information</Text>
                    </View>

                    <TouchableOpacity 
                        style={styles.changePasswordButton}
                        onPress={() => setShowChangePasswordModal(true)}
                    >
                        <View style={styles.changePasswordContent}>
                            <Icon name="lock" size={18} color={theme.primary} />
                            <Text style={[styles.changePasswordText, { color: theme.text }]}>
                                Change Password
                            </Text>
                        </View>
                        <Icon name="chevron-right" size={20} color={theme.subtext} />
                    </TouchableOpacity>
                    {profileData.firstLoginAt && <View style={styles.divider} />}

                    {profileData.firstLoginAt && (
                        <>
                            <View style={styles.infoRow}>
                                <View style={styles.infoItem}>
                                    <Icon name="log-in" size={16} color={theme.subtext} />
                                    <View style={styles.infoContent}>
                                        <Text style={[styles.infoLabel, { color: theme.subtext }]}>First Login</Text>
                                        <Text style={[styles.infoValue, { color: theme.text }]}>
                                            {formatDate(profileData.firstLoginAt)}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                            <View style={styles.divider} />
                        </>
                    )}

                    {profileData.lastLoginAt && (
                        <View style={styles.infoRow}>
                            <View style={styles.infoItem}>
                                <Icon name="clock" size={16} color={theme.subtext} />
                                <View style={styles.infoContent}>
                                    <Text style={[styles.infoLabel, { color: theme.subtext }]}>Last Login</Text>
                                    <Text style={[styles.infoValue, { color: theme.text }]}>
                                        {formatDate(profileData.lastLoginAt)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    )}
                </View>

                {/* Permissions Card */}
                {profileData.permissions && profileData.permissions.length > 0 && (
                    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
                        <View style={styles.cardHeader}>
                            <Icon name="shield" size={20} color={theme.primary} />
                            <Text style={[styles.cardTitle, { color: theme.text }]}>Permissions</Text>
                        </View>

                        {profileData.permissions.map((permission, index) => (
                            <View key={index}>
                                <View style={styles.permissionItem}>
                                    <View style={[styles.permissionIcon, { backgroundColor: theme.iconBackGroundColor }]}>
                                        <Icon name="check-circle" size={16} color={theme.primary} />
                                    </View>
                                    <View style={styles.permissionContent}>
                                        <Text style={[styles.permissionCode, { color: theme.text }]}>
                                            {permission.code.replace(/_/g, ' ')}
                                        </Text>
                                        <Text style={[styles.permissionDescription, { color: theme.subtext }]}>
                                            {permission.description}
                                        </Text>
                                    </View>
                                </View>
                                {index < profileData.permissions.length - 1 && <View style={styles.divider} />}
                            </View>
                        ))}
                    </View>
                )}

                {/* Edit Profile Button */}
                {/* <TouchableOpacity
                    style={[
                        styles.editButton,
                        { backgroundColor: isDarkMode ? '#fff' : '#000' },
                    ]}
                >
                    <Icon
                        name="edit-2"
                        size={18}
                        color={isDarkMode ? '#000' : '#fff'}
                    />
                    <Text
                        style={[
                            styles.editButtonText,
                            { color: isDarkMode ? '#000' : '#fff' },
                        ]}
                    >
                        Edit Profile
                    </Text>
                </TouchableOpacity> */}

                <View style={{ height: Math.max(20, insets.bottom) }} />
            </ScrollView>

            {/* Change Password Modal */}
            <Modal
                visible={showChangePasswordModal}
                transparent
                animationType="slide"
                onRequestClose={handleCloseModal}
            >
                <Pressable style={styles.modalOverlay} onPress={handleCloseModal}>
                    <Pressable style={[styles.modalContent, { backgroundColor: theme.cardBackground }]} onPress={(e) => e.stopPropagation()}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>Change Password</Text>
                            <TouchableOpacity onPress={handleCloseModal}>
                                <Icon name="x" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <InputBox
                                icon="lock"
                                placeholder="Current Password"
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureToggle
                                showSecure={showCurrentPassword}
                                onToggleSecure={() => setShowCurrentPassword(!showCurrentPassword)}
                            />

                            <InputBox
                                icon="lock"
                                placeholder="New Password"
                                value={newPassword}
                                onChangeText={handleNewPasswordChange}
                                secureToggle
                                showSecure={showNewPassword}
                                onToggleSecure={() => setShowNewPassword(!showNewPassword)}
                                error={!!passwordError}
                                errorMessage={passwordError}
                            />

                            <InputBox
                                icon="lock"
                                placeholder="Confirm New Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureToggle
                                showSecure={showConfirmPassword}
                                onToggleSecure={() => setShowConfirmPassword(!showConfirmPassword)}
                            />

                            <Button
                                title={isChangingPassword ? "Changing..." : "Change Password"}
                                onPress={handleChangePassword}
                                style={isChangingPassword && { opacity: 0.7 }}
                            />

                            <TouchableOpacity 
                                style={styles.cancelButton}
                                onPress={handleCloseModal}
                            >
                                <Text style={[styles.cancelButtonText, { color: theme.subtext }]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </Pressable>
                </Pressable>
            </Modal>
        </AppLayout>
    );
};

const getStyles = (theme: any, isDarkMode: boolean, insets: any) =>
    StyleSheet.create({
        scrollContainer: {
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: Math.max(40, insets.bottom + 20),
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: 12,
        },
        loadingText: {
            fontSize: 16,
            fontFamily: 'Poppins-Regular',
        },
        profileHeader: {
            alignItems: 'center',
            marginBottom: 24,
        },
        profileImageContainer: {
            position: 'relative',
            marginBottom: 16,
        },
        profileImage: {
            width: 120,
            height: 120,
            borderRadius: 60,
            borderWidth: 4,
            borderColor: isDarkMode ? '#333' : '#fff',
        },
        profileImagePlaceholder: {
            width: 120,
            height: 120,
            borderRadius: 60,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 4,
            borderColor: isDarkMode ? '#333' : '#fff',
        },
        profileInitials: {
            fontSize: 48,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
            color: '#FFFFFF',
            textAlign: 'center',
        },
        editImageButton: {
            position: 'absolute',
            bottom: 0,
            right: 0,
            backgroundColor: theme.primary,
            width: 36,
            height: 36,
            borderRadius: 18,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 3,
            borderColor: theme.cardBackground,
        },
        profileName: {
            fontSize: 28,
            fontWeight: '700',
            fontFamily: 'Poppins-Bold',
            marginBottom: 4,
            textAlign: 'center',
        },
        profileEmail: {
            fontSize: 15,
            fontFamily: 'Poppins-Regular',
            marginBottom: 12,
            textAlign: 'center',
        },
        roleContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            justifyContent: 'center',
        },
        roleBadge: {
            paddingHorizontal: 16,
            paddingVertical: 6,
            borderRadius: 20,
        },
        roleText: {
            fontSize: 12,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        card: {
            borderRadius: 20,
            padding: 20,
            marginBottom: 16,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDarkMode ? 0.3 : 0.1,
            shadowRadius: 8,
            elevation: 4,
        },
        cardHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
        },
        cardTitle: {
            fontSize: 18,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        infoRow: {
            marginVertical: 4,
        },
        infoItem: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
        },
        infoContent: {
            flex: 1,
        },
        infoLabel: {
            fontSize: 12,
            fontFamily: 'Poppins-Regular',
            marginBottom: 4,
        },
        infoValue: {
            fontSize: 15,
            fontWeight: '500',
            fontFamily: 'Poppins-Medium',
        },
        divider: {
            height: 1,
            backgroundColor: theme.borderColor,
            marginVertical: 16,
            opacity: 0.3,
        },
        permissionItem: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
            marginVertical: 4,
        },
        permissionIcon: {
            width: 32,
            height: 32,
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
        },
        permissionContent: {
            flex: 1,
        },
        permissionCode: {
            fontSize: 14,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
            marginBottom: 2,
        },
        permissionDescription: {
            fontSize: 12,
            fontFamily: 'Poppins-Regular',
            lineHeight: 18,
        },
        editButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            paddingVertical: 14,
            borderRadius: 12,
            marginTop: 8,
        },
        editButtonText: {
            fontSize: 16,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        changePasswordButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 12,
            paddingHorizontal: 4,
        },
        changePasswordContent: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        changePasswordText: {
            fontSize: 15,
            fontWeight: '500',
            fontFamily: 'Poppins-Medium',
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'flex-end',
        },
        modalContent: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 20,
            paddingBottom: Math.max(20, insets.bottom + 20),
            maxHeight: '80%',
        },
        modalHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
        },
        modalTitle: {
            fontSize: 22,
            fontWeight: '600',
            fontFamily: 'Poppins-SemiBold',
        },
        cancelButton: {
            marginTop: 12,
            paddingVertical: 12,
            alignItems: 'center',
        },
        cancelButtonText: {
            fontSize: 15,
            fontWeight: '500',
            fontFamily: 'Poppins-Medium',
        },
    });

export default Profile;