/**
 * Marketing Analytics - GTM, GA4 & Facebook Pixel Integration
 * Track user events for retargeting and conversion optimization
 */

"use client";

import { useEffect } from "react";

// =====================================================
// GTM & GA4 Configuration
// =====================================================

declare global {
  interface Window {
    gtag: (
      command: string,
      target: string | undefined,
      config?: Record<string, any>
    ) => void;
    dataLayer: any[];
    fbq: {
      (command: string, eventName: string, params?: Record<string, any>): void;
      queue: any[];
      loaded: boolean;
      version: string;
      autoPageView: boolean;
      callMethod?: (...args: any[]) => void;
    };
  }
}

// GA4 Measurement ID
const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;

// Facebook Pixel ID
const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID;

/**
 * Initialize GTM
 */
export function initGTM() {
  if (typeof window === "undefined") return;

  // Initialize dataLayer
  window.dataLayer = window.dataLayer || [];

  // GTM script
  const script = document.createElement("script");
  script.innerHTML = `
    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_GTM_ID}');
  `;
  document.head.appendChild(script);
}

/**
 * Initialize Facebook Pixel
 */
export function initFBPixel() {
  if (typeof window === "undefined" || !FB_PIXEL_ID) return;

  // Initialize fbq
  const fbq = window.fbq as any;
  window.fbq = fbq || function () {
    if (fbq && fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  };

  window.fbq.queue = [];
  window.fbq.loaded = true;
  window.fbq.version = "2.0";
  window.fbq.autoPageView = true;

  // Pixel script
  const script = document.createElement("script");
  script.innerHTML = `
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${FB_PIXEL_ID}');
  `;
  document.head.appendChild(script);
}

/**
 * Track GA4 Event
 */
export function trackGA4Event(eventName: string, params?: Record<string, any>) {
  if (typeof window === "undefined" || !GA4_MEASUREMENT_ID) return;

  window.gtag("event", eventName, {
    ...params,
    send_to: GA4_MEASUREMENT_ID,
  });
}

/**
 * Track Facebook Pixel Event
 */
export function trackFBEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window === "undefined" || !FB_PIXEL_ID) return;

  window.fbq("track", eventName, params);
}

// =====================================================
// Event Tracking Functions
// =====================================================

/**
 * Track Page View
 */
export function trackPageView(pagePath: string, pageTitle?: string) {
  // GA4
  trackGA4Event("page_view", {
    page_path: pagePath,
    page_title: pageTitle,
  });

  // Facebook Pixel - PageView
  trackFBEvent("PageView");
}

/**
 * Track View Content (when viewing a venue)
 */
export function trackViewContent(venueId: string, venueName: string, price?: number) {
  // GA4
  trackGA4Event("view_item", {
    currency: "IDR",
    value: price || 0,
    items: [
      {
        item_id: venueId,
        item_name: venueName,
        item_category: "Venue",
      },
    ],
  });

  // Facebook Pixel - ViewContent
  trackFBEvent("ViewContent", {
    content_name: venueName,
    content_type: "venue",
    content_ids: [venueId],
    value: price || 0,
    currency: "IDR",
  });
}

/**
 * Track Add to Cart (when user opens booking widget)
 */
export function trackAddToCart(
  venueId: string,
  venueName: string,
  tableType: string,
  price: number
) {
  // GA4
  trackGA4Event("add_to_cart", {
    currency: "IDR",
    value: price,
    items: [
      {
        item_id: venueId,
        item_name: venueName,
        item_variant: tableType,
        price: price,
        quantity: 1,
      },
    ],
  });

  // Facebook Pixel - AddToCart
  trackFBEvent("AddToCart", {
    content_name: venueName,
    content_type: "booking",
    content_ids: [venueId],
    value: price,
    currency: "IDR",
  });
}

/**
 * Track Initiate Checkout (when user selects date/time)
 */
export function trackInitiateCheckout(
  venueId: string,
  venueName: string,
  value: number,
  items: Array<{
    id: string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
  }>
) {
  // GA4
  trackGA4Event("begin_checkout", {
    currency: "IDR",
    value: value,
    items: items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      item_variant: item.variant,
      price: item.price,
      quantity: item.quantity,
    })),
  });

  // Facebook Pixel - InitiateCheckout
  trackFBEvent("InitiateCheckout", {
    content_name: venueName,
    content_type: "booking",
    content_ids: [venueId],
    value: value,
    currency: "IDR",
    num_items: items.reduce((sum, item) => sum + item.quantity, 0),
  });
}

/**
 * Track Purchase (when payment is successful)
 */
export function trackPurchase(
  orderId: string,
  value: number,
  currency: string = "IDR",
  items: Array<{
    id: string;
    name: string;
    variant?: string;
    price: number;
    quantity: number;
  }>
) {
  // GA4
  trackGA4Event("purchase", {
    transaction_id: orderId,
    currency: currency,
    value: value,
    items: items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      item_variant: item.variant,
      price: item.price,
      quantity: item.quantity,
    })),
  });

  // Facebook Pixel - Purchase
  trackFBEvent("Purchase", {
    value: value,
    currency: currency,
    content_ids: items.map((item) => item.id),
    content_type: "booking",
    num_items: items.reduce((sum, item) => sum + item.quantity, 0),
  });
}

/**
 * Track Lead (when user contacts venue)
 */
export function trackLead(venueId: string, venueName: string, source: string) {
  // GA4
  trackGA4Event("generate_lead", {
    currency: "IDR",
    value: 0,
  });

  // Facebook Pixel - Lead
  trackFBEvent("Lead", {
    content_name: venueName,
    content_type: "venue",
    content_ids: [venueId],
  });
}

/**
 * Track Sign Up (when user registers)
 */
export function trackSignUp(method: string = "email") {
  // GA4
  trackGA4Event("sign_up", {
    method: method,
  });

  // Facebook Pixel - CompleteRegistration
  trackFBEvent("CompleteRegistration", {
    status: true,
  });
}

/**
 * Custom hook for analytics
 */
export function useAnalytics() {
  useEffect(() => {
    // Initialize on mount
    if (process.env.NODE_ENV === "production") {
      // Only in production to avoid dev noise
    }
  }, []);

  return {
    trackPageView,
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
    trackLead,
    trackSignUp,
  };
}
