import { NextResponse } from "next/server";

import { errorResponse, requestTime } from "@/lib/api";
import { getState } from "@/lib/repo";
import { withWorkspace } from "@/lib/workspace";

export async function GET(req: Request) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      return NextResponse.json(await getState());
    } catch (err) {
      return errorResponse(err);
    }
  });
}
