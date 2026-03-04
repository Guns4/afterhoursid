/**
 * Mock Email Service for Payment Confirmation
 * 
 * In production, integrate with:
 * - Resend (resend.com)
 * - SendGrid (sendgrid.com)
 * - AWS SES
 * - Postmark
 */

export interface PaymentEmailData {
  userEmail: string;
  userName: string;
  orderId: string;
  planName: string;
  amount: string;
  paymentDate: string;
  validUntil: string;
}

/**
 * Mock function to send payment confirmation email
 * In production, replace with actual email provider integration
 */
export async function sendPaymentConfirmationEmail(data: PaymentEmailData): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Log the email that would be sent (for development)
  console.log('=== MOCK EMAIL SENT ===');
  console.log('To:', data.userEmail);
  console.log('Subject: Pembayaran Berhasil - AfterNightID Elite Membership');
  console.log('Template: payment-confirmation');
  console.log('Data:', JSON.stringify(data, null, 2));
  console.log('========================');

  // In production, integrate with actual email service:
  /*
  // Example with Resend:
  import { Resend } from 'resend';
  const resend = new Resend(process.env.RESEND_API_KEY);
  
  const result = await resend.emails.send({
    from: 'noreply@afternightid.com',
    to: data.userEmail,
    subject: 'Pembayaran Berhasil - AfterNightID Elite Membership',
    html: generatePaymentConfirmationHTML(data),
  });
  
  return { success: true, messageId: result.data?.id };
  */

  // Mock successful response
  return {
    success: true,
    messageId: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };
}

/**
 * Mock function to send welcome email after payment
 */
export async function sendWelcomeEmail(data: PaymentEmailData): Promise<{ success: boolean; messageId?: string; error?: string }> {
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('=== MOCK WELCOME EMAIL SENT ===');
  console.log('To:', data.userEmail);
  console.log('Subject: Selamat Datang di AfterNightID Elite!');
  console.log('=====================================');

  return {
    success: true,
    messageId: `welcome_mock_${Date.now()}`
  };
}

/**
 * Generate HTML content for payment confirmation email
 * This would be used with an email template in production
 */
