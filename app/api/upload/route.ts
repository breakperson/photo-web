import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { NextRequest, NextResponse } from "next/server";
import { existsSync } from "fs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category") as string;
    const photoName = formData.get("photoName") as string;

    if (!file || !category || !photoName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 创建分类文件夹
    const uploadsDir = join(process.cwd(), "public", "photos", "uploads", category);
    
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // 生成文件名
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${photoName}.${ext}`;
    const filePath = join(uploadsDir, fileName);

    // 保存文件
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    // 返回可访问的 URL
    const fileUrl = `/photos/uploads/${category}/${fileName}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      name: photoName,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
