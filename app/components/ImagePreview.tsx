"use client";

import Image from "next/image";

interface ImagePreviewProps {
  imageUrl: string | null;
  onSave: () => void;
  isLoading: boolean;
  filename?: string;
  fileFormat?: string;
  downloadWorldFile?: boolean;
}

export function ImagePreview({ imageUrl, onSave, isLoading, filename, fileFormat, downloadWorldFile }: ImagePreviewProps) {
  if (isLoading) {
    return (
      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400">正在处理图片...</p>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
        <svg 
          className="mx-auto h-12 w-12 text-gray-400 mb-4" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
          />
        </svg>
        <p className="text-gray-500 dark:text-gray-400">
          下载完成后，图片预览将显示在这里
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
        图片预览
      </h3>
      
      <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
        <Image 
          src={imageUrl} 
          alt="Downloaded map" 
          width={800}
          height={600}
          className="w-full h-auto max-h-96 object-contain bg-gray-50 dark:bg-gray-700"
          unoptimized={true}
        />
      </div>
      
      {filename && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>文件名：</strong> {filename}
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
            <strong>格式：</strong> {fileFormat || "TIF"} (地理标记图像文件)
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
            <strong>特性：</strong> 标准TIFF格式，附带世界文件(.tfw)提供地理坐标信息
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
            <strong>兼容性：</strong> 可在ArcGIS、QGIS、GlobalMapper等GIS软件中直接使用
          </p>
        </div>
      )}
      
      <button
        onClick={onSave}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        <svg 
          className="w-5 h-5" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
          />
        </svg>
保存 {fileFormat || "TIF"} 文件
      </button>
    </div>
  );
}
