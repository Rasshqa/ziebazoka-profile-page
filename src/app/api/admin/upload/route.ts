import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { uploadImageToBlob } from "@/lib/services/upload-service";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_FORM_DATA",
          message: "Format unggahan tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "media");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        error: {
          code: "MISSING_FILE",
          message: "Pilih file gambar terlebih dahulu.",
        },
      },
      { status: 400 },
    );
  }

  const result = await uploadImageToBlob(file, folder);
  if (!result.ok) {
    const status = result.code === "BLOB_NOT_CONFIGURED" ? 503 : 400;
    return NextResponse.json(
      { error: { code: result.code, message: result.message } },
      { status },
    );
  }

  return NextResponse.json({ data: { url: result.url } }, { status: 201 });
}
