"use client";

import { MapDownloader } from "./components/MapDownloader";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Google Maps 瓦片下载器
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            输入坐标范围和缩放级别，批量下载高清地图瓦片并生成 GeoTIFF 文件
          </p>
        </div>
        
        <div className="max-w-7xl mx-auto">
          <MapDownloader />
        </div>
      </div>
    </div>
  );
}