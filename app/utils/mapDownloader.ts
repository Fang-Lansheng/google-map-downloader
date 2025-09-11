import { DownloadConfig } from "../components/MapDownloader";
import { writeArrayBuffer } from "geotiff";

// 坐标转换相关函数
export function wgsToTile(lng: number, lat: number, z: number): [number, number] {
  // 限制纬度范围
  lat = Math.max(-85.0511287798, Math.min(85.0511287798, lat));
  
  // 经度处理
  let x = lng;
  if (x < 0) {
    x = 180 + x;
  } else {
    x += 180;
  }
  x /= 360; // 转换到 (0,1)
  
  // 纬度处理 - Web Mercator 投影
  let y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) / (Math.PI / 180);
  y /= 180; // 转换到 (-1,1)
  y = 1 - (y + 1) / 2; // 转换到 (0,1) 并且左上角为原点
  
  const num = Math.pow(2, z);
  const tileX = Math.floor(x * num);
  const tileY = Math.floor(y * num);
  
  return [tileX, tileY];
}

// 获取瓦片URL（支持多个镜像服务器）
export function getTileUrl(x: number, y: number, z: number, style: string, source: string): string[] {
  const GOOGLE_SERVERS = ["mts0", "mts1", "mts2", "mts3"];
  const CHINA_SERVERS = ["mt0", "mt1", "mt2", "mt3"];
  
  if (source === "Google China") {
    // 随机选择一个中国服务器
    const server = CHINA_SERVERS[Math.floor(Math.random() * CHINA_SERVERS.length)];
    return [`http://${server}.google.cn/vt/lyrs=${style}&hl=zh-CN&gl=CN&src=app&x=${x}&y=${y}&z=${z}`];
  } else if (source === "Google") {
    // 返回多个Google服务器URL作为备选
    return GOOGLE_SERVERS.map(server => 
      `http://${server}.googleapis.com/vt?lyrs=${style}&x=${x}&y=${y}&z=${z}`
    );
  } else {
    throw new Error("Unknown map source");
  }
}

// 生成所有需要下载的瓦片URL
export function generateTileUrls(
  leftLng: number, 
  topLat: number, 
  rightLng: number, 
  bottomLat: number, 
  z: number, 
  style: string, 
  source: string
): { urls: string[], tilesInfo: { lenX: number, lenY: number, startX: number, startY: number } } {
  const [startX, startY] = wgsToTile(leftLng, topLat, z);
  const [endX, endY] = wgsToTile(rightLng, bottomLat, z);
  
  const lenX = endX - startX + 1;
  const lenY = endY - startY + 1;
  
  console.log(`Total tiles: ${lenX} x ${lenY} = ${lenX * lenY}`);
  
  // 完全按照Python代码顺序：for j in range(pos1y, pos1y + leny) for i in range(pos1x, pos1x + lenx)
  const urls: string[] = [];
  for (let j = startY; j < startY + lenY; j++) {  // j是Y坐标（行）
    for (let i = startX; i < startX + lenX; i++) {  // i是X坐标（列）
      const tileUrls = getTileUrl(i, j, z, style, source);
      urls.push(tileUrls[0]);
    }
  }
  
  return {
    urls,
    tilesInfo: { lenX, lenY, startX, startY }
  };
}

// 下载单个瓦片（支持多URL重试）
async function downloadTile(x: number, y: number, z: number, style: string, source: string): Promise<Blob> {
  const tileUrls = getTileUrl(x, y, z, style, source);
  const maxRetries = 3;
  
  // 对每个URL都尝试下载
  for (const url of tileUrls) {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        // 尝试直接下载（Google Maps支持CORS）
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.150 Safari/537.36',
            'Referer': 'https://maps.google.com/',
            'Accept': 'image/png,image/jpeg,image/*,*/*'
          },
          signal: AbortSignal.timeout(15000), // 15秒超时
          mode: 'cors'
        });
        
        if (!response.ok) {
          // 如果直接请求失败，尝试代理
          throw new Error(`Direct fetch failed: ${response.status}`);
        }
        
        const blob = await response.blob();
        if (blob.size > 0) {
          return blob;
        }
        throw new Error("Empty response");
      } catch (error) {
        // 如果直接请求失败，尝试使用代理
        try {
          const proxyUrl = `/api/proxy-tile?url=${encodeURIComponent(url)}`;
          const proxyResponse = await fetch(proxyUrl, {
            signal: AbortSignal.timeout(15000)
          });
          
          if (proxyResponse.ok) {
            const blob = await proxyResponse.blob();
            if (blob.size > 0) {
              return blob;
            }
          }
        } catch (proxyError) {
          console.warn("Proxy also failed:", proxyError);
        }
        
        lastError = error instanceof Error ? error : new Error("Unknown error");
        if (attempt < maxRetries - 1) {
          // 等待一段时间后重试
          await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
      }
    }
    
    console.warn(`Failed to download from ${url}:`, lastError?.message);
  }
  
  throw new Error(`Failed to download tile (${x},${y},${z}) from all available servers`);
}

