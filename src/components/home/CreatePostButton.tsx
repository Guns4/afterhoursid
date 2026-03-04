"use client";

import { useState } from "react";
import { PlusCircle, Info, Image as ImageIcon, Film, Loader2, Radio } from "lucide-react";
import { UpsellModal } from "@/components/ui/UpsellModal";
import { signIn } from "next-auth/react";
import { uploadPost, stopLiveBroadcast, PostType } from "@/app/actions/upload";

interface CreatePostButtonProps {
    isLoggedIn: boolean;
    canPost: boolean;
    remainingPosts: number;
    tier: string;
    userRole?: string; // NEW: For Go Live button visibility
}

export function CreatePostButton({ isLoggedIn, canPost, remainingPosts, tier, userRole }: CreatePostButtonProps) {
    const [isUpsellOpen, setIsUpsellOpen] = useState(false);
    const [showOptions, setShowOptions] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    // Check if user can go live (OWNER or MARKETING only)
    const canGoLive = userRole === "OWNER" || userRole === "MARKETING";

    const handleGoLive = async () => {
        if (!isLoggedIn) {
            signIn("google");
            return;
        }

        if (!canGoLive) {
            setErrorMsg("Hanya Owner dan Marketing yang dapat melakukan Live Broadcast.");
            setIsUpsellOpen(true);
            return;
        }

        setLoading(true);
        setErrorMsg(null);

        // Start live broadcast with a placeholder image
        const result = await uploadPost({
            type: PostType.STORY,
            caption: "🔴 LIVE BROADCAST - Sedang Suasana Malam Ini",
            imageUrl: "https://images.unsplash.com/photo-1514525253361-b83f85907339?q=80&w=1000&auto=format&fit=crop",
            isLive: true
        });

        setLoading(false);

        if (!result.success) {
            if (result.message.includes("sudah sedang Live")) {
                // If already live, show option to stop
                if (confirm("Anda sedang Live. Apakah ingin menghentikan broadcast?")) {
                    await stopLiveBroadcast();
                }
            } else if (result.message.includes("Owner") || result.message.includes("Marketing")) {
                setErrorMsg(result.message);
                setIsUpsellOpen(true);
            } else {
                alert(result.message);
            }
        } else {
            alert("🎉 Anda sedang LIVE! broadcast dimulai.");
            setShowOptions(false);
        }
    };

    const handleAction = async (type: PostType) => {
        if (!isLoggedIn) {
            signIn("google");
            return;
        }

        setLoading(true);
        setErrorMsg(null);

        // Use the new uploadPost function with file support
        const result = await uploadPost({
            type,
            caption: "Luxury vibes from AfterNightID",
            imageUrl: "https://images.unsplash.com/photo-1514525253361-b83f85907339?q=80&w=1000&auto=format&fit=crop"
        });

        setLoading(false);
        setShowOptions(false);

        // Handle response
        if (!result.success) {
            // Check if it's a limit reached error
            if (result.message.includes("habis") || result.message.includes("batas") || result.message.includes("Upgrade")) {
                setErrorMsg(result.message);
                setIsUpsellOpen(true);
            } else {
                alert(result.message);
            }
        } else {
            alert(result.message);
        }
    };

    return (
        <>
            <div className="flex flex-col items-end gap-2 relative">
                <div className="flex items-center gap-3">
                    {isLoggedIn && tier === "FREE" && (
                        <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 bg-obsidian px-3 py-1.5 rounded-full border border-gray-800">
                            <Info className="h-3 w-3" />
                            {remainingPosts} free posts left
                        </div>
                    )}
                    
                    {/* Go Live Button - Only for OWNER/MARKETING */}
                    {canGoLive && (
                        <button
                            onClick={handleGoLive}
                            disabled={loading}
                            aria-label={loading ? "Starting live" : "Go Live"}
                            className="bg-red-600 hover:bg-red-700 border border-red-500 text-white px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg shadow-red-900/30 animate-pulse"
                        >
                            {loading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Radio className="h-5 w-5" />
                            )}
                            <span className="font-semibold text-sm">
                                {loading ? "Starting..." : "Go Live"}
                            </span>
                        </button>
                    )}
                    
                    <button
                        onClick={() => setShowOptions(!showOptions)}
                        disabled={loading}
                        aria-label={loading ? "Sedang mengunggah" : "Buka menu buat postingan"}
                        className="bg-[#1a1a1a] border border-gray-700 hover:border-metallic-gold hover:text-metallic-gold 
                            text-soft-white px-4 py-2 rounded-xl transition-all duration-300 flex items-center gap-2
                            shadow-sm shadow-black group disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="h-5 w-5 text-metallic-gold animate-spin" />
                        ) : (
                            <PlusCircle className="h-5 w-5 text-metallic-gold group-hover:scale-110 transition-transform" />
                        )}
                        <span className="font-semibold text-sm">
                            {loading ? "Mengunggah..." : "Create"}
                        </span>
                    </button>
                </div>

                {showOptions && (
                    <div className="absolute top-12 right-0 bg-obsidian border border-gray-800 rounded-xl p-2 shadow-2xl z-50 w-48 animate-in fade-in slide-in-from-top-2">
                        <button
                            onClick={() => handleAction(PostType.STORY)}
                            disabled={loading}
                            aria-label="Post Story"
                            className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg flex items-center gap-3 transition-colors group disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 text-metallic-gold animate-spin" />
                            ) : (
                                <Film className="h-4 w-4 text-metallic-gold" />
                            )}
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">Story Post</span>
                                <span className="text-[10px] text-gray-500">1 per 24h for Free</span>
                            </div>
                        </button>
                        <button
                            onClick={() => handleAction(PostType.FEED)}
                            disabled={loading}
                            aria-label="Post Gallery"
                            className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-lg flex items-center gap-3 transition-colors group disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 text-metallic-gold animate-spin" />
                            ) : (
                                <ImageIcon className="h-4 w-4 text-metallic-gold" />
                            )}
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">Gallery Post</span>
                                <span className="text-[10px] text-gray-500">Max 3 for Free</span>
                            </div>
                        </button>
                    </div>
                )}
            </div>

            <UpsellModal
                isOpen={isUpsellOpen}
                onClose={() => setIsUpsellOpen(false)}
                title="Limit Reached"
                description={errorMsg || "Upgrade your account to remove all posting restrictions."}
                requiredTier="SILVER"
            />
        </>
    );
}
