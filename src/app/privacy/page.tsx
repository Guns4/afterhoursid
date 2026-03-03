"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
    ChevronRight, Shield, Lock, User, FileText, Globe, Languages, 
    CreditCard, Eye, Cookie, Share2, Trash2,
    RefreshCw, CheckCircle, AlertCircle,
    Database, BellRing
} from "lucide-react";

type Language = 'id' | 'en';

export default function PrivacyPolicyPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [language, setLanguage] = useState<Language>('id');

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return (
            <div className="min-h-screen bg-deep-black">
                <div className="max-w-4xl mx-auto px-6 py-32 animate-pulse">
                    <div className="h-8 bg-gray-800 rounded w-1/3 mb-8"></div>
                    <div className="h-4 bg-gray-800 rounded w-full mb-4"></div>
                    <div className="h-4 bg-gray-800 rounded w-2/3"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-deep-black text-soft-white">
            {/* Security Banner */}
            <div className="bg-gradient-to-r from-metallic-gold/20 via-yellow-500/10 to-metallic-gold/20 border-b border-metallic-gold/30 py-4">
                <div className="max-w-4xl mx-auto px-6 flex items-center justify-center gap-3">
                    <Shield className="h-6 w-6 text-metallic-gold" />
                    <span className="text-metallic-gold font-semibold">
                        {language === 'id' 
                            ? '🔒 Data Anda dilindungi dengan enkripsi AES-256 bit' 
                            : '🔒 Your data is protected with AES-256 bit encryption'}
                    </span>
                </div>
            </div>

            {/* Header */}
            <div className="bg-obsidian border-b border-white/5 px-6 py-8 pt-12">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Link href="/" className="hover:text-metallic-gold transition-colors">Beranda</Link>
                            <ChevronRight className="h-4 w-4" />
                            <span className="text-metallic-gold">{language === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}</span>
                        </div>
                        <button
                            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-sm text-gray-300"
                        >
                            <Languages className="h-4 w-4" />
                            {language === 'id' ? 'EN' : 'ID'}
                        </button>
                    </div>
                    <h1 className="text-4xl font-extrabold text-soft-white mb-2 flex items-center gap-3">
                        <Lock className="h-10 w-10 text-metallic-gold" />
                        {language === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}
                    </h1>
                    <p className="text-gray-400">
                        {language === 'id' ? 'Terakhir Diperbarui: ' : 'Last Updated: '}
                        {new Date().toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
                
                {/* Section 1: Data yang Kami Kumpulkan */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <User className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'I. Data yang Kami Kumpulkan' : 'I. Data We Collect'}
                        </h2>
                    </div>
                    <div className="space-y-4">
                        {/* Data Sukarela */}
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-metallic-gold">
                            <h3 className="text-lg font-bold text-metallic-gold mb-3 flex items-center gap-2">
                                <User className="h-5 w-5" />
                                {language === 'id' ? 'Data yang Diberikan Secara Sukarela (Profil)' : 'Voluntarily Provided Data (Profile)'}
                            </h3>
                            <p className="text-gray-300 leading-relaxed mb-4">
                                {language === 'id'
                                    ? 'Data berikut dikumpulkan saat Anda membuat profil atau mengisi informasi di AfterNightID:'
                                    : 'The following data is collected when you create a profile or fill in information on AfterNightID:'}
                            </p>
                            <div className="grid md:grid-cols-2 gap-3">
                                {[
                                    { icon: '👤', label: language === 'id' ? 'Nama Lengkap' : 'Full Name' },
                                    { icon: '📱', label: language === 'id' ? 'Nomor Telepon' : 'Phone Number' },
                                    { icon: '📍', label: language === 'id' ? 'Alamat' : 'Address' },
                                    { icon: '🌐', label: language === 'id' ? 'Website' : 'Website' },
                                    { icon: '💼', label: language === 'id' ? 'Pekerjaan' : 'Job Title' },
                                    { icon: '📝', label: language === 'id' ? 'Bio Profil' : 'Profile Bio' },
                                    { icon: '📷', label: language === 'id' ? 'Foto Profil' : 'Profile Photo' },
                                    { icon: '📍', label: language === 'id' ? 'Data Lokasi' : 'Location Data' },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-2 text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                        <span>{item.icon}</span>
                                        <span className="text-sm">{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Data Otomatis */}
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-gray-500">
                            <h3 className="text-lg font-bold text-gray-300 mb-3 flex items-center gap-2">
                                <Cookie className="h-5 w-5" />
                                {language === 'id' ? 'Data yang Dikumpulkan Otomatis' : 'Automatically Collected Data'}
                            </h3>
                            <ul className="space-y-2 text-gray-300">
                                <li className="flex items-start gap-2">
                                    <span className="text-gray-400">•</span>
                                    <span>{language === 'id' ? 'Cookie sesi dan persistensi untuk autentikasi' : 'Session and persistence cookies for authentication'}</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-gray-400">•</span>
                                    <span>{language === 'id' ? 'Log aktivitas pengguna (IP address, browser, device)' : 'User activity logs (IP address, browser, device)'}</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-gray-400">•</span>
                                    <span>{language === 'id' ? 'Data geolokasi untuk fitur filter lokasi' : 'Geolocation data for location filter features'}</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-gray-400">•</span>
                                    <span>{language === 'id' ? 'Riwayat interaksi dan preferensi konten' : 'Interaction history and content preferences'}</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Section 2: Keamanan Data Sensitive */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Lock className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'II. Keamanan Data Nomor Telepon & Alamat' : 'II. Phone Number & Address Data Security'}
                        </h2>
                    </div>
                    <div className="space-y-4">
                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-metallic-gold bg-gradient-to-r from-metallic-gold/5 to-transparent">
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-metallic-gold/20">
                                    <Database className="h-6 w-6 text-metallic-gold" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-metallic-gold mb-2">
                                        {language === 'id' ? 'Enkripsi AES-256 Bit' : 'AES-256 Bit Encryption'}
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {language === 'id'
                                            ? 'Semua data sensitif termasuk Nomor Telepon dan Alamat disimpan di server terenkripsi menggunakan standar AES-256 bit. Data ini tidak dapat dibaca tanpa kunci dekripsi yang sesuai.'
                                            : 'All sensitive data including Phone Numbers and Addresses are stored on encrypted servers using AES-256 bit standard. This data cannot be read without the appropriate decryption key.'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card rounded-2xl p-6 border-l-4 border-l-yellow-500">
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-yellow-500/20">
                                    <Share2 className="h-6 w-6 text-yellow-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-yellow-500 mb-2">
                                        {language === 'id' ? 'WhatsApp Booking - Fitur Eksklusif' : 'WhatsApp Booking - Exclusive Feature'}
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {language === 'id'
                                            ? 'Nomor telepon TIDAK akan ditampilkan secara publik di profil Anda. Pengguna dapat mengaktifkan fitur "WhatsApp Booking" yang memungkinkan calon pengunjung menghubungi Anda langsung melalui WhatsApp. Fitur ini HANYA tersedia untuk akun Marketing dan Owner yang terverifikasi.'
                                            : 'Phone numbers are NOT displayed publicly on your profile. Users can enable "WhatsApp Booking" feature which allows potential visitors to contact you directly via WhatsApp. This feature is ONLY available for verified Marketing and Owner accounts.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 3: Penggunaan Data */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <FileText className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'III. Penggunaan Data' : 'III. Data Usage'}
                        </h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6">
                        <p className="text-gray-300 leading-relaxed mb-4">
                            {language === 'id'
                                ? 'Data Anda digunakan untuk keperluan berikut:'
                                : 'Your data is used for the following purposes:'}
                        </p>
                        <div className="space-y-3">
                            {[
                                { 
                                    icon: <CheckCircle className="h-5 w-5 text-metallic-gold" />,
                                    title: language === 'id' ? 'Verifikasi Akun via Google' : 'Google Account Verification',
                                    desc: language === 'id' ? 'Memvalidasi identitas pengguna dan memastikan keabsahan akun' : 'Validating user identity and ensuring account authenticity'
                                },
                                { 
                                    icon: <CreditCard className="h-5 w-5 text-metallic-gold" />,
                                    title: language === 'id' ? 'Pemrosesan Langganan' : 'Subscription Processing',
                                    desc: language === 'id' ? 'Mengelola paket Silver, Gold, dan Platinum serta pembayaran' : 'Managing Silver, Gold, and Platinum packages and payments'
                                },
                                { 
                                    icon: <Globe className="h-5 w-5 text-metallic-gold" />,
                                    title: language === 'id' ? 'Filter Lokasi (Geolokasi)' : 'Location Filter (Geolocation)',
                                    desc: language === 'id' ? 'Menampilkan venue hiburan terdekat berdasarkan posisi Anda' : 'Showing nearby entertainment venues based on your position'
                                },
                                { 
                                    icon: <BellRing className="h-5 w-5 text-metallic-gold" />,
                                    title: language === 'id' ? 'Notifikasi & Komunikasi' : 'Notifications & Communication',
                                    desc: language === 'id' ? 'Mengirim pembaruan, notifikasi, dan informasi terkait layanan' : 'Sending updates, notifications, and service-related information'
                                },
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/5">
                                    {item.icon}
                                    <div>
                                        <h4 className="font-bold text-soft-white">{item.title}</h4>
                                        <p className="text-sm text-gray-400">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 4: Berbagi Data dengan Pihak Ketiga */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <Share2 className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'IV. Berbagi Data dengan Pihak Ketiga' : 'IV. Sharing Data with Third Parties'}
                        </h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6 border-l-4 border-l-red-500">
                        <div className="flex items-start gap-4">
                            <AlertCircle className="h-6 w-6 text-red-400 flex-shrink-0 mt-1" />
                            <div>
                                <h3 className="text-lg font-bold text-red-400 mb-2">
                                    {language === 'id' ? 'Kami TIDAK Menjual Data Pribadi' : 'We DO NOT Sell Personal Data'}
                                </h3>
                                <p className="text-gray-300 leading-relaxed mb-4">
                                    {language === 'id'
                                        ? 'AfterNightID tidak pernah menjual, menyewakan, atau menyerahkan data pribadi pengguna kepada pihak ketiga untuk kepentingan iklan luar atau pemasaran. Data Anda adalah milik Anda.'
                                        : 'AfterNightID never sells, rents, or discloses personal user data to third parties for external advertising or marketing purposes. Your data belongs to you.'}
                                </p>
                                <div className="bg-white/5 rounded-xl p-4">
                                    <h4 className="font-bold text-soft-white mb-2">
                                        {language === 'id' ? 'Pengecualian - Payment Gateway:' : 'Exception - Payment Gateway:'}
                                    </h4>
                                    <p className="text-gray-400 text-sm">
                                        {language === 'id'
                                            ? 'Data pembayaran hanya dibagikan kepada provider pembayaran (Midtrans, Xendit) yang diperlukan untuk memproses transaksi langganan Anda. Proses ini sesuai standar industri keamanan pembayaran.'
                                            : 'Payment data is only shared with payment providers (Midtrans, Xendit) required to process your subscription transactions. This process complies with industry payment security standards.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 5: Hak Pengguna */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <User className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'V. Hak Pengguna' : 'V. User Rights'}
                        </h2>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="glass-card rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-3">
                                <RefreshCw className="h-5 w-5 text-metallic-gold" />
                                <h3 className="font-bold text-soft-white">
                                    {language === 'id' ? 'Hak Memperbarui Data' : 'Right to Update Data'}
                                </h3>
                            </div>
                            <p className="text-gray-400 text-sm">
                                {language === 'id'
                                    ? 'Anda dapat memperbarui data profil kapan saja melalui Dashboard - bagian Edit Profil.'
                                    : 'You can update your profile data anytime through the Dashboard - Edit Profile section.'}
                            </p>
                        </div>
                        <div className="glass-card rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-3">
                                <Trash2 className="h-5 w-5 text-red-400" />
                                <h3 className="font-bold text-soft-white">
                                    {language === 'id' ? 'Hak untuk Dilupakan (Right to be Forgotten)' : 'Right to be Forgotten'}
                                </h3>
                            </div>
                            <p className="text-gray-400 text-sm">
                                {language === 'id'
                                    ? 'Anda dapat meminta penghapusan akun dan data pribadi secara permanen. Kami akan memproses dalam 30 hari kerja.'
                                    : 'You can request permanent deletion of your account and personal data. We will process within 30 business days.'}
                            </p>
                        </div>
                        <div className="glass-card rounded-2xl p-6 md:col-span-2">
                            <div className="flex items-center gap-3 mb-3">
                                <Eye className="h-5 w-5 text-metallic-gold" />
                                <h3 className="font-bold text-soft-white">
                                    {language === 'id' ? 'Hak Mengatur Privasi Postingan' : 'Right to Control Post Privacy'}
                                </h3>
                            </div>
                            <p className="text-gray-400 text-sm mb-3">
                                {language === 'id'
                                    ? 'Anda dapat mengatur visibilitas postingan:'
                                    : 'You can control post visibility:'}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <span className="px-3 py-1 bg-metallic-gold/20 text-metallic-gold text-sm rounded-full">
                                    🌐 Public
                                </span>
                                <span className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full">
                                    👥 Followers Only
                                </span>
                                <span className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full">
                                    🔒 Private
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 6: Penyimpanan Data Langganan */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <CreditCard className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'VI. Penyimpanan Data Pembayaran' : 'VI. Payment Data Storage'}
                        </h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6 border-l-4 border-l-metallic-gold">
                        <div className="flex items-start gap-4">
                            <div className="p-3 rounded-xl bg-metallic-gold/20">
                                <CreditCard className="h-6 w-6 text-metallic-gold" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-metallic-gold mb-2">
                                    {language === 'id' ? 'Tokenisasi - Tanpa Penyimpanan Kartu Kredit' : 'Tokenization - No Credit Card Storage'}
                                </h3>
                                <p className="text-gray-300 leading-relaxed mb-4">
                                    {language === 'id'
                                        ? 'AfterNightID TIDAK menyimpan informasi kartu kredit/debit Anda di server internal. Kami menggunakan sistem tokenisasi pihak ketiga (Midtrans/Xendit) yang telah tersertifikasi PCI-DSS. Data pembayaran Anda diproses langsung oleh provider pembayaran yang aman.'
                                        : 'AfterNightID does NOT store your credit/debit card information on internal servers. We use third-party tokenization systems (Midtrans/Xendit) that are PCI-DSS certified. Your payment data is processed directly by secure payment providers.'}
                                </p>
                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                    <CheckCircle className="h-4 w-4 text-metallic-gold" />
                                    <span>{language === 'id' ? 'Standar Keamanan: PCI-DSS Level 1' : 'Security Standard: PCI-DSS Level 1'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 7: Pembaruan Kebijakan */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-xl bg-metallic-gold/10">
                            <RefreshCw className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <h2 className="text-2xl font-bold text-soft-white">
                            {language === 'id' ? 'VII. Pembaruan Kebijakan' : 'VII. Policy Updates'}
                        </h2>
                    </div>
                    <div className="glass-card rounded-2xl p-6">
                        <p className="text-gray-300 leading-relaxed mb-4">
                            {language === 'id'
                                ? 'AfterNightID dapat memperbarui Kebijakan Privasi ini sewaktu-waktu. Berikut cara kami memberi tahu Anda:'
                                : 'AfterNightID may update this Privacy Policy at any time. Here is how we notify you:'}
                        </p>
                        <ul className="space-y-3 text-gray-300">
                            <li className="flex items-start gap-2">
                                <span className="text-metallic-gold">1.</span>
                                <span>{language === 'id' ? 'Notifikasi push/email ke akun terdaftar' : 'Push/email notifications to registered accounts'}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-metallic-gold">2.</span>
                                <span>{language === 'id' ? 'Banner notifikasi di aplikasi' : 'Notification banner in the app'}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-metallic-gold">3.</span>
                                <span>{language === 'id' ? 'Perubahan akan ditandai dengan tanggal "Terakhir Diperbarui"' : 'Changes will be marked with "Last Updated" date'}</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-metallic-gold">4.</span>
                                <span>{language === 'id' ? 'Penggunaan layanan setelah perubahan = persetujuan' : 'Using services after changes = consent'}</span>
                            </li>
                        </ul>
                    </div>
                </section>

                {/* Contact */}
                <section className="pt-8 border-t border-gray-800">
                    <div className="glass-card rounded-2xl p-8 bg-gradient-to-r from-metallic-gold/10 to-transparent border border-metallic-gold/30">
                        <h3 className="text-xl font-bold text-metallic-gold mb-3">
                            {language === 'id' ? 'Pertanyaan tentang Privasi?' : 'Privacy Questions?'}
                        </h3>
                        <p className="text-gray-300 mb-4">
                            {language === 'id'
                                ? 'Hubungi Data Protection Officer (DPO) kami untuk pertanyaan terkait privasi data.'
                                : 'Contact our Data Protection Officer (DPO) for data privacy related questions.'}
                        </p>
                        <a href="mailto:dpo@afternight.id" className="text-metallic-gold hover:text-yellow-400 transition-colors">
                            dpo@afternight.id
                        </a>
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
                            {language === 'id' ? 'Syarat & Ketentuan' : 'Terms & Conditions'}
                        </Link>
                        <span className="text-gray-600">|</span>
                        <Link href="/privacy" className="text-gray-400 hover:text-metallic-gold text-sm transition-colors">
                            {language === 'id' ? 'Kebijakan Privasi' : 'Privacy Policy'}
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
