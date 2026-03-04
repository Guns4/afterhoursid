"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createClient, RealtimeChannel, RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { 
    Send, 
    Heart, 
    Eye, 
    MoreVertical, 
    X, 
    Shield, 
    Trash2,
    MessageCircle,
    Loader2,
    Crown,
    Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { sendComment, hideComment, deleteComment, likeLiveSession } from "@/lib/actions/live-stream-actions";
import type { ILiveComment, UserRole } from "@/types";

// Define local Role type to avoid Prisma enum conflicts
type LocalRole = "USER" | "MARKETING" | "OWNER" | "ADMIN";

// Initialize Supabase client for real-time
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.SUPABASE_SERVICE_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

interface LiveStreamPlayerProps {
    sessionId: string;
    videoUrl: string;
    thumbnailUrl?: string;
    currentUser?: {
        id: string;
        name: string | null;
        image: string | null;
        role: UserRole;
    } | null;
    isOwner?: boolean;
    initialViewerCount?: number;
    initialLikeCount?: number;
    ownerName?: string;
    ownerImage?: string;
}

interface HeartParticle {
    id: number;
    x: number;
    y: number;
}

/**
 * Interactive Live Stream Player Component
 * TikTok-style with Luxury Gold Theme
 * 
 * Features:
 * - Vertical video (9:16) full-screen on mobile
 * - Real-time comment stream with Pusher/Supabase
 * - Glassmorphism input
 * - Viewer count with gold eye icon
 * - Golden hearts/likes animation
 * - Comment moderation (hide/delete) for owners
 */
