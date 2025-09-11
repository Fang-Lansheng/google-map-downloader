"use client";

import { Coordinates } from "./MapDownloader";

interface CoordinateInputProps {
  coordinates: Coordinates;
  onChange: (coordinates: Coordinates) => void;
}

export function CoordinateInput({ coordinates, onChange }: CoordinateInputProps) {
  const handleChange = (field: keyof Coordinates, subField: "lat" | "lng", value: string) => {
    const numValue = parseFloat(value) || 0;
    onChange({
      ...coordinates,
      [field]: {
        ...coordinates[field],
        [subField]: numValue
      }
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
        坐标范围
      </h3>
      
      <div className="grid grid-cols-2 gap-4">
        {/* 左上角坐标 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            左上角坐标
          </label>
          <div className="space-y-2">
            <input
              type="number"
              step="any"
              placeholder="纬度 (Latitude)"
              value={coordinates.leftTop.lat}
              onChange={(e) => handleChange("leftTop", "lat", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
            <input
              type="number"
              step="any"
              placeholder="经度 (Longitude)"
              value={coordinates.leftTop.lng}
              onChange={(e) => handleChange("leftTop", "lng", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
        
        {/* 右下角坐标 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            右下角坐标
          </label>
          <div className="space-y-2">
            <input
              type="number"
              step="any"
              placeholder="纬度 (Latitude)"
              value={coordinates.rightBottom.lat}
              onChange={(e) => handleChange("rightBottom", "lat", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
            <input
              type="number"
              step="any"
              placeholder="经度 (Longitude)"
              value={coordinates.rightBottom.lng}
              onChange={(e) => handleChange("rightBottom", "lng", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
      </div>
      
      {/* 预设坐标示例 */}
      <div className="mt-4">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
          预设示例：
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onChange({
              leftTop: { lat: 39.928, lng: 116.374 },
              rightBottom: { lat: 39.908, lng: 116.414 }
            })}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white"
          >
            北京天安门
          </button>
          <button
            onClick={() => onChange({
              leftTop: { lat: 31.248, lng: 121.458 },
              rightBottom: { lat: 31.228, lng: 121.498 }
            })}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white"
          >
            上海外滩
          </button>
          <button
            onClick={() => onChange({
              leftTop: { lat: 22.548, lng: 114.058 },
              rightBottom: { lat: 22.528, lng: 114.098 }
            })}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white"
          >
            香港维港
          </button>
        </div>
      </div>
    </div>
  );
}
