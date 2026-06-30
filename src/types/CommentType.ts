export interface CommentStateType {
    postCommentLoading: boolean;
    postCommentError: string | null;
    postCommentData: any | null;

    linkCommentLoading: boolean;
    linkCommentError: string | null;
    linkCommentData: any | null;

    commentsLoading: boolean;
    commentsError: string | null;
    commentsData: any[] | null;
}

export interface Comment {
    id: string;
    applicantAuthor: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface PostCommentRequest {
    applicantAuthor: string;
    content: string;
}

export interface LinkCommentRequest {
    comment: string;
    visaApplication: string;
}

export interface CommentResponse {
    statusCode: number;
    message: string;
    data: Comment;
    timestamp: string;
}

export interface LinkCommentResponse {
    statusCode: number;
    message: string;
    data: any;
    timestamp: string;
}
