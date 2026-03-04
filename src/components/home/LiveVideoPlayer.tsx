"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader2 } from "lucide-react";

interface LiveVideoPlayerProps {
    videoUrl: string;
    thumbnailUrl?: string;
    isLive?: boolean;
    autoPlay?: boolean;
    className?: string;
}

/**
 * Custom Video Player with AfterNightID Gold Theme
 * 
 * Features:
 * - Gold border (#D4AF37)
 * - Blinking LIVE indicator (top right)
 * - Autoplay muted support
 * - Custom controls
 */
export function LiveVideoPlayer({
    videoUrl,
    thumbnailUrl,
    isLive = false,
    autoPlay = true,
    className = ""
}: LiveVideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showControls, setShowControls] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);
    const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Handle autoplay
    useEffect(() => {
        if (videoRef.current && autoPlay) {
            videoRef.current.play().catch(() => {
                // Autoplay blocked - show thumbnail
            });
            setIsPlaying(true);
        }
    }, [autoPlay]);

    // Hide controls after inactivity
    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    };

    // Toggle play/pause
    const togglePlay = () => {
        if (!videoRef.current) return;
        
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    // Toggle mute
    const toggleMute = () => {
        if (!videoRef.current) return;
        videoRef.current.muted = !isMuted;
        setIsMuted(!isMuted);
    };

    // Toggle fullscreen
    const toggleFullscreen = () => {
        if (!containerRef.current) return;
        
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Handle video events
    const handleLoadedData = () => setIsLoading(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            className={`relative w-full h-full bg-black rounded-lg overflow-hidden group ${className}`}
            style={{
                border: "3px solid #D4AF37",
                boxShadow: "0 0 20px rgba(212, 175, 55, 0.3)"
            }}
        >
            {/* Video Element */}
            <video
                ref={videoRef}
                src={videoUrl}
                poster={thumbnailUrl}
                className="w-full h-full object-cover"
                muted={isMuted}
                playsInline
                loop
                onLoadedData={handleLoadedData}
                onWaiting={handleWaiting}
                onCanPlay={handleCanPlay}
                onClick={togglePlay}
            />

            {/* LIVE Badge */}
            {isLive && (
                <div className="absolute top-4 right-4 z-20">
                    <div className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded animate-pulse flex items-center gap-2">
                        <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                        LIVE
                    </div>
                </div>
            )}

            {/* Loading Spinner */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                    <Loader2 className="h-10 w-10 text-metallic-gold animate-spin" />
                </div>
            )}

            {/* Play/Pause Overlay */}
            {!isPlaying && !isLoading && (
                <div 
                    className="absolute inset-0 flex items-center justify-center bg-black/30 z-10 cursor-pointer"
                    onClick={togglePlay}
                >
                    <div className="w-20 h-20 rounded-full bg-metallic-gold/90 flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                        <Play className="h-10 w-10 text-black ml-1" fill="currentColor" />
                    </div>
                </div>
            )}

            {/* Custom Controls */}
            <div 
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
                    showControls ? "opacity-100" : "opacity-0"
                }`}
            >
                {/* Progress Bar */}
                <div className="w-full h-1 bg-white/20 rounded-full mb-3 overflow-hidden">
                    <div className="h-full bg-metallic-gold w-1/3" />
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {/* Play/Pause */}
                        <button
                            onClick={togglePlay}
                            className="text-white hover:text-metallic-gold transition-colors"
                        >
                            {isPlaying ? (
                                <Pause className="h-6 w-6" fill="currentColor" />
                            ) : (
                                <Play className="h-6 w-6" fill="currentColor" />
                            )}
                        </button>

                        {/* Volume */}
                        <button
                            onClick={toggleMute}
                            className="text-white hover:text-metallic-gold transition-colors"
                        >
                            {isMuted ? (
                                <VolumeX className="h-5 w-5" />
                            ) : (
                                <Volume2 className="h-5 w-5" />
                            )}
                        </button>
                    </div>

                    {/* Fullscreen */}
                    <button
                        onClick={toggleFullscreen}
                        className="text-white hover:text-metallic-gold transition-colors"
                    >
                        {isFullscreen ? (
                            <Minimize className="h-5 w-5" />
                        ) : (
                            <Maximize className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Gold Corner Accents */}
            <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-metallic-gold" />
            <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-metallic-gold" />
            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-metallic-gold" />
            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-metallic-gold" />
        </div>
    );
}

/**
 * Video Thumbnail with GIF Preview
 * Shows animated GIF preview for live videos
 */
export function LiveVideoThumbnail({
    thumbnailUrl,
    isLive,
    className = ""
}: {
    thumbnailUrl: string;
    isLive?: boolean;
    className?: string;
}) {
    return (
        <div 
            className={`relative w-full h-full bg-black overflow-hidden ${className}`}
            style={{
                border: "2px solid #D4AF37",
                boxShadow: isLive ? "0 0 15px rgba(212, 175, 55, 0.4)" : "none"
            }}
        >
            {/* GIF Thumbnail */}
            <img
                src={thumbnailUrl}
                alt="Live preview"
                className="w-full h-full object-cover"
            />
            
            {/* LIVE Badge */}
            {isLive && (
                <div className="absolute top-2 right-2">
                    <div className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                        LIVE
                    </div>
                </div>
            )}

            {/* Play Icon Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition-colors">
                <div className="w-12 h-12 rounded-full bg-metallic-gold/80 flex items-center justify-center">
                    <Play className="h-5 w-5 text-black ml-0.5" fill="currentColor" />
                </div>
            </div>
        </div>
    );
}