export function generatePaymentConfirmationHTML(data: PaymentEmailData): string {
  const planColors: Record<string, { bg: string; text: string }> = {
    SILVER: { bg: '#C0C0C0', text: '#333333' },
    GOLD: { bg: '#D4AF37', text: '#333333' },
    PLATINUM: { bg: '#E5E4E2', text: '#333333' }
  };

  const colors = planColors[data.planName] || planColors.SILVER;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pembayaran Berhasil</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #050505; color: #F5F5F5; padding: 40px; margin: 0;">
  <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; padding: 40px; border: 1px solid rgba(212, 175, 55, 0.3);">
    <div style="text-align: center; margin-bottom: 30px;">
      <div style="width: 80px; height: 80px; background: linear-gradient(135deg, ${colors.bg}, #F5E0A3); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="${colors.text}" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <h1 style="font-size: 28px; margin: 0; background: linear-gradient(135deg, #D4AF37, #F5E0A3); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
        Pembayaran Berhasil!
      </h1>
    </div>
    
    <p style="color: #cccccc; line-height: 1.6;">
      Hai <strong>${data.userName}</strong>,
    </p>
    
    <p style="color: #cccccc; line-height: 1.6;">
      Selamat! Pembayaran Anda telah berhasil diproses. Anda sekarang adalah bagian dari Elite Circle AfterNightID.
    </p>
    
    <div style="background: rgba(255, 255, 255, 0.05); border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid rgba(212, 175, 55, 0.2);">
      <h3 style="color: ${colors.bg}; margin-top: 0; margin-bottom: 20px;">Detail Transaksi</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="color: #888; padding: 8px 0;">ID Transaksi</td>
          <td style="text-align: right; font-family: monospace;">${data.orderId}</td>
        </tr>
        <tr>
          <td style="color: #888; padding: 8px 0;">Paket</td>
          <td style="text-align: right; color: ${colors.bg}; font-weight: bold;">${data.planName}</td>
        </tr>
        <tr>
          <td style="color: #888; padding: 8px 0;">Total Bayar</td>
          <td style="text-align: right; font-weight: bold; color: #D4AF37;">${data.amount}</td>
        </tr>
        <tr>
          <td style="color: #888; padding: 8px 0;">Tanggal Pembayaran</td>
          <td style="text-align: right;">${data.paymentDate}</td>
        </tr>
        <tr>
          <td style="color: #888; padding: 8px 0;">Berlaku Until</td>
          <td style="text-align: right;">${data.validUntil}</td>
        </tr>
      </table>
    </div>
    
    <p style="color: #888; font-size: 14px; text-align: center;">
      Jika Anda memiliki pertanyaan, jangan ragu untuk menghubungi tim support kami.
    </p>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="https://afternightid.com/dashboard" style="display: inline-block; background: linear-gradient(135deg, #D4AF37, #F5E0A3); color: #050505; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
        MASUK KE DASHBOARD
      </a>
    </div>
    
    <p style="color: #666; font-size: 12px; text-align: center; margin-top: 40px;">
      © 2024 AfterNightID. All rights reserved.<br>
      Ini adalah email otomatis, mohon tidak membalas pesan ini.
    </p>
  </div>
</body>
</html>
  `.trim();
}

// ===========================================
// WEEKLY REPORT TYPES
// ===========================================

export interface WeeklyReportData {
  // Date Range
  startDate: string;
  endDate: string;
  
  // Revenue
  totalRevenue: number;
  previousWeekRevenue: number;
  revenueGrowth: number;
  
  // Users
  newUsers: number;
  previousWeekNewUsers: number;
  userGrowth: number;
  
  // Subscriptions
  silverCount: number;
  goldCount: number;
  platinumCount: number;
  
  // Popular
  topVenues: { name: string; clicks: number }[];
  topCities: { city: string; count: number }[];
  
  // Leads
  totalLeadClicks: number;
  previousWeekLeadClicks: number;
}

// ===========================================
// WEEKLY REPORT EMAIL
// ===========================================

/**
 * Send weekly performance report to admin
 */
export async function sendWeeklyReportEmail(
  adminEmail: string,
  data: WeeklyReportData
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log('=== WEEKLY REPORT EMAIL ===');
  console.log('To:', adminEmail);
  console.log('Subject:', `AfterNightID Weekly Performance - ${data.endDate}`);
  console.log('Data:', JSON.stringify(data, null, 2));
  console.log('============================');

  // In production with Resend:
  /*
  import { Resend } from 'resend';
  const resend = new Resend(process.env.RESEND_API_KEY);
  
  const result = await resend.emails.send({
    from: 'noreply@afternightid.com',
    to: adminEmail,
    subject: `AfterNightID Weekly Performance - ${data.endDate}`,
    html: generateWeeklyReportHTML(data),
  });
  */

  return {
    success: true,
    messageId: `weekly_mock_${Date.now()}`
  };
}

/**
 * Generate HTML for weekly report - Midnight Gold Theme
 */
export function generateWeeklyReportHTML(data: WeeklyReportData): string {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  const getGrowthColor = (value: number) => value >= 0 ? '#22C55E' : '#EF4444';
  const getGrowthArrow = (value: number) => value >= 0 ? '↑' : '↓';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Weekly Performance Report</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #050505; color: #F5F5F5; padding: 40px; margin: 0;">
  <div style="max-width: 700px; margin: 0 auto; background: linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 50%, #0f0f23 100%); border-radius: 20px; padding: 40px; border: 1px solid rgba(212, 175, 55, 0.3); box-shadow: 0 20px 60px rgba(0,0,0,0.5);">
    
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 40px;">
      <div style="width: 100px; height: 100px; background: linear-gradient(135deg, #D4AF37, #F5E0A3, #D4AF37); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 40px rgba(212, 175, 55, 0.4);">
        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#050505" stroke-width="2.5">
          <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
          <path d="M2 17l10 5 10-5"></path>
          <path d="M2 12l10 5 10-5"></path>
        </svg>
      </div>
      <h1 style="font-size: 32px; margin: 0; background: linear-gradient(135deg, #D4AF37, #F5E0A3, #D4AF37); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;">
        AfterNightID
      </h1>
      <p style="color: #D4AF37; font-size: 14px; letter-spacing: 4px; margin-top: 8px; text-transform: uppercase;">
        Weekly Performance Report
      </p>
      <p style="color: #888; font-size: 12px; margin-top: 8px;">
        ${data.startDate} - ${data.endDate}
      </p>
    </div>

    <!-- Greeting -->
    <div style="background: rgba(212, 175, 55, 0.05); border-radius: 12px; padding: 24px; margin-bottom: 30px; border: 1px solid rgba(212, 175, 55, 0.15);">
      <p style="color: #cccccc; line-height: 1.8; margin: 0; font-size: 15px;">
        <strong style="color: #D4AF37;">Selamat pagi, Bos.</strong><br><br>
        Berikut adalah perkembangan kerajaan malam Anda selama seminggu terakhir. Semua metrics menunjukkan performa bisnis yang perlu Anda ketahui.
      </p>
    </div>

    <!-- Revenue Card -->
    <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 28px; margin-bottom: 20px; border: 1px solid rgba(212, 175, 55, 0.1);">
      <h3 style="color: #D4AF37; margin: 0 0 20px 0; font-size: 13px; letter-spacing: 2px; text-transform: uppercase;">
        💰 Total Revenue
      </h3>
      <div style="display: flex; align-items: baseline; gap: 12px;">
        <span style="font-size: 42px; font-weight: bold; color: #F5F5F5; line-height: 1;">
          ${formatCurrency(data.totalRevenue)}
        </span>
        <span style="font-size: 16px; font-weight: bold; color: ${getGrowthColor(data.revenueGrowth)};">
          ${getGrowthArrow(data.revenueGrowth)} ${formatPercent(data.revenueGrowth)}
        </span>
      </div>
      <p style="color: #666; font-size: 12px; margin-top: 8px;">
        Dibanding ${formatCurrency(data.previousWeekRevenue)} minggu lalu
      </p>
    </div>

    <!-- Stats Grid -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
      <!-- New Users -->
      <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05);">
        <h4 style="color: #888; margin: 0 0 12px 0; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
          👥 User Baru
        </h4>
        <div style="display: flex; align-items: baseline; gap: 8px;">
          <span style="font-size: 28px; font-weight: bold; color: #F5F5F5;">${data.newUsers}</span>
          <span style="font-size: 13px; color: ${getGrowthColor(data.userGrowth)};">${formatPercent(data.userGrowth)}</span>
        </div>
      </div>

      <!-- Lead Clicks -->
      <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05);">
        <h4 style="color: #888; margin: 0 0 12px 0; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
          📱 WhatsApp Leads
        </h4>
        <div style="display: flex; align-items: baseline; gap: 8px;">
          <span style="font-size: 28px; font-weight: bold; color: #F5F5F5;">${data.totalLeadClicks}</span>
          <span style="font-size: 13px; color: ${getGrowthColor(data.totalLeadClicks - data.previousWeekLeadClicks)};">
            ${formatPercent(((data.totalLeadClicks - data.previousWeekLeadClicks) / (data.previousWeekLeadClicks || 1)) * 100)}
          </span>
        </div>
      </div>
    </div>

    <!-- Subscription Distribution -->
    <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 24px; margin-bottom: 20px; border: 1px solid rgba(255, 255, 255, 0.05);">
      <h3 style="color: #888; margin: 0 0 16px 0; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
        📊 Distribusi Paket Terjual
      </h3>
      <div style="display: flex; gap: 20px;">
        <div style="flex: 1; text-align: center;">
          <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #C0C0C0, #E8E8E8); border-radius: 50%; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center;">
            <span style="color: #333; font-weight: bold; font-size: 18px;">${data.silverCount}</span>
          </div>
          <span style="color: #C0C0C0; font-size: 12px;">Silver</span>
        </div>
        <div style="flex: 1; text-align: center;">
          <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #D4AF37, #F5E0A3); border-radius: 50%; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);">
            <span style="color: #333; font-weight: bold; font-size: 18px;">${data.goldCount}</span>
          </div>
          <span style="color: #D4AF37; font-size: 12px;">Gold</span>
        </div>
        <div style="flex: 1; text-align: center;">
          <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #E5E4E2, #FFFFFF); border-radius: 50%; margin: 0 auto 8px; display: flex; align-items: center; justify-content: center;">
            <span style="color: #333; font-weight: bold; font-size: 18px;">${data.platinumCount}</span>
          </div>
          <span style="color: #E5E4E2; font-size: 12px;">Platinum</span>
        </div>
      </div>
    </div>

    <!-- Top Venues -->
    <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 24px; margin-bottom: 20px; border: 1px solid rgba(255, 255, 255, 0.05);">
      <h3 style="color: #888; margin: 0 0 16px 0; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
        🔥 Venue Paling Populer (WhatsApp Clicks)
      </h3>
      ${data.topVenues.slice(0, 3).map((venue, i) => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
        <span style="color: #F5F5F5;"><span style="color: #D4AF37; margin-right: 8px;">${i + 1}.</span>${venue.name}</span>
        <span style="color: #D4AF37; font-weight: bold;">${venue.clicks} clicks</span>
      </div>
      `).join('')}
    </div>

    <!-- Top Cities -->
    <div style="background: rgba(255, 255, 255, 0.03); border-radius: 16px; padding: 24px; margin-bottom: 30px; border: 1px solid rgba(255, 255, 255, 0.05);">
      <h3 style="color: #888; margin: 0 0 16px 0; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
        🏙️ Kota dengan Aktivitas Tertinggi
      </h3>
      ${data.topCities.slice(0, 5).map((city, i) => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.05);">
        <span style="color: #F5F5F5;"><span style="color: #888; margin-right: 8px;">${i + 1}.</span>${city.city || 'Unknown'}</span>
        <span style="color: #888;">${city.count} users</span>
      </div>
      `).join('')}
    </div>

    <!-- CTA Button -->
    <div style="text-align: center; margin-bottom: 30px;">
      <a href="https://afternightid.com/admin/dashboard" style="display: inline-block; background: linear-gradient(135deg, #D4AF37, #F5E0A3); color: #050505; padding: 16px 40px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 14px; box-shadow: 0 10px 30px rgba(212, 175, 55, 0.3);">
        BUKA DASHBOARD
      </a>
    </div>

    <!-- Footer -->
    <div style="text-align: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 24px;">
      <p style="color: #555; font-size: 11px; margin: 0;">
        © 2024 AfterNightID. All rights reserved.<br>
        Ini adalah laporan otomatis yang dikirim setiap Senin pagi.
      </p>
    </div>

  </div>
</body>
</html>
  `.trim();
}