export function LiveStreamPlayer({
    sessionId,
    videoUrl,
    thumbnailUrl,
    currentUser,
    isOwner = false,
    initialViewerCount = 0,
    initialLikeCount = 0,
    ownerName = "Owner",
    ownerImage,
}: LiveStreamPlayerProps) {
    // Video state
    const [isPlaying, setIsPlaying] = useState(true);
    const [isMuted, setIsMuted] = useState(true);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Comments state
    const [comments, setComments] = useState<ILiveComment[]>([]);
    const [newComment, setNewComment] = useState("");
    const [isSending, setIsSending] = useState(false);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // Viewer & likes state
    const [viewerCount, setViewerCount] = useState(initialViewerCount);
    const [likeCount, setLikeCount] = useState(initialLikeCount);
    const [isLiking, setIsLiking] = useState(false);

    // Hearts animation state
    const [hearts, setHearts] = useState<HeartParticle[]>([]);
    const heartIdRef = useRef(0);

    // Moderation dropdown state
    const [moderatingComment, setModeratingComment] = useState<string | null>(null);

    // Subscribe to real-time comments
    useEffect(() => {
        if (!supabase || !sessionId) return;

        // Subscribe to new comments
        const commentsChannel = supabase
            .channel(`live-comments-${sessionId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "LiveComment",
                    filter: `sessionId=eq.${sessionId}`,
                },
                (payload: RealtimePostgresChangesPayload<any>) => {
                    // Add new comment to the list
                    const newCommentRaw = payload.new as any;
                    // We need to fetch user info separately or include it in the payload
                    // For now, add basic comment
                    const newCommentObj: ILiveComment = {
                        id: String(newCommentRaw.id),
                        sessionId: String(newCommentRaw.sessionId),
                        userId: String(newCommentRaw.userId),
                        userName: "User",
                        userImage: undefined,
                        userRole: "USER",
                        content: String(newCommentRaw.content),
                        isHidden: false,
                        isDeleted: false,
                        likeCount: 0,
                        createdAt: new Date(newCommentRaw.createdAt),
                    };
                    setComments((prev) => {
                        const updated = [newCommentObj, ...prev];
                        return updated.slice(0, 50);
                    }); // Keep only last 50 comments
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "LiveComment",
                    filter: `sessionId=eq.${sessionId}`,
                },
                (payload: RealtimePostgresChangesPayload<any>) => {
                    // Handle comment updates (hide/delete)
                    const updatedComment = payload.new;
                    if (updatedComment.isHidden || updatedComment.isDeleted) {
                        setComments((prev) =>
                            prev.filter((c) => c.id !== updatedComment.id)
                        );
                    }
                }
            )
            .subscribe();

        // Subscribe to likes
        const likesChannel = supabase
            .channel(`live-likes-${sessionId}`)
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "LiveSession",
                    filter: `id=eq.${sessionId}`,
                },
                (payload: RealtimePostgresChangesPayload<any>) => {
                    const updated = payload.new;
                    if (updated.likeCount) {
                        setLikeCount(updated.likeCount);
                    }
                }
            )
            .subscribe();

        // Subscribe to viewer count
        const viewerChannel = supabase
            .channel(`live-viewers-${sessionId}`)
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "LiveSession",
                    filter: `id=eq.${sessionId}`,
                },
                (payload: RealtimePostgresChangesPayload<any>) => {
                    const updated = payload.new;
                    if (updated.viewerCount !== undefined) {
                        setViewerCount(updated.viewerCount);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(commentsChannel);
            supabase.removeChannel(likesChannel);
            supabase.removeChannel(viewerChannel);
        };
    }, [sessionId]);

    // Scroll to bottom when new comments arrive
    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [comments]);

    // Handle send comment
    const handleSendComment = async () => {
        if (!newComment.trim() || !currentUser) return;

        setIsSending(true);
        try {
            const result = await sendComment(sessionId, newComment.trim());
            if (result.success && result.comment) {
                setComments((prev) => [result.comment!, ...prev].slice(0, 50));
                setNewComment("");
            }
        } catch (error) {
            console.error("Error sending comment:", error);
        } finally {
            setIsSending(false);
        }
    };

    // Handle like with heart animation
    const handleLike = async () => {
        setIsLiking(true);

        // Add heart particle
        const newHeart: HeartParticle = {
            id: heartIdRef.current++,
            x: Math.random() * 60 + 20, // Random X position (20-80%)
            y: 80, // Start from bottom
        };
        setHearts((prev) => [...prev, newHeart]);

        // Remove heart after animation
        setTimeout(() => {
            setHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
        }, 2000);

        // Call server action
        try {
            const result = await likeLiveSession(sessionId);
            if (result.success) {
                setLikeCount(result.likeCount || likeCount + 1);
            }
        } catch (error) {
            console.error("Error liking:", error);
        } finally {
            setIsLiking(false);
        }
    };

    // Handle hide comment
    const handleHideComment = async (commentId: string) => {
        const result = await hideComment(commentId);
        if (result.success) {
            setComments((prev) => prev.filter((c) => c.id !== commentId));
        }
        setModeratingComment(null);
    };

    // Handle delete comment
    const handleDeleteComment = async (commentId: string) => {
        const result = await deleteComment(commentId);
        if (result.success) {
            setComments((prev) => prev.filter((c) => c.id !== commentId));
        }
        setModeratingComment(null);
    };

    // Get badge for user role
    const getRoleBadge = (role: UserRole) => {
        switch (role) {
            case "OWNER":
                return (
                    <span className="inline-flex items-center gap-0.5 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black text-[10px] font-bold px-1.5 py-0.5 rounded">
                        <Crown className="w-3 h-3" />
                        OWNER
                    </span>
                );
            case "MARKETING":
                return (
                    <span className="inline-flex items-center gap-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        <Sparkles className="w-3 h-3" />
                        MARKETING
                    </span>
                );
            case "ADMIN":
                return (
                    <span className="inline-flex items-center gap-0.5 bg-gradient-to-r from-purple-500 to-purple-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        <Shield className="w-3 h-3" />
                        ADMIN
                    </span>
                );
            default:
                return null;
        }
    };

    return (
        <div className="relative w-full h-screen max-h-[100vh] bg-black overflow-hidden">
            {/* Video Layer */}
            <video
                ref={videoRef}
                src={videoUrl}
                poster={thumbnailUrl}
                className="absolute inset-0 w-full h-full object-cover"
                autoPlay
                muted={isMuted}
                playsInline
                loop
                onClick={() => setIsPlaying(!isPlaying)}
            />

            {/* Gradient Overlay (bottom) */}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

            {/* Gradient Overlay (top) */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

            {/* ==================== TOP BAR ==================== */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
                {/* LIVE Badge */}
                <div className="flex items-center gap-3">
                    <div className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse flex items-center gap-2">
                        <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                        LIVE
                    </div>

                    {/* Viewer Count */}
                    <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md rounded-full px-3 py-1.5 border border-metallic-gold/30">
                        <Eye className="w-4 h-4 text-metallic-gold" />
                        <span className="text-white text-sm font-medium">
                            {viewerCount.toLocaleString("id-ID")}
                        </span>
                    </div>
                </div>

                {/* Owner Info */}
                <div className="flex items-center gap-2">
                    {ownerImage && (
                        <img
                            src={ownerImage}
                            alt={ownerName}
                            className="w-8 h-8 rounded-full border-2 border-metallic-gold"
                        />
                    )}
                    <span className="text-white font-medium text-sm">{ownerName}</span>
                </div>
            </div>

            {/* ==================== RIGHT SIDE ACTIONS ==================== */}
            <div className="absolute right-3 bottom-32 flex flex-col items-center gap-4 z-10">
                {/* Like Button with Heart Animation */}
                <div className="relative">
                    <button
                        onClick={handleLike}
                        disabled={isLiking}
                        className="w-12 h-12 rounded-full bg-black/30 backdrop-blur-md border border-metallic-gold/30 flex items-center justify-center hover:bg-black/50 transition-all active:scale-95"
                    >
                        <Heart
                            className={cn(
                                "w-6 h-6 transition-all",
                                isLiking
                                    ? "fill-metallic-gold text-metallic-gold scale-125"
                                    : "text-white hover:text-metallic-gold"
                            )}
                        />
                    </button>
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-white text-xs font-medium whitespace-nowrap">
                        {likeCount.toLocaleString("id-ID")}
                    </span>

                    {/* Heart Particles Animation */}
                    <AnimatePresence>
                        {hearts.map((heart) => (
                            <motion.div
                                key={heart.id}
                                initial={{ opacity: 1, y: heart.y, x: heart.x, scale: 0 }}
                                animate={{ opacity: 0, y: -20, x: heart.x + (Math.random() - 0.5) * 20, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 2, ease: "easeOut" }}
                                className="absolute pointer-events-none"
                                style={{ left: `${heart.x}%`, bottom: "50%" }}
                            >
                                <Heart className="w-6 h-6 fill-metallic-gold text-metallic-gold" />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Comment Count */}
                <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-black/30 backdrop-blur-md border border-metallic-gold/30 flex items-center justify-center">
                        <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-white text-xs font-medium">
                        {comments.length}
                    </span>
                </div>
            </div>

            {/* ==================== COMMENT STREAM ==================== */}
            <div className="absolute bottom-24 left-3 right-20 h-[40vh] overflow-hidden z-10">
                <div className="flex flex-col gap-2 pb-4">
                    {comments.slice(0, 20).map((comment) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-start gap-2"
                        >
                            {/* User Avatar */}
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-metallic-gold/30 to-metallic-gold/10 flex-shrink-0 overflow-hidden border border-metallic-gold/30">
                                {comment.userImage ? (
                                    <img
                                        src={comment.userImage || undefined}
                                        alt={comment.userName || "User"}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-metallic-gold text-xs font-bold">
                                        {comment.userName?.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            {/* Comment Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-white font-semibold text-sm">
                                        {comment.userName}
                                    </span>
                                    {getRoleBadge(comment.userRole)}

                                    {/* Moderation Options (for owner) */}
                                    {isOwner && comment.userRole !== "OWNER" && (
                                        <div className="relative">
                                            <button
                                                onClick={() => setModeratingComment(
                                                    moderatingComment === comment.id ? null : comment.id
                                                )}
                                                className="p-1 rounded-full hover:bg-white/10"
                                            >
                                                <MoreVertical className="w-3 h-3 text-white/70" />
                                            </button>

                                            {/* Dropdown */}
                                            <AnimatePresence>
                                                {moderatingComment === comment.id && (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: -10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -10 }}
                                                        className="absolute left-0 top-6 bg-black/90 backdrop-blur-md rounded-lg overflow-hidden border border-white/10 z-50"
                                                    >
                                                        <button
                                                            onClick={() => handleHideComment(comment.id)}
                                                            className="flex items-center gap-2 px-3 py-2 text-white text-xs hover:bg-white/10 w-full"
                                                        >
                                                            <Shield className="w-3 h-3" />
                                                            Hide
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteComment(comment.id)}
                                                            className="flex items-center gap-2 px-3 py-2 text-red-400 text-xs hover:bg-white/10 w-full"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                            Delete
                                                        </button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>
                                <p className="text-white/90 text-sm break-words leading-relaxed">
                                    {comment.content}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                    <div ref={commentsEndRef} />
                </div>
            </div>

            {/* ==================== COMMENT INPUT ==================== */}
            <div className="absolute bottom-4 left-3 right-3 z-20">
                <div className="glass-gold-card rounded-full px-4 py-2 flex items-center gap-3">
                    {currentUser ? (
                        <>
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-metallic-gold to-yellow-600 flex-shrink-0 overflow-hidden">
                                {currentUser.image ? (
                                    <img
                                        src={currentUser.image}
                                        alt={currentUser.name || "User"}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-black text-xs font-bold">
                                        {currentUser.name?.charAt(0).toUpperCase() || "U"}
                                    </div>
                                )}
                            </div>
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
                                placeholder="Kirim komentar..."
                                className="flex-1 bg-transparent text-white placeholder-white/50 text-sm outline-none"
                                maxLength={500}
                            />
                            <button
                                onClick={handleSendComment}
                                disabled={!newComment.trim() || isSending}
                                className="p-2 rounded-full bg-metallic-gold/20 hover:bg-metallic-gold/40 transition-colors disabled:opacity-50"
                            >
                                {isSending ? (
                                    <Loader2 className="w-4 h-4 text-metallic-gold animate-spin" />
                                ) : (
                                    <Send className="w-4 h-4 text-metallic-gold" />
                                )}
                            </button>
                        </>
                    ) : (
                        <span className="text-white/50 text-sm text-center w-full">
                            Login untuk berkomentar
                        </span>
                    )}
                </div>
            </div>

            {/* ==================== GOLD CORNER ACCENTS ==================== */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-metallic-gold/50 pointer-events-none" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-metallic-gold/50 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-metallic-gold/50 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-metallic-gold/50 pointer-events-none" />
        </div>
    );
}

/**
 * Loading state for LiveStreamPlayer
 */
export function LiveStreamLoading() {
    return (
        <div className="relative w-full h-screen max-h-[100vh] bg-black flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-metallic-gold animate-spin" />
                <p className="text-white/70 text-sm">Memuat live stream...</p>
            </div>
        </div>
    );
}

/**
 * Offline state when no live session
 */
export function LiveStreamOffline() {
    return (
        <div className="relative w-full h-96 bg-black flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-center px-4">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                    <Eye className="w-8 h-8 text-white/50" />
                </div>
                <p className="text-white/70 text-lg font-medium">Live Tidak Aktif</p>
                <p className="text-white/50 text-sm">
                    Saat ini tidak ada live streaming. Silakan coba lagi nanti.
                </p>
            </div>
        </div>
    );
}
