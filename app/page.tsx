"use client";

import { MapDownloader } from "./components/MapDownloader";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            Google Maps 瓦片下载器
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            输入坐标范围和缩放级别，下载高清地图瓦片
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <MapDownloader />
        </div>
      </div>
    </div>
  );
}