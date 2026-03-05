"use client";

import Link from "next/link";
import Image from "next/image";
import { User, LogOut } from "lucide-react";
import { useSession, signIn, signOut } from "next-auth/react";

// Gold-themed fallback avatar for profile
const FALLBACK_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect fill='%23121212' width='40' height='40'/%3E%3Ccircle fill='%23D4AF37' cx='20' cy='16' r='8' opacity='0.2'/%3E%3Ccircle fill='%23D4AF37' cx='20' cy='34' r='5' opacity='0.15'/%3E%3C/svg%3E";

export function Navbar() {
    const { data: session, status } = useSession();

    // Handle missing profile images
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.src = FALLBACK_AVATAR;
    };

    return (
        <nav className="fixed top-0 w-full z-50 bg-dark border-b border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="flex items-center">
                            <Image 
                                src="/logo.png" 
                                alt="AfterhoursID Logo" 
                                width={180} 
                                height={45}
                                className="h-10 w-auto"
                                priority
                            />
                        </Link>
                    </div>

                    {/* Right Section: Login & Profile */}
                    <div className="flex items-center space-x-4">
                        {status === "loading" ? (
                            <div className="h-10 w-10 rounded-full bg-gray-800 animate-pulse" />
                        ) : session ? (
                            <div className="flex items-center gap-4">
                                <Link href="/dashboard" className="text-sm font-semibold text-soft-white hover:text-metallic-gold transition-colors px-3 py-2 min-h-[48px] flex items-center">
                                    Dashboard
                                </Link>
                                <div className="group relative">
                                    <div className="h-10 w-10 rounded-full bg-deep-black border border-metallic-gold overflow-hidden flex items-center justify-center cursor-pointer">
                                        {session.user?.image ? (
                                            <img src={session.user.image} alt="Profile" onError={handleImageError} className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="h-5 w-5 text-gold-neon" />
                                        )}
                                    </div>
                                    {/* Dropdown menu */}
                                    <div className="absolute right-0 mt-2 w-48 bg-card-deep border border-white/10 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <div className="p-4 border-b border-white/10">
                                            <p className="text-sm font-bold text-text-light truncate">{session.user?.name}</p>
                                            <p className="text-xs text-gray-400 truncate">{session.user?.email}</p>
                                        </div>
                                        <div className="p-2">
                                            <Link href={`/${session.user?.username || session.user?.id}`} className="block px-4 py-2 text-sm text-gray-300 hover:text-gold-neon hover:bg-white/5 rounded-lg">
                                                Public Profile
                                            </Link>
                                            <button
                                                onClick={() => signOut({ callbackUrl: '/' })}
                                                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 rounded-lg flex items-center gap-2"
                                            >
                                                <LogOut className="h-4 w-4" /> Sign Out
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => signIn('google')}
                                className="btn-upgrade-glow px-6 py-3 rounded-full font-bold text-black transition-all hover:scale-105 active:scale-95 active:shadow-lg"
                            >
                                Login
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
