import { mkdir, readFile, writeFile } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";

const dataDirectory = join(process.cwd(), "data");
const dataFile = join(dataDirectory, "selected-countries.json");

async function readSelectedCountries() {
  try {
    const content = await readFile(dataFile, "utf8");
    const parsed: unknown = JSON.parse(content);

    if (!Array.isArray(parsed) || !parsed.every((country) => typeof country === "string")) {
      throw new Error("Invalid selected countries data");
    }

    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

export async function GET() {
  try {
    return NextResponse.json(
      { selected: await readSelectedCountries() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error reading selected countries:", error);
    return NextResponse.json({ error: "Failed to read selected countries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const selected = (body as { selected?: unknown }).selected;

    if (!Array.isArray(selected) || !selected.every((country) => typeof country === "string")) {
      return NextResponse.json({ error: "Invalid selected countries" }, { status: 400 });
    }

    await mkdir(dataDirectory, { recursive: true });
    await writeFile(dataFile, `${JSON.stringify(selected, null, 2)}\n`, "utf8");

    return NextResponse.json({ success: true, selected });
  } catch (error) {
    console.error("Error saving selected countries:", error);
    return NextResponse.json({ error: "Failed to save selected countries" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(dataFile, "[]\n", "utf8");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error clearing selected countries:", error);
    return NextResponse.json({ error: "Failed to clear selected countries" }, { status: 500 });
  }
}
