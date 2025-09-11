"use client";

import { useState, useCallback, useMemo } from "react";
import { CoordinateInput } from "./CoordinateInput";
import { DownloadOptions } from "./DownloadOptions";
import { ImagePreview } from "./ImagePreview";
import { downloadMapTiles, generateTileUrls } from "../utils/mapDownloader";
import { Button } from "@/components/ui/button";

// File System Access API 类型定义
interface FilePickerAcceptType {
  description?: string;
  accept: Record<string, string[]>;
}

interface FilePickerOptions {
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
  suggestedName?: string;
}

interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritableFileStream>;
}

interface FileSystemWritableFileStream extends WritableStream {
  write(data: Uint8Array | string): Promise<void>;
  close(): Promise<void>;
}

declare global {
  interface Window {
    showSaveFilePicker?: (options?: FilePickerOptions) => Promise<FileSystemFileHandle>;
  }
}

export interface Coordinates {
  leftTop: { lat: number; lng: number };
  rightBottom: { lat: number; lng: number };
}

export interface DownloadConfig {
  coordinates: Coordinates;
  zoom: number;
  style: string;
  source: string;
}

export function MapDownloader() {
  const [coordinates, setCoordinates] = useState<Coordinates>({
    leftTop: { lat: 38.866, lng: 100.361 },
    rightBottom: { lat: 38.839, lng: 100.386 }
  });
  
  const [zoom, setZoom] = useState(16);
  const [style] = useState("s"); // satellite - fixed
  const [source] = useState("Google"); // fixed to Google
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [downloadedImage, setDownloadedImage] = useState<string | null>(null);
  const [tiffData, setTiffData] = useState<Uint8Array | null>(null);
  const [filename, setFilename] = useState<string>("");
  const [actualFormat, setActualFormat] = useState<string>("tif");
  const [error, setError] = useState<string | null>(null);

  // 计算瓦片信息和内存预估
  const tileInfo = useMemo(() => {
    try {
      const { urls, tilesInfo } = generateTileUrls(
        coordinates.leftTop.lng,
        coordinates.leftTop.lat,
        coordinates.rightBottom.lng,
        coordinates.rightBottom.lat,
        zoom,
        style,
        source
      );
      
      const tileCount = urls.length;
      
      // 内存预估（浏览器中的RGB数据）
      const BYTES_PER_TILE_MEMORY = 256 * 256 * 3; // RGB格式
      const estimatedBytes = tileCount * BYTES_PER_TILE_MEMORY;
      const estimatedMB = Math.round(estimatedBytes / 1024 / 1024);
      const MAX_MEMORY_BYTES = 1.8 * 1024 * 1024 * 1024; // 1.8GB限制
      const isMemorySafe = estimatedBytes <= MAX_MEMORY_BYTES;
      
      // 文件大小预估（基于实际测试：140瓦片=78MB）
      const imageWidth = tilesInfo.lenX * 256;
      const imageHeight = tilesInfo.lenY * 256;
      const totalPixels = imageWidth * imageHeight;
      
      // 基于实测数据校准：140瓦片(9,175,040像素)=78MB
      const BYTES_PER_PIXEL_ACTUAL = 9; // 实测约9字节/像素
      const GEOTIFF_OVERHEAD = 10 * 1024; // 10KB开销
      
      const estimatedFileBytes = totalPixels * BYTES_PER_PIXEL_ACTUAL + GEOTIFF_OVERHEAD;
      const estimatedFileMB = Math.round(estimatedFileBytes / 1024 / 1024);
      
      // 格式化文件大小显示
      let fileSizeDisplay: string;
      if (estimatedFileMB >= 1024) {
        fileSizeDisplay = `${(estimatedFileMB / 1024).toFixed(1)}GB`;
      } else {
        fileSizeDisplay = `${estimatedFileMB}MB`;
      }
      
      return {
        tileCount,
        estimatedMB,
        estimatedFileMB,
        fileSizeDisplay,
        isMemorySafe
      };
    } catch {
      return {
        tileCount: 0,
        estimatedMB: 0,
        estimatedFileMB: 0,
        fileSizeDisplay: "0MB",
        isMemorySafe: true
      };
    }
  }, [coordinates, zoom, style, source]);

  const handleDownload = useCallback(async () => {
    if (isDownloading) return;
    
    setIsDownloading(true);
    setError(null);
    setDownloadedImage(null);
    setTiffData(null);
    setFilename("");
    setActualFormat("tif");
    setProgress({ current: 0, total: 0 });

    try {
      const config: DownloadConfig = {
        coordinates,
        zoom,
        style,
        source
      };

      const result = await downloadMapTiles(config, (current: number, total: number) => {
        setProgress({ current, total });
      });

      setDownloadedImage(result.previewUrl);
      setTiffData(result.tiffData);
      setFilename(result.filename);
      setActualFormat(result.actualFormat || "tif");
    } catch (err) {
      setError(err instanceof Error ? err.message : "下载失败");
    } finally {
      setIsDownloading(false);
    }
  }, [coordinates, zoom, style, source, isDownloading]);

  const handleSaveImage = useCallback(async () => {
    if (!tiffData || !filename) {
      setError("缺少下载数据，请先完成地图下载");
      return;
    }

    setError(null);

    try {
      // 主要方法：传统下载（确保显示在浏览器下载任务中）
      const blob = new Blob([new Uint8Array(tiffData)], { type: 'image/tiff' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.style.display = "none";
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // 清理对象URL
      setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (error) {
      // 如果传统下载失败，尝试File System Access API作为备选
      if ('showSaveFilePicker' in window) {
        try {
          const options: FilePickerOptions = {
            suggestedName: filename,
            types: [
              {
                description: 'TIFF图像文件',
                accept: {
                  'image/tiff': ['.tif', '.tiff']
                }
              }
            ]
          };
          
          const fileHandle = await window.showSaveFilePicker!(options);
          const writable = await fileHandle.createWritable();
          await writable.write(tiffData);
          await writable.close();
          
          return;
        } catch (fsError) {
          if ((fsError as Error).name === 'AbortError') {
            return; // 用户取消操作
          }
        }
      }
      
      const errorMsg = error instanceof Error ? error.message : "未知错误";
      setError("文件保存失败：" + errorMsg);
    }
  }, [tiffData, filename]);

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* 左侧：输入控件和设置 */}
      <div className="space-y-6">
        <CoordinateInput 
          coordinates={coordinates}
          onChange={setCoordinates}
        />
        
        <DownloadOptions
          zoom={zoom}
          style={style}
          source={source}
          onZoomChange={setZoom}
          onStyleChange={() => {}} // disabled
          onSourceChange={() => {}} // disabled
          tileInfo={tileInfo}
        />
        
        <Button
          onClick={handleDownload}
          disabled={isDownloading}
          className="w-full"
          size="lg"
        >
          {isDownloading ? "下载中..." : "开始下载"}
        </Button>
        
        
      </div>
      
      {/* 右侧：预览和保存 */}
      <div>
        <ImagePreview 
          imageUrl={downloadedImage}
          onSave={handleSaveImage}
          isLoading={isDownloading}
          filename={filename}
          fileFormat={actualFormat.toUpperCase()}
          progress={isDownloading ? progress : undefined}
          progressStage="downloading"
          error={error}
        />
      </div>
    </div>
  );
}