// 内存安全检查 - 设置接近浏览器极限的阈值
function checkMemorySafety(tileCount: number): { safe: boolean, estimatedMB: number, maxTiles: number } {
  const BYTES_PER_TILE = 256 * 256 * 3; // RGB格式每个瓦片的字节数
  const MAX_MEMORY_BYTES = 1.8 * 1024 * 1024 * 1024; // 1.8GB限制
  const MAX_TILES = Math.floor(MAX_MEMORY_BYTES / BYTES_PER_TILE); // 约9216个瓦片
  
  const estimatedBytes = tileCount * BYTES_PER_TILE;
  const estimatedMB = Math.round(estimatedBytes / 1024 / 1024);
  
  return {
    safe: estimatedBytes <= MAX_MEMORY_BYTES,
    estimatedMB,
    maxTiles: MAX_TILES
  };
}

// 适度提升并发数以获得更快下载速度
function getOptimalConcurrency(tileCount: number): number {
  if (tileCount <= 100) return 15;
  if (tileCount <= 500) return 35;
  if (tileCount <= 1000) return 50;
  if (tileCount <= 3000) return 75;
  return 100; // 最大100个并发连接
}

// 批量下载瓦片
async function downloadTiles(
  tilesInfo: { lenX: number, lenY: number, startX: number, startY: number },
  z: number,
  style: string,
  source: string,
  onProgress: (current: number, total: number) => void
): Promise<Blob[]> {
  const { lenX, lenY, startX, startY } = tilesInfo;
  const totalTiles = lenX * lenY;
  const results: Blob[] = new Array(totalTiles);
  let completed = 0;
  const concurrency = getOptimalConcurrency(totalTiles);
  
  console.log(`Starting download of ${totalTiles} tiles with ${concurrency} concurrent connections`);
  
  // 创建瓦片坐标数组，完全按照Python顺序：for j in range() for i in range()
  const tileCoords: Array<{index: number, x: number, y: number}> = [];
  let index = 0;
  for (let j = startY; j < startY + lenY; j++) {  // j是Y坐标（行）
    for (let i = startX; i < startX + lenX; i++) {  // i是X坐标（列）
      tileCoords.push({ index, x: i, y: j });
      index++;
    }
  }
  
  // 分批处理
  const batches: Promise<void>[] = [];
  
  for (let i = 0; i < concurrency; i++) {
    const batch = async () => {
      for (let j = i; j < tileCoords.length; j += concurrency) {
        const { index: tileIndex, x, y } = tileCoords[j];
        try {
          const blob = await downloadTile(x, y, z, style, source);
          results[tileIndex] = blob;
          completed++;
          onProgress(completed, totalTiles);
        } catch (error) {
          console.error(`Failed to download tile (${x},${y}):`, error);
          throw error;
        }
      }
    };
    
    batches.push(batch());
  }
  
  await Promise.all(batches);
  return results;
}

// Web Mercator 投影坐标转换为 WGS84
function mercatorToWgs(x: number, y: number): [number, number] {
  const lng = x / 20037508.34 * 180;
  let lat = y / 20037508.34 * 180;
  lat = 180 / Math.PI * (2 * Math.atan(Math.exp(lat * Math.PI / 180)) - Math.PI / 2);
  return [lng, lat];
}

