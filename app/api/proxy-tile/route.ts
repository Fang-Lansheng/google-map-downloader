import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tileUrl = searchParams.get("url");
  
  if (!tileUrl) {
    return NextResponse.json({ error: "Missing URL parameter" }, { status: 400 });
  }
  
  try {
    // 对于HTTP URL，需要特殊处理
    const response = await fetch(tileUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.150 Safari/537.36',
        'Accept': 'image/png,image/jpeg,image/*,*/*',
        'Accept-Language': 'en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7',
        'Referer': 'https://maps.google.com/'
      },
      // 增加超时时间并禁用某些安全检查
      signal: AbortSignal.timeout(30000), // 30秒超时
      // 允许不安全的HTTP请求
      method: 'GET'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const imageBuffer = await response.arrayBuffer();
    
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'image/png',
        'Cache-Control': 'public, max-age=86400', // 缓存24小时
      }
    });
  } catch (error) {
    console.error("Proxy error:", error);
    // 提供更详细的错误信息
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to fetch tile", details: errorMessage }, 
      { status: 500 }
    );
  }
}
