"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface DownloadOptionsProps {
  zoom: number;
  style: string;
  source: string;
  onZoomChange: (zoom: number) => void;
  onStyleChange: (style: string) => void;
  onSourceChange: (source: string) => void;
  tileInfo: {
    tileCount: number;
    estimatedMB: number;
    estimatedFileMB: number;
    fileSizeDisplay: string;
    isMemorySafe: boolean;
  };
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
  onSourceChange,
  tileInfo
}: DownloadOptionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>下载设置</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 缩放级别 */}
        <div className="space-y-3">
          <Label className="font-medium">缩放级别: {zoom}</Label>
          <Slider
            value={[zoom]}
            onValueChange={(value) => onZoomChange(value[0])}
            max={20}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1 (最小)</span>
            <span>20 (最大)</span>
          </div>
        </div>
        
        {/* 地图样式和数据源 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="font-medium">地图样式</Label>
            <Select value={style} onValueChange={onStyleChange} disabled>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STYLE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label className="font-medium">数据源</Label>
            <Select value={source} onValueChange={onSourceChange} disabled>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SOURCE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 下载预估 */}
        <div className="space-y-4 pt-4 border-t">
          <h4 className="font-medium">下载预估</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center space-y-1">
              <p className="text-2xl font-bold">{tileInfo.tileCount.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">瓦片数量</p>
            </div>
            <div className="text-center space-y-1">
              <p className={`text-2xl font-bold ${tileInfo.isMemorySafe ? 'text-foreground' : 'text-destructive'}`}>
                {tileInfo.estimatedMB}MB
              </p>
              <p className="text-xs text-muted-foreground">预估内存</p>
            </div>
            <div className="text-center space-y-1">
              <p className="text-2xl font-bold">{tileInfo.fileSizeDisplay}</p>
              <p className="text-xs text-muted-foreground">文件大小</p>
            </div>
          </div>
          {!tileInfo.isMemorySafe && (
            <Alert variant="destructive">
              <AlertDescription>
                内存使用过高，可能导致下载失败。建议缩小区域或降低缩放级别。
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
