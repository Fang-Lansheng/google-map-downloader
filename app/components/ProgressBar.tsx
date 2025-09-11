"use client";

import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  current: number;
  total: number;
  stage?: "downloading" | "processing" | "generating";
}

export function ProgressBar({ current, total, stage = "downloading" }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  
  const stageLabels = {
    downloading: "下载瓦片",
    processing: "处理图像", 
    generating: "生成文件"
  };
  
  const stageMessages = {
    downloading: "正在下载瓦片图像...",
    processing: "正在处理和拼接图像...",
    generating: "正在生成 TIFF 文件..."
  };
  
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{stageLabels[stage]}</span>
        <span className="text-sm text-muted-foreground">
          {stage === "downloading" ? `${current} / ${total}` : ""} ({percentage}%)
        </span>
      </div>
      <Progress value={percentage} className="w-full" />
      <p className="text-xs text-muted-foreground text-center">
        {stageMessages[stage]}
      </p>
    </div>
  );
}
