"use client";

import { Coordinates } from "./MapDownloader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
    <Card>
      <CardHeader>
        <CardTitle>坐标范围</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          {/* 左上角坐标 */}
          <div className="space-y-3">
            <h4 className="font-medium">左上角坐标</h4>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="leftTop-lat">纬度</Label>
                <Input
                  id="leftTop-lat"
                  type="number"
                  step="any"
                  placeholder="22.548"
                  value={coordinates.leftTop.lat}
                  onChange={(e) => handleChange("leftTop", "lat", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="leftTop-lng">经度</Label>
                <Input
                  id="leftTop-lng"
                  type="number"
                  step="any"
                  placeholder="114.058"
                  value={coordinates.leftTop.lng}
                  onChange={(e) => handleChange("leftTop", "lng", e.target.value)}
                />
              </div>
            </div>
          </div>
          
          {/* 右下角坐标 */}
          <div className="space-y-3">
            <h4 className="font-medium">右下角坐标</h4>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="rightBottom-lat">纬度</Label>
                <Input
                  id="rightBottom-lat"
                  type="number"
                  step="any"
                  placeholder="22.528"
                  value={coordinates.rightBottom.lat}
                  onChange={(e) => handleChange("rightBottom", "lat", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rightBottom-lng">经度</Label>
                <Input
                  id="rightBottom-lng"
                  type="number"
                  step="any"
                  placeholder="114.098"
                  value={coordinates.rightBottom.lng}
                  onChange={(e) => handleChange("rightBottom", "lng", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        
        {/* 预设坐标示例 */}
        <div className="space-y-3 pt-4 border-t">
          <h4 className="font-medium text-sm">预设示例</h4>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange({
                leftTop: { lat: 39.928, lng: 116.374 },
                rightBottom: { lat: 39.908, lng: 116.414 }
              })}
            >
              北京天安门
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange({
                leftTop: { lat: 31.248, lng: 121.458 },
                rightBottom: { lat: 31.228, lng: 121.498 }
              })}
            >
              上海外滩
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange({
                leftTop: { lat: 22.548, lng: 114.058 },
                rightBottom: { lat: 22.528, lng: 114.098 }
              })}
            >
              香港维港
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
