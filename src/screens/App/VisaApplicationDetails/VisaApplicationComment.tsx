import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../context/ThemeContext';
import { darkTheme, lightTheme } from '../../../constants/colors';
import CustomCard from '../../../component/Card/customcard';
import Icon from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../hooks/useStore';
import { postComment, linkCommentToVisaApplication, getVisaApplicationComments, clearCommentData, clearLinkData } from '../../../store/slices/commentSlice';
import { fetchCurrentUser } from '../../../store/slices/loginSlice';
import { shallowEqual } from 'react-redux';
import Toast from 'react-native-toast-message';

interface Comment {
    id: string;
    author: string;
    role: string;
    content: string;
    timestamp: string;
    avatar?: string;
}

interface RouteParams {
    applicationId: string;
}

const VisaApplicationComment: React.FC = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { applicationId } = route.params as RouteParams;
    const { isDarkMode } = useTheme();
    const theme = isDarkMode ? darkTheme : lightTheme;
    const styles = getStyles(theme);
    const dispatch = useAppDispatch();

    const [commentText, setCommentText] = useState('');
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

    const {
        postCommentLoading,
        postCommentError,
        postCommentData,
        linkCommentLoading,
        linkCommentError,
        linkCommentData,
        commentsLoading,
        commentsError,
        commentsData
    } = useAppSelector((state) => ({
        postCommentLoading: state.comment.postCommentLoading,
        postCommentError: state.comment.postCommentError,
        postCommentData: state.comment.postCommentData,
        linkCommentLoading: state.comment.linkCommentLoading,
        linkCommentError: state.comment.linkCommentError,
        linkCommentData: state.comment.linkCommentData,
        commentsLoading: state.comment.commentsLoading,
        commentsError: state.comment.commentsError,
        commentsData: state.comment.commentsData
    }), shallowEqual);
    const userData = useAppSelector((state) => state.login.user, shallowEqual);
    // Use applicantProfile.id as the user ID for comments
    const userId = userData?.applicantProfile?.id || userData?.id;

    useEffect(() => {
        // Fetch user data if not available
        if (!userData) {
            console.log('User data not available, fetching current user data...');
            dispatch(fetchCurrentUser());
        }
    }, [userData, dispatch]);

    // Load comments when component mounts
    useEffect(() => {
        if (applicationId) {
            dispatch(getVisaApplicationComments(applicationId));
        }
    }, [applicationId, dispatch]);

    // Handle successful comment posting - link to visa application in background
    useEffect(() => {
        if (postCommentData && postCommentData.data) {
            console.log('Comment posted successfully:', postCommentData);
            const commentId = postCommentData.data.id;
            console.log('Linking comment to visa application in background:', {
                comment: commentId,
                visaApplication: applicationId
            });
            // Step 2: Link the comment to the visa application (background, no alerts)
            dispatch(linkCommentToVisaApplication({
                comment: commentId,
                visaApplication: applicationId
            }));
        }
    }, [postCommentData, applicationId, dispatch]);

    // Handle successful linking - refresh comments silently
    useEffect(() => {
        if (linkCommentData) {
            setCommentText('');
            // Clear the data and refresh comments silently
            dispatch(clearCommentData());
            dispatch(clearLinkData());
            dispatch(getVisaApplicationComments(applicationId));
        }
    }, [linkCommentData, applicationId, dispatch]);

    // Handle errors - log only, no alerts
    useEffect(() => {
        if (postCommentError) {
            console.error('Post comment error:', postCommentError);
            // Clear error silently
            dispatch(clearCommentData());
        }
        if (linkCommentError) {
            console.error('Link comment error:', linkCommentError);
            // Clear error silently
            dispatch(clearLinkData());
        }
    }, [postCommentError, linkCommentError, dispatch]);

    const handlePostComment = async () => {
        if (!commentText.trim()) {
            Alert.alert('Error', 'Please enter a comment');
            return;
        }

        // Get the applicant profile ID (preferred) or fallback to user ID
        const applicantAuthorId = userData?.applicantProfile?.id || userData?.id;

        if (!applicantAuthorId) {
            Alert.alert('Error', 'User not found. Please login again.');
            // Try to fetch user data
            dispatch(fetchCurrentUser());
            return;
        }

        console.log('Posting comment with data:', {
            applicantAuthor: applicantAuthorId,
            content: commentText.trim(),
            userData: userData
        });

        try {
            // Step 1: Post the comment using applicantProfile.id
            const resultAction = await dispatch(postComment({
                applicantAuthor: applicantAuthorId,
                content: commentText.trim()
            }));

            if (postComment.rejected.match(resultAction)) {
                const errorMessage = (resultAction.payload as string) || 'Failed to post comment';
                Alert.alert('Error', errorMessage);
            }
        } catch (error: any) {
            console.error('Error posting comment:', error);
            Alert.alert('Error', error?.message || 'Failed to post comment');
        }
    };

    const handleInputFocus = () => {
        setIsKeyboardVisible(true);
    };

    const handleInputBlur = () => {
        setIsKeyboardVisible(false);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                    <Icon name="x" size={24} color={theme.text} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.postButton, { opacity: commentText.trim() && !postCommentLoading && !linkCommentLoading ? 1 : 0.5 }]}
                    onPress={handlePostComment}
                    disabled={!commentText.trim() || postCommentLoading || linkCommentLoading}
                >
                    <Text style={styles.postButtonText}>
                        {postCommentLoading || linkCommentLoading ? 'Posting...' : 'Post'}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Comments Section */}
                <View style={styles.commentsContainer}>
                    {commentsLoading ? (
                        <View style={styles.loadingContainer}>
                            <Text style={styles.loadingText}>Loading comments...</Text>
                        </View>
                    ) : commentsData && commentsData.length > 0 ? (
                        commentsData.map((comment: any, index: number) => {
                            // Handle the new API response structure
                            const commentAuthor = comment.commentAuthor || {};
                            const authorName = commentAuthor.applicantAuthorName || commentAuthor.staffAuthorName || 'User';
                            
                            // Determine role: If applicantAuthorName exists, show "Applicant", otherwise show staff role
                            let roleLabel = 'User';
                            if (commentAuthor.applicantAuthorName) {
                                roleLabel = 'Applicant';
                            } else if (commentAuthor.staffAuthorRoles && commentAuthor.staffAuthorRoles.length > 0) {
                                roleLabel = commentAuthor.staffAuthorRoles[0]; // Use first staff role
                            } else if (commentAuthor.staffAuthorName) {
                                roleLabel = 'Staff';
                            }
                            
                            const commentContent = commentAuthor.commentContent || '';
                            const commentDate = commentAuthor.commentCreatedAt;
                            const profilePicture = commentAuthor.applicantAuthorProfilePicture || commentAuthor.staffAuthorProfilePicture || null;
                            
                            return (
                                <View key={index} style={styles.commentItem}>
                                    {/* Comment Author */}
                                    <View style={styles.commentHeader}>
                                        <View style={styles.authorInfo}>
                                            <View style={styles.avatarContainer}>
                                                {profilePicture ? (
                                                    <Icon name="user" size={20} color={theme.subtext} />
                                                ) : (
                                                    <Icon name="user" size={20} color={theme.subtext} />
                                                )}
                                            </View>
                                            <View style={styles.authorDetails}>
                                                <Text style={styles.authorName}>{authorName}</Text>
                                                <View style={styles.authorMeta}>
                                                    <Text style={styles.authorRole}>@{roleLabel}</Text>
                                                    <Text style={styles.metaDot}>•</Text>
                                                    <Text style={styles.timestamp}>
                                                        {commentDate 
                                                            ? (() => {
                                                                const date = new Date(commentDate);
                                                                const time = date.toLocaleString('en-US', {
                                                                    hour: 'numeric',
                                                                    minute: '2-digit',
                                                                    hour12: true
                                                                });
                                                                const dateStr = date.toLocaleDateString('en-US', {
                                                                    month: '2-digit',
                                                                    day: '2-digit',
                                                                    year: 'numeric'
                                                                });
                                                                return `${time} • ${dateStr}`;
                                                            })()
                                                            : 'Recently'}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Comment Content */}
                                    <View style={styles.commentContent}>
                                        <Text style={styles.commentText}>{commentContent}</Text>
                                    </View>

                                    {/* Reply Thread Line */}
                                    {index < commentsData.length - 1 && <View style={styles.threadLine} />}
                                </View>
                            );
                        })
                    ) : (
                        <View style={styles.noCommentsContainer}>
                            <Icon name="message-circle" size={40} color={theme.subtext} />
                            <Text style={styles.noCommentsText}>No comments yet</Text>
                            <Text style={styles.noCommentsSubtext}>Be the first to comment on this application</Text>
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Input Section */}
            <View style={styles.inputSection}>
                {/* Comment Input with Send Button */}
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.commentInput}
                        placeholder="Post Your Comment"
                        placeholderTextColor={theme.subtext}
                        value={commentText}
                        onChangeText={setCommentText}
                        onFocus={handleInputFocus}
                        onBlur={handleInputBlur}
                        multiline
                        maxLength={500}
                    />
                    {commentText.trim().length > 0 && (
                        <TouchableOpacity
                            style={styles.sendButton}
                            onPress={handlePostComment}
                            disabled={postCommentLoading || linkCommentLoading}
                        >
                            <Icon 
                                name="send" 
                                size={20} 
                                color={postCommentLoading || linkCommentLoading ? theme.subtext : theme.primary} 
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.background,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 20,
            paddingVertical: 12,
            paddingTop: 50,
            backgroundColor: theme.background,
            borderBottomWidth: 1,
            borderBottomColor: theme.borderColor,
        },
        closeButton: {
            padding: 8,
        },
        postButton: {
            backgroundColor: theme.primary,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
        },
        postButtonText: {
            color: '#FFFFFF',
            fontSize: 14,
            fontWeight: '600',
        },
        scrollView: {
            flex: 1,
            backgroundColor: theme.background,
        },
        commentsContainer: {
            paddingHorizontal: 20,
            paddingTop: 20,
        },
        commentItem: {
            marginBottom: 12,
        },
        commentHeader: {
            marginBottom: 8,
        },
        authorInfo: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        avatarContainer: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.iconBackGroundColor,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 12,
        },
        authorDetails: {
            flex: 1,
        },
        authorName: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 2,
        },
        authorMeta: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        authorRole: {
            fontSize: 14,
            color: theme.subtext,
        },
        metaDot: {
            fontSize: 14,
            color: theme.subtext,
            marginHorizontal: 6,
        },
        timestamp: {
            fontSize: 14,
            color: theme.subtext,
        },
        commentContent: {
            marginLeft: 52, // Align with author name
        },
        commentText: {
            fontSize: 15,
            color: theme.text,
            lineHeight: 22,
        },
        threadLine: {
            width: 2,
            height: 20,
            backgroundColor: theme.borderColor,
            marginLeft: 19, // Center of avatar
            marginTop: 8,
        },
        inputSection: {
            backgroundColor: theme.background,
            borderTopWidth: 1,
            borderTopColor: theme.borderColor,
            paddingTop: 12,
            paddingBottom: 20,
        },
        inputContainer: {
            paddingHorizontal: 20,
            flexDirection: 'row',
            alignItems: 'flex-end',
        },
        commentInput: {
            flex: 1,
            backgroundColor: theme.inputBackground,
            borderRadius: 24,
            paddingHorizontal: 16,
            paddingVertical: 12,
            paddingRight: 50, // Space for send button
            fontSize: 16,
            color: theme.text,
            minHeight: 50,
            maxHeight: 120,
            textAlignVertical: 'top',
            borderWidth: 1,
            borderColor: theme.borderColor,
        },
        sendButton: {
            position: 'absolute',
            right: 28,
            bottom: 12,
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: 'transparent',
            justifyContent: 'center',
            alignItems: 'center',
        },
        loadingContainer: {
            alignItems: 'center',
            paddingVertical: 40,
        },
        loadingText: {
            fontSize: 14,
            color: theme.subtext,
        },
        noCommentsContainer: {
            alignItems: 'center',
            paddingVertical: 60,
        },
        noCommentsText: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.text,
            marginTop: 12,
            marginBottom: 4,
        },
        noCommentsSubtext: {
            fontSize: 14,
            color: theme.subtext,
            textAlign: 'center',
        },
    });

export default VisaApplicationComment;
