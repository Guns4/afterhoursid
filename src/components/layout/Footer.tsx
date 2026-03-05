"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Twitter, Facebook } from "lucide-react";

export function Footer() {
    return (
        <footer className="w-full bg-dark border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {/* Logo & Copyright */}
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <Link href="/" className="flex items-center">
                            <Image 
                                src="/logo.png" 
                                alt="AfterhoursID Logo" 
                                width={140} 
                                height={35}
                                className="h-8 w-auto"
                            />
                        </Link>
                        <p className="text-xs text-gray-500">
                            © {new Date().getFullYear()} AfterhoursID. All rights reserved.
                        </p>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-4">
                        <Link 
                            href="/terms" 
                            className="text-sm text-gray-400 hover:text-metallic-gold transition-colors px-3 py-2 min-h-[48px] flex items-center"
                        >
                            Terms of Service
                        </Link>
                        <Link 
                            href="/privacy" 
                            className="text-sm text-gray-400 hover:text-metallic-gold transition-colors px-3 py-2 min-h-[48px] flex items-center"
                        >
                            Privacy Policy
                        </Link>
                    </div>

                    {/* Social Icons */}
                    <div className="flex items-center gap-4">
                        <a 
                            href="https://instagram.com" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-metallic-gold/20 flex items-center justify-center transition-colors group"
                        >
                            <Instagram className="h-5 w-5 text-gray-400 group-hover:text-metallic-gold transition-colors" />
                        </a>
                        <a 
                            href="https://tiktok.com" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-metallic-gold/20 flex items-center justify-center transition-colors group"
                        >
                            <svg 
                                className="h-5 w-5 text-gray-400 group-hover:text-metallic-gold transition-colors" 
                                viewBox="0 0 24 24" 
                                fill="currentColor"
                            >
                                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
                            </svg>
                        </a>
                        <a 
                            href="https://facebook.com" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="w-10 h-10 rounded-full bg-white/5 hover:bg-metallic-gold/20 flex items-center justify-center transition-colors group"
                        >
                            <Facebook className="h-5 w-5 text-gray-400 group-hover:text-metallic-gold transition-colors" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