// ===========================================
// WHATSAPP MOCK-UP FUNCTION
// ===========================================

/**
 * Generate WhatsApp-ready text summary (for WhatsApp Business API)
 * This is a mock-up - in production, integrate with WhatsApp Business API
 */
export function generateWhatsAppWeeklySummary(data: WeeklyReportData): string {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '↑' : '↓';
    return `${sign}${Math.abs(value).toFixed(1)}%`;
  };

  return `
🌟 *AFTERNIGHTID WEEKLY REPORT*
📅 ${data.startDate} - ${data.endDate}

💰 *REVENUE*
Total: ${formatCurrency(data.totalRevenue)}
vs Last Week: ${formatPercent(data.revenueGrowth)}

👥 *USERS*
User Baru: ${data.newUsers} (${formatPercent(data.userGrowth)})

📱 *LEADS*
WhatsApp Clicks: ${data.totalLeadClicks}

🏆 *TOP VENUES*
${data.topVenues.slice(0, 3).map((v, i) => `${i + 1}. ${v.name} (${v.clicks} clicks)`).join('\n')}

🏙️ *TOP CITIES*
${data.topCities.slice(0, 3).map((c, i) => `${i + 1}. ${c.city || 'Unknown'} (${c.count})`).join('\n')}

_Reply dengan keyword untuk info lebih lanjut_
  `.trim();
}
