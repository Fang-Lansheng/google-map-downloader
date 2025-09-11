"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, AlertCircle } from "lucide-react";
import { ProgressBar } from "./ProgressBar";

interface ImagePreviewProps {
  imageUrl: string | null;
  onSave: () => void;
  isLoading: boolean;
  filename?: string;
  fileFormat?: string;
  downloadWorldFile?: boolean;
  progress?: {
    current: number;
    total: number;
  };
  progressStage?: "downloading" | "processing" | "generating";
  error?: string | null;
}

export function ImagePreview({ 
  imageUrl, 
  onSave, 
  isLoading, 
  filename, 
  fileFormat, 
  progress, 
  progressStage = "downloading",
  error
}: ImagePreviewProps) {
  // 优先显示错误信息
  if (error && !isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            下载失败
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // 显示进度条（下载或处理中）
  if (isLoading && progress) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>处理进度</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressBar 
            current={progress.current} 
            total={progress.total}
            stage={progressStage}
          />
        </CardContent>
      </Card>
    );
  }
  
  // 显示简单的加载状态（如果没有详细进度信息）
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">正在处理...</p>
        </CardContent>
      </Card>
    );
  }

  if (!imageUrl) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <svg 
            className="mx-auto h-12 w-12 text-muted-foreground mb-4" 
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
          <p className="text-muted-foreground">
            下载完成后，图片预览将显示在这里
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>图片预览</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border rounded-lg overflow-hidden">
          <Image 
            src={imageUrl} 
            alt="Downloaded map" 
            width={800}
            height={600}
            className="w-full h-auto max-h-96 object-contain bg-muted"
            unoptimized={true}
          />
        </div>
        
        {filename && (
          <div className="p-3 bg-secondary rounded-lg">
            <p className="text-sm">
              <strong>文件名：</strong> {filename}
            </p>
          </div>
        )}
        
        <Button
          onClick={onSave}
          className="w-full"
          size="lg"
          variant="default"
        >
          <Download className="w-5 h-5 mr-2" />
          保存 {fileFormat || "TIF"} 文件
        </Button>
      </CardContent>
    </Card>
  );
}
