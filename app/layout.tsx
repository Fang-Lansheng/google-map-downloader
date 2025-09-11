import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Google Maps 瓦片下载器 - 高清地图瓦片批量下载工具",
  description: "专业的 Google Maps 瓦片下载工具，支持批量下载高清地图瓦片并生成 GeoTIFF 格式文件。适用于 GIS 分析、地图制作和学术研究，操作简单，下载速度快。",
  keywords: "Google Maps, 瓦片下载, 地图下载, GeoTIFF, 地图瓦片, 卫星图像, 地理信息系统, GIS, 地图工具, 高清地图",
  authors: [{ name: "Map Downloader" }],
  creator: "Map Downloader",
  publisher: "Map Downloader",
  robots: "index, follow",
  viewport: "width=device-width, initial-scale=1.0",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  
  // Open Graph 元标签
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    title: "Google Maps 瓦片下载器 - 高清地图瓦片批量下载工具",
    description: "专业的 Google Maps 瓦片下载工具，支持批量下载高清地图瓦片并生成 GeoTIFF 格式文件。适用于 GIS 分析、地图制作和学术研究。",
    siteName: "Google Maps 瓦片下载器",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Google Maps 瓦片下载器 - 高清地图瓦片批量下载工具",
      },
    ],
  },
  
  // Twitter Card 元标签
  twitter: {
    card: "summary_large_image",
    title: "Google Maps 瓦片下载器 - 高清地图瓦片批量下载工具",
    description: "专业的 Google Maps 瓦片下载工具，支持批量下载高清地图瓦片并生成 GeoTIFF 格式文件。",
    images: ["/og-image.png"],
    creator: "@mapdownloader",
  },
  
  // 其他元标签
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b82f6" },
    { media: "(prefers-color-scheme: dark)", color: "#1e40af" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Google Maps 瓦片下载器",
    "description": "专业的 Google Maps 瓦片下载工具，支持批量下载高清地图瓦片并生成 GeoTIFF 格式文件。适用于 GIS 分析、地图制作和学术研究。",
    "url": process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "CNY"
    },
    "author": {
      "@type": "Organization",
      "name": "Map Downloader"
    },
    "keywords": "Google Maps, 瓦片下载, 地图下载, GeoTIFF, 地图瓦片, 卫星图像, 地理信息系统, GIS",
    "inLanguage": "zh-CN",
    "featureList": [
      "批量下载 Google Maps 瓦片",
      "生成 GeoTIFF 格式文件",
      "支持多种地图样式",
      "自定义坐标范围",
      "快速下载处理"
    ]
  };

  return (
    <html lang="zh-CN">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
        {children}
      </body>
    </html>
  );
}
