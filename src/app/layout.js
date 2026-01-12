// src/app/layout.js
import "./globals.css";
import Script from "next/script";
import { ToastProvider } from "@/contexts/ToastContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

export const metadata = {
  title: {
    default: "YOuMe - Mạng xã hội, Tin tức & Mua bán trực tuyến",
    template: "%s | YOuMe",
  },
  description:
    "Tham gia YOuMe để kết nối bạn bè, cập nhật tin tức nóng hổi 24/7 và mua bán trao đổi hàng hóa an toàn, nhanh chóng. Cộng đồng năng động hàng đầu Việt Nam.",
  keywords: [
    "mạng xã hội",
    "tin tức",
    "mua bán",
    "rao vặt",
    "kết nối bạn bè",
    "marketplace",
  ],
  authors: [{ name: "YOuMe", url: "https://website-cua-ban.com" }],
  openGraph: {
    title: "YOuMe - Mạng xã hội đa năng",
    description: "Kết nối, cập nhật tin tức và mua bán trong tầm tay.",
    url: "https://website-cua-ban.com",
    siteName: "YOuMe",
    images: [
      {
        url: "https://website-cua-ban.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "YOuMe Preview",
      },
    ],
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="antialiased">
        {/* ✅ Facebook SDK - Dùng Next.js Script component */}
        <Script
          id="facebook-sdk"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.fbAsyncInit = function() {
                FB.init({
                  appId: '${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}',
                  cookie: true,
                  xfbml: true,
                  version: 'v19.0'
                });
                console.log('✅ Facebook SDK initialized');
              };

              (function(d, s, id){
                var js, fjs = d.getElementsByTagName(s)[0];
                if (d.getElementById(id)) {return;}
                js = d.createElement(s); js.id = id;
                js.src = "https://connect.facebook.net/vi_VN/sdk.js";
                fjs.parentNode.insertBefore(js, fjs);
              }(document, 'script', 'facebook-jssdk'));
            `,
          }}
        />

        {/* ✅ Providers */}
        <GoogleOAuthProvider
          clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
        >
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
