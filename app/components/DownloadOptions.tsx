"use client";

interface DownloadOptionsProps {
  zoom: number;
  style: string;
  source: string;
  onZoomChange: (zoom: number) => void;
  onStyleChange: (style: string) => void;
  onSourceChange: (source: string) => void;
}

const STYLE_OPTIONS = [
  { value: "s", label: "卫星图" },
  { value: "m", label: "地图" },
  { value: "y", label: "卫星图+标签" },
  { value: "t", label: "地形图" },
  { value: "p", label: "地形图+标签" },
  { value: "h", label: "仅标签" }
];

const SOURCE_OPTIONS = [
  { value: "Google", label: "Google Maps" },
  { value: "Google China", label: "Google Maps 中国" }
];

export function DownloadOptions({ 
  zoom, 
  style, 
  source, 
  onZoomChange, 
  onStyleChange, 
  onSourceChange 
}: DownloadOptionsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
        下载设置
      </h3>
      
      {/* 缩放级别 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          缩放级别: {zoom}
        </label>
        <input
          type="range"
          min="1"
          max="20"
          value={zoom}
          onChange={(e) => onZoomChange(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>1 (最小)</span>
          <span>20 (最大)</span>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          注意：高缩放级别会下载更多瓦片，需要更长时间
        </p>
      </div>
      
      {/* 地图样式 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          地图样式
        </label>
        <select
          value={style}
          onChange={(e) => onStyleChange(e.target.value)}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-gray-600 dark:disabled:text-gray-400"
        >
          {STYLE_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
      {/* 数据源 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          数据源
        </label>
        <select
          value={source}
          onChange={(e) => onSourceChange(e.target.value)}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-gray-600 dark:disabled:text-gray-400"
        >
          {SOURCE_OPTIONS.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      
    </div>
  );
}
