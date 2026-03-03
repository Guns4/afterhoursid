"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Shield, AlertTriangle, CreditCard, Users, FileText, Globe, Languages } from "lucide-react";

type Language = 'id' | 'en';

const translations = {
    id: {
        title: "Syarat & Ketentuan",
        lastUpdated: "Terakhir Diperbarui",
        section1: "I. Pendahuluan",
        section2: "II. Kelayakan Pengguna",
        section3: "III. Kebijakan Konten",
        section4: "IV. Sistem Langganan & Pembayaran",
        section5: "V. Tanggung Jawab & Batasan Liabilitas",
        section6: "VI. Hak Kekayaan Intelektual",
        section7: "VII. Hukum yang Mengatur",
    },
    en: {
        title: "Terms & Conditions",
        lastUpdated: "Last Updated",
        section1: "I. Introduction",
        section2: "II. User Eligibility",
        section3: "III. Content Policy",
        section4: "IV. Subscription & Payment System",
        section5: "V. Responsibility & Limitation of Liability",
        section6: "VI. Intellectual Property Rights",
        section7: "VII. Governing Law",
    }
};

export default function TermsOfServicePage() {
    const [isMounted, setIsMounted] = useState(false);
    const [language, setLanguage] = useState<Language>('id');

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const t = translations[language];

    if (!isMounted) {
        return (
            <div className="min-h-screen bg-deep-black">
                <div className="max-w-4xl mx-auto px-6 py-32 animate-pulse">
                    <div className="h-8 bg-gray-800 rounded w-1/3 mb-8"></div>
                    <div className="h-4 bg-gray-800 rounded w-full mb-4"></div>
                    <div className="h-4 bg-gray-800 rounded w-2/3 mb-4"></div>
                    <div className="h-4 bg-gray-800 rounded w-3/4"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-deep-black text-soft-white">
            {/* Header */}
            <div className="bg-obsidian border-b border-white/5 px-6 py-8 pt-24">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Link href="/" className="hover:text-metallic-gold transition-colors">Beranda</Link>
                            <ChevronRight className="h-4 w-4" />
                            <span className="text-metallic-gold">{language === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions'}</span>
                        </div>
                        <button
                            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-sm text-gray-300"
                        >
                            <Languages className="h-4 w-4" />
                            {language === 'id' ? 'EN' : 'ID'}
                        </button>
                    </div>
                    <h1 className="text-4xl font-extrabold text-soft-white mb-2">
                        {language === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions'}
                    </h1>
                    <p className="text-gray-400">
                        {language === 'id' ? 'Terakhir Diperbarui: ' : 'Last Updated: '}
                        {new Date().toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
                {/* Section 1: Pendahuluan */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Globe className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">{language === 'id' ? 'I. Pendahuluan' : 'I. Introduction'}</h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6 border-l-4 border-l-metallic-gold">
                        <p className="text-gray-300 leading-relaxed">
                            <strong className="text-metallic-gold">AfterNightID</strong> {language === 'id' 
                                ? "adalah platform media sosial yang dirancang sebagai jembatan informasi antara konsumen dan penyedia hiburan malam di Indonesia." 
                                : "is a social media platform designed as an information bridge between consumers and nightlife entertainment providers in Indonesia."} {language === 'id' 
                                ? "Dengan mengakses dan menggunakan layanan AfterNightID, Anda setuju untuk terikat oleh syarat dan ketentuan yang berlaku."
                                : "By accessing and using AfterNightID services, you agree to be bound by these terms and conditions."}
                        </p>
                    </div>
                </section>

                {/* Section 2: Kelayakan Pengguna */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Users className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">{language === 'id' ? 'II. Kelayakan Pengguna' : 'II. User Eligibility'}</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="glass-card rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3">{language === 'id' ? 'Batasan Usia' : 'Age Restriction'}</h3>
                            <p className="text-gray-300 leading-relaxed">
                                {language === 'id' 
                                    ? "Sesuai dengan peraturan hukum hiburan malam di Indonesia, pengguna AfterNightID harus berusia minimal 21 (dua puluh satu) tahun. Kami berhak meminta verifikasi usia kapan saja dan dapat menangguhkan akun yang tidak memenuhi persyaratan usia."
                                    : "In accordance with Indonesian nightlife entertainment laws, AfterNightID users must be at least 21 (twenty-one) years old. We reserve the right to request age verification at any time and may suspend accounts that do not meet the age requirements."}
                            </p>
                        </div>
                        <div className="glass-card rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3">{language === 'id' ? 'Kewajiban Pendaftaran' : 'Registration Obligations'}</h3>
                            <p className="text-gray-300 leading-relaxed">
                                {language === 'id' 
                                    ? "Setiap pengguna wajib memberikan informasi yang akurat, lengkap, dan terkini saat pendaftaran. Anda bertanggung jawab untuk menjaga kerahasiaan akun dan semua aktivitas yang terjadi di bawah akun Anda."
                                    : "Each user must provide accurate, complete, and current information during registration. You are responsible for maintaining the confidentiality of your account and all activities under your account."}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 2.5: Kategori Dewasa - Disclaimer */}
                <section>
                    <div className="glass-card rounded-2xl p-6 border-l-4 border-l-orange-500 bg-orange-500/5">
                        <h3 className="text-lg font-bold text-orange-400 mb-3">
                            {language === 'id' ? '⚠️ Disclaimer Kategori Hiburan' : '⚠️ Entertainment Category Disclaimer'}
                        </h3>
                        <p className="text-gray-300 leading-relaxed">
                            {language === 'id' 
                                ? "AfterNightID adalah platform direktori informasi semata. Kami TIDAK menyediakan, mengelola, atau mengoperasikan layanan hiburan apa pun. Untuk kategori hiburan semi-legal atau dewasa yang mungkin ditampilkan di platform ini, pengguna memahami dan setuju bahwa AfterNightID tidak bertanggung jawab atas aktivitas, operasi, atau kejadian apapun di lokasi venue. SetelahExitID tidak bertanggung jawab jika ada razia, penegakan hukum, atau tindakan pemerintah lainnya terhadap venue yang terdaftar."
                                : "AfterNightID is solely an information directory platform. We do NOT provide, manage, or operate any entertainment services. For semi-legal or adult entertainment categories that may be displayed on this platform, users understand and agree that AfterNightID is not responsible for any activities, operations, or incidents at venue locations. AfterNightID is not responsible if there are raids, law enforcement, or other government actions against listed venues."}
                        </p>
                    </div>
                </section>

                {/* Section 3: Kebijakan Konten */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <AlertTriangle className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">III. Kebijakan Konten</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-red-500">
                            <h3 className="text-lg font-bold text-red-400 mb-3">Konten yang Dilarang</h3>
                            <p className="text-gray-300 leading-relaxed mb-4">
                                AfterNightID ZERO TOLERANCE untuk konten berikut:
                            </p>
                            <ul className="space-y-2 text-gray-300">
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Konten pornografi eksplisit atau tidak senonoh</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Narkotika, zat psikotropika, dan obat-obatan terlarang</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Perdagangan manusia dan eksploitasi dalam bentuk apapun</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Aktivitas ilegal, kriminal, atau kekerasan</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Ujaran kebencian, diskriminasi, atau harassment</span>
                                </li>
                            </ul>
                        </div>
                        <div className="glass-card rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3">Aturan Vibe Check</h3>
                            <p className="text-gray-300 leading-relaxed mb-4">
                                Story dan Postingan Grid harus mencerminkan pengalaman hiburan malam yang positif dan profesional:
                            </p>
                            <ul className="space-y-2 text-gray-300">
                                <li className="flex items-start gap-2">
                                    <span className="text-metallic-gold">✓</span>
                                    <span>Konten yang mempromosikan venue hiburan legal</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-metallic-gold">✓</span>
                                    <span>Foto dan video pengalaman nyata di venue</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-metallic-gold">✓</span>
                                    <span>Review jujur dan konstruktif tentang layanan</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-metallic-gold">✓</span>
                                    <span>Informasi acara dan promosi yang sah</span>
                                </li>
                            </ul>
                        </div>
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-orange-500">
                            <h3 className="text-lg font-bold text-orange-400 mb-3">Hak Penghapusan Konten</h3>
                            <p className="text-gray-300 leading-relaxed">
                                AfterNightID berhak menghapus konten apapun yang melanggar standar komunitas tanpa pemberitahuan sebelumnya. Keputusan tim moderator bersifat final dan mengikat. Pelanggaran berulang dapat menyebabkan penangguhan atau penghapusan akun permanen.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 4: Sistem Langganan & Pembayaran */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <CreditCard className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">IV. Sistem Langganan & Pembayaran</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="glass-card rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3">Pembatasan Pengguna Free</h3>
                            <p className="text-gray-300 leading-relaxed mb-4">
                                Akun Free memiliki keterbatasan sebagai berikut:
                            </p>
                            <ul className="space-y-2 text-gray-300">
                                <li className="flex items-center gap-3">
                                    <span className="px-2 py-1 bg-metallic-gold/20 text-metallic-gold text-xs font-bold rounded">STORY</span>
                                    <span>1 posting per 24 jam</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="px-2 py-1 bg-metallic-gold/20 text-metallic-gold text-xs font-bold rounded">FEED</span>
                                    <span>Maksimal 3 postingan total</span>
                                </li>
                            </ul>
                        </div>
                        <div className="glass-card rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3">Paket Langganan</h3>
                            <div className="grid md:grid-cols-3 gap-4 mt-4">
                                <div className="bg-white/5 rounded-xl p-4 border border-gray-700">
                                    <h4 className="font-bold text-gray-300">Silver</h4>
                                    <p className="text-2xl font-black text-metallic-gold mt-2">Rp 29rb<span className="text-sm font-normal text-gray-400">/bulan</span></p>
                                </div>
                                <div className="bg-white/5 rounded-xl p-4 border border-metallic-gold/50">
                                    <h4 className="font-bold text-metallic-gold">Gold</h4>
                                    <p className="text-2xl font-black text-metallic-gold mt-2">Rp 99rb<span className="text-sm font-normal text-gray-400">/bulan</span></p>
                                </div>
                                <div className="bg-white/5 rounded-xl p-4 border border-gray-700">
                                    <h4 className="font-bold text-gray-300">Platinum</h4>
                                    <p className="text-2xl font-black text-metallic-gold mt-2">Rp 199rb<span className="text-sm font-normal text-gray-400">/bulan</span></p>
                                </div>
                            </div>
                        </div>
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-red-500">
                            <h3 className="text-lg font-bold text-red-400 mb-3">Kebijakan Pembayaran</h3>
                            <ul className="space-y-3 text-gray-300">
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Semua pembayaran melalui payment gateway (Midtrans, Xendit) yang aman</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span><strong>Tidak ada pengembalian dana (Non-Refundable)</strong> setelah pembayaran dilakukan</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-400">✕</span>
                                    <span>Pembatalan langganan dapat dilakukan kapan saja, tetapi tidak mengembalikan periode yang sudah dibayar</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Section 5: Tanggung Jawab & Batasan Liabilitas */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Shield className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">V. Tanggung Jawab & Batasan Liabilitas</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-orange-500">
                            <h3 className="text-lg font-bold text-orange-400 mb-3">Transaksi Venue</h3>
                            <p className="text-gray-300 leading-relaxed">
                                AfterNightID <strong>tidak bertanggung jawab</strong> atas transaksi apapun antara pengguna dan venue hiburan, termasuk namun tidak terbatas pada reservasi, pembayaran meja, makanan, minuman, atau layanan lainnya. Setiap transaksi dilakukan secara langsung antara pengguna dan venue.
                            </p>
                        </div>
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-orange-500">
                            <h3 className="text-lg font-bold text-orange-400 mb-3">Kejadian di Venue</h3>
                            <p className="text-gray-300 leading-relaxed">
                                AfterNightID <strong>tidak bertanggung jawab</strong> atas kejadian fisik, cedera, kerugian, atau insiden apapun yang terjadi di lokasi venue hiburan. Pengguna disarankan untuk selalu menjaga keamanan pribadi dan mematuhi peraturan venue.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 6: Hak Kekayaan Intelektual */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <FileText className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">VI. Hak Kekayaan Intelektual</h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6">
                        <p className="text-gray-300 leading-relaxed">
                            Semua logo, nama, merek, desain, dan aset visual AfterNightID adalah properti eksklusif dari AfterNightID. Penggunaan tanpa izin tertulis dilarang keras. Pengguna tetap memiliki hak atas konten yang mereka posting, tetapi memberikan lisensi kepada AfterNightID untuk menggunakan konten tersebut untuk keperluan platform.
                        </p>
                    </div>
                </section>

                {/* Section 7: Hukum yang Mengatur */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Globe className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">VII. Hukum yang Mengatur</h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6">
                        <p className="text-gray-300 leading-relaxed">
                            Syarat dan Ketentuan ini diatur oleh dan ditafsirkan sesuai dengan hukum <strong>Republik Indonesia</strong>, khususnya Undang-Undang Nomor 11 Tahun 2008 tentang Informasi dan Transaksi Elektronik (UU ITE) beserta perubahannya. Setiap sengketa yang timbul akan diselesaikan melalui pengadilan yang berwenang di Indonesia.
                        </p>
                    </div>
                </section>

                {/* Contact */}
                <section className="pt-8 border-t border-gray-800">
                    <div className="glass-card rounded-2xl p-8 bg-gradient-to-r from-metallic-gold/10 to-transparent border border-metallic-gold/30">
                        <h3 className="text-xl font-bold text-metallic-gold mb-3">Pertanyaan?</h3>
                        <p className="text-gray-300 mb-4">
                            Jika Anda memiliki pertanyaan tentang Syarat & Ketentuan ini, silakan hubungi kami.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <a href="mailto:legal@afternight.id" className="text-metallic-gold hover:text-yellow-400 transition-colors">
                                legal@afternight.id
                            </a>
                        </div>
                    </div>
                </section>
            </div>

            {/* Footer */}
            <footer className="bg-obsidian border-t border-white/5 py-8">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} AfterNightID. All rights reserved.
                    </p>
                    <div className="flex justify-center gap-4 mt-4">
                        <Link href="/terms" className="text-gray-400 hover:text-metallic-gold text-sm transition-colors">
                            Syarat & Ketentuan
                        </Link>
                        <span className="text-gray-600">|</span>
                        <Link href="/privacy" className="text-gray-400 hover:text-metallic-gold text-sm transition-colors">
                            Kebijakan Privasi
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
