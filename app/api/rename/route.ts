import { existsSync } from "fs";
import { rename as renameFile } from "fs/promises";
import { join, extname } from "path";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { category, fileName, newName } = await request.json();

    if (!category || !fileName || !newName || !newName.trim()) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const uploadsDir = join(
      process.cwd(),
      "public",
      "photos",
      "uploads",
      category
    );
    const oldPath = join(uploadsDir, fileName);

    if (!existsSync(oldPath)) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    const ext = extname(fileName);
    const prefix = fileName.split("-")[0];
    const safeName = newName
      .trim()
      .replace(/[^a-zA-Z0-9\u4e00-\u9fa5_\- ]/g, "")
      .replace(/\s+/g, "-");

    if (!safeName) {
      return NextResponse.json(
        { error: "Invalid new name" },
        { status: 400 }
      );
    }

    // 生成新的文件名
    const targetName = /^\d+$/.test(prefix)
      ? `${prefix}-${safeName}${ext}`
      : `${safeName}${ext}`;

    let newFileName = targetName;
    let count = 1;

    // 如果文件已存在，添加计数后缀
    while (existsSync(join(uploadsDir, newFileName))) {
      const nameWithoutExt = targetName.replace(ext, "");
      newFileName = `${nameWithoutExt}-${count}${ext}`;
      count += 1;
    }

    const newPath = join(uploadsDir, newFileName);
    await renameFile(oldPath, newPath);

    const fileUrl = `/photos/uploads/${category}/${newFileName}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      newFileName,
      name: safeName,
    });
  } catch (error) {
    console.error("Rename error:", error);
    return NextResponse.json(
      { error: "Rename failed" },
      { status: 500 }
    );
  }
}