// 计算瓦片的地理范围
function calculateGeoExtent(
  tilesInfo: { lenX: number, lenY: number, startX: number, startY: number },
  zoom: number
): { west: number, north: number, east: number, south: number } {
  const { startX, startY, lenX, lenY } = tilesInfo;
  
  // 计算Web Mercator范围
  const resolution = 20037508.34 * 2 / Math.pow(2, zoom);
  const originX = -20037508.34;
  const originY = 20037508.34;
  
  const west = originX + startX * resolution;
  const north = originY - startY * resolution;
  const east = originX + (startX + lenX) * resolution;
  const south = originY - (startY + lenY) * resolution;
  
  // 转换为WGS84坐标
  const [westWgs, northWgs] = mercatorToWgs(west, north);
  const [eastWgs, southWgs] = mercatorToWgs(east, south);
  
  return { west: westWgs, north: northWgs, east: eastWgs, south: southWgs };
}

// 完全按照Python代码逻辑合并瓦片
async function mergeTiles(
  tileBlobs: Blob[], 
  tilesInfo: { lenX: number, lenY: number, startX: number, startY: number }
): Promise<{ canvas: HTMLCanvasElement, imageData: ImageData, width: number, height: number }> {
  const { lenX, lenY } = tilesInfo;
  const tileSize = 256;
  
  console.log(`Python style merge: lenX=${lenX}, lenY=${lenY}, total tiles=${tileBlobs.length}`);
  
  // 创建canvas，完全按照Python的PIL.new('RGBA', (lenx * 256, leny * 256))
  const canvas = document.createElement("canvas");
  canvas.width = lenX * tileSize;
  canvas.height = lenY * tileSize;
  const ctx = canvas.getContext("2d");
  
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }
  
  // 完全按照Python代码逻辑：for i, data in enumerate(datas)
  for (let i = 0; i < tileBlobs.length; i++) {
    const data = tileBlobs[i];
    if (!data || data.size === 0) {
      console.warn(`Missing tile at index ${i}`);
      continue;
    }
    
    // Python: y, x = i // lenx, i % lenx
    const y = Math.floor(i / lenX);
    const x = i % lenX;
    
    console.log(`Tile ${i}: Python style position (${x}, ${y})`);
    
    const img = new Image();
    const url = URL.createObjectURL(data);
    
    await new Promise<void>((resolve) => {
      img.onload = () => {
        try {
          // Python: outpic.paste(small_pic, (x * 256, y * 256))
          ctx.drawImage(img, x * tileSize, y * tileSize);
          console.log(`Successfully drew tile ${i} at canvas position (${x * tileSize}, ${y * tileSize})`);
        } catch (error) {
          console.error(`Error drawing tile ${i}:`, error);
        }
        URL.revokeObjectURL(url);
        resolve();
      };
      
      img.onerror = () => {
        console.error(`Failed to load tile ${i}`);
        URL.revokeObjectURL(url);
        resolve();
      };
      
      img.src = url;
    });
  }
  
  console.log('Tiles merge completed (Python style)');
  
  // 获取图像数据
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  return {
    canvas,
    imageData,
    width: canvas.width,
    height: canvas.height
  };
}

