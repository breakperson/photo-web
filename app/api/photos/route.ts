import { readdir, stat } from "fs/promises";
import { join } from "path";
import { NextRequest, NextResponse } from "next/server";
import { existsSync } from "fs";

interface Photo {
  name: string;
  fileName: string;
  src: string;
  isUploaded: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as string;

    if (!category) {
      return NextResponse.json(
        { error: "Missing category" },
        { status: 400 }
      );
    }

    const photos: Photo[] = [];

    // 获取上传的照片
    const uploadsDir = join(
      process.cwd(),
      "public",
      "photos",
      "uploads",
      category
    );

    if (existsSync(uploadsDir)) {
      const files = await readdir(uploadsDir);
      for (const file of files) {
        const filePath = join(uploadsDir, file);
        const stats = await stat(filePath);
        
        if (stats.isFile()) {
          // 提取文件扩展名
          const lastDotIndex = file.lastIndexOf(".");
          const nameWithoutExt = lastDotIndex > 0 ? file.substring(0, lastDotIndex) : file;
          
          // 从文件名中提取显示名称（格式: prefix-name）
          const dashIndex = nameWithoutExt.indexOf("-");
          const fileNameWithoutExt = dashIndex >= 0 ? nameWithoutExt.substring(dashIndex + 1) : nameWithoutExt;
          
          photos.push({
            name: fileNameWithoutExt,
            fileName: file,
            src: `/photos/uploads/${category}/${file}`,
            isUploaded: true,
          });
        }
      }
    }

    return NextResponse.json({ photos });
  } catch (error) {
    console.error("Error fetching photos:", error);
    return NextResponse.json(
      { error: "Failed to fetch photos" },
      { status: 500 }
    );
  }
}
