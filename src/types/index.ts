export enum PostType {
    FEED = "FEED",
    STORY = "STORY"
}

// User & Role Types
export enum Role {
    USER = "USER",
    MARKETING = "MARKETING",
    OWNER = "OWNER",
    ADMIN = "ADMIN"
}

export enum SubscriptionPlan {
    FREE = "FREE",
    SILVER = "SILVER",
    GOLD = "GOLD",
    PLATINUM = "PLATINUM"
}

// Post Types
export interface IPost {
    id: string;
    userId: string;
    imageUrl: string;
    caption: string | null;
    type: PostType;
    views: number;
    createdAt: Date;
    expiresAt: Date | null;
}

// User Types
export interface IUser {
    id: string;
    name: string | null;
    email: string | null;
    emailVerified: Date | null;
    image: string | null;
    username: string | null;
    bio: string | null;
    address: string | null;
    website: string | null;
    jobTitle: string | null;
    phoneNumber: string | null;
    showPhoneOnProfile: boolean;
    role: Role;
    subscriptionStatus: SubscriptionPlan;
    lastStoryAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

// Venue Types for Explore & Detail Page
export interface IVenue {
    id: string;
    name: string;
    username: string;
    image: string | null;
    bio: string | null;
    address: string | null;
    phoneNumber: string | null;
    showPhoneOnProfile: boolean;
    jobTitle: string | null;
    website: string | null;
    subscriptionStatus: SubscriptionPlan;
    isPlatinum: boolean;
    role: Role;
    createdAt: Date;
    coverPhoto: IVenuePost | null;
    hasActiveStory: boolean;
}

export interface IVenuePost {
    id: string;
    imageUrl: string;
    caption: string | null;
    type: PostType;
    createdAt: Date;
    isStory: boolean;
}

// Analytics Types
export interface IAnalyticsClick {
    venueId: string;
    venueName: string;
    clickType: "whatsapp_booking" | "view_location" | "save_bookmark" | "share";
    timestamp: Date;
}

// Form Types
export interface IUpdateProfileData {
    name?: string;
    bio?: string;
    jobTitle?: string;
    phoneNumber?: string;
    address?: string;
    showPhoneOnProfile?: boolean;
}

export interface IUploadPostData {
    type: PostType;
    caption: string;
    imageUrl: string;
    file?: File;
}

// API Response Types
export interface IApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface IUploadResponse {
    success: boolean;
    message: string;
}

export interface IExploreResponse {
    success: boolean;
    count: number;
    data: IVenue[];
}

// UI Component Props Types
export interface ITabItem {
    id: string;
    label: string;
    icon?: React.ComponentType<{ className?: string }>;
}

export interface ISearchFilters {
    query: string;
    city: string;
    category: string;
}

// Live Streaming Types
export type UserRole = "USER" | "MARKETING" | "OWNER" | "ADMIN";

export interface ILiveComment {
    id: string;
    sessionId: string;
    userId: string;
    userName: string | null;
    userImage: string | undefined;
    userRole: UserRole;
    content: string;
    isHidden: boolean;
    isDeleted: boolean;
    likeCount: number;
    createdAt: Date;
}

export interface ILiveSession {
    id: string;
    postId: string;
    isActive: boolean;
    viewerCount: number;
    likeCount: number;
    isModerated: boolean;
    startedAt: Date | null;
}

export interface ILiveMessage {
    type: 'comment' | 'like' | 'viewer_join' | 'viewer_leave' | 'moderation';
    data: ILiveComment | { sessionId: string; viewerCount: number } | { commentId: string; action: 'hide' | 'delete' };
    timestamp: number;
}