// 使用 geotiff.js 创建标准 GeoTIFF 文件
async function createGeoTiff(
  imageData: ImageData, 
  width: number, 
  height: number,
  geoExtent: { west: number, north: number, east: number, south: number }
): Promise<Uint8Array> {
  console.log("Creating GeoTIFF with dimensions:", width, "x", height);
  console.log("Geographic extent:", geoExtent);
  
  // 计算像素大小（仿射变换参数）
  const pixelSizeX = (geoExtent.east - geoExtent.west) / width;
  const pixelSizeY = (geoExtent.north - geoExtent.south) / height;
  
  console.log("Pixel size:", { x: pixelSizeX, y: pixelSizeY });
  
  // 创建扁平的 RGB 数组（按文档要求：扁平数组而不是分离波段）
  const rgbValues = new Uint8Array(width * height * 3);
  
  for (let i = 0; i < width * height; i++) {
    const pixelIndex = i * 4; // RGBA格式
    const rgbIndex = i * 3;   // RGB格式
    rgbValues[rgbIndex] = imageData.data[pixelIndex];     // R
    rgbValues[rgbIndex + 1] = imageData.data[pixelIndex + 1]; // G
    rgbValues[rgbIndex + 2] = imageData.data[pixelIndex + 2]; // B
  }
  
  try {
    // 严格按照文档示例：必须包含 width 和 height
    const metadata = {
      width: width,
      height: height,
      
      // GeoTIFF 元数据
      GeographicTypeGeoKey: 4326,
      ModelPixelScale: [pixelSizeX, pixelSizeY, 0],
      ModelTiepoint: [0, 0, 0, geoExtent.west, geoExtent.north, 0]
    };
    
    // 使用扁平数组调用 writeArrayBuffer
    const arrayBuffer = await writeArrayBuffer(rgbValues, metadata);
    console.log("GeoTIFF created successfully, size:", arrayBuffer.byteLength, "bytes");
    return new Uint8Array(arrayBuffer);
  } catch (error) {
    console.error("GeoTIFF creation failed:", error);
    throw new Error("无法创建GeoTIFF文件: " + (error instanceof Error ? error.message : "未知错误"));
  }
}

// 主下载函数
export async function downloadMapTiles(
  config: DownloadConfig,
  onProgress: (current: number, total: number) => void
): Promise<{ 
  previewUrl: string, 
  tiffData: Uint8Array, 
  filename: string,
  actualFormat?: string
}> {
  const { coordinates, zoom, style, source } = config;
  const { leftTop, rightBottom } = coordinates;
  
  // 验证坐标
  if (leftTop.lat <= rightBottom.lat || leftTop.lng >= rightBottom.lng) {
    throw new Error("坐标范围无效：左上角坐标应该在右下角坐标的左上方");
  }
  
  // 生成瓦片URL
  const { urls, tilesInfo } = generateTileUrls(
    leftTop.lng,
    leftTop.lat,
    rightBottom.lng,
    rightBottom.lat,
    zoom,
    style,
    source
  );
  
  // 内存安全检查 - 防止浏览器内存溢出
  const memoryCheck = checkMemorySafety(urls.length);
  console.log(`Memory check: ${urls.length} tiles, estimated ${memoryCheck.estimatedMB}MB`);
  
  if (!memoryCheck.safe) {
    const errorMessage = `图像太大，预估需要 ${memoryCheck.estimatedMB}MB 内存，超出浏览器 1.8GB 限制。\n\n建议方案：\n• 缩小区域范围\n• 降低缩放级别\n• 当前瓦片数：${urls.length}，最大支持：${memoryCheck.maxTiles}`;
    throw new Error(errorMessage);
  }
  
  // 下载瓦片
  console.log(`Downloading ${urls.length} tiles...`);
  const tileBlobs = await downloadTiles(tilesInfo, zoom, style, source, onProgress);
  
  // 合并瓦片
  console.log("Merging tiles...");
  console.log("Tiles info:", tilesInfo);
  console.log("Downloaded blobs:", tileBlobs.length);
  const mergedData = await mergeTiles(tileBlobs, tilesInfo);
  console.log("Merged canvas size:", mergedData.width, "x", mergedData.height);
  
  // 计算地理范围
  const geoExtent = calculateGeoExtent(tilesInfo, zoom);
  
  // 创建预览用的PNG数据URL（直接使用合并后的canvas）
  const previewUrl = mergedData.canvas.toDataURL("image/png");
  
  // 创建GeoTIFF文件
  console.log("Creating GeoTIFF file...");
  const tiffData = await createGeoTiff(mergedData.imageData, mergedData.width, mergedData.height, geoExtent);
  const actualFormat = "tif";
  
  // 生成文件名
  const baseFilename = `map_${leftTop.lat.toFixed(6)}_${leftTop.lng.toFixed(6)}_${rightBottom.lat.toFixed(6)}_${rightBottom.lng.toFixed(6)}_z${zoom}`;
  const filename = `${baseFilename}.${actualFormat}`;
  
  console.log("Download completed!");
  console.log("Geographic bounds:", geoExtent);
  
  return { 
    previewUrl, 
    tiffData, 
    filename,
    actualFormat
  };
}
