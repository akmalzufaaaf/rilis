import {
  errorResponse,
  okResponse,
  readOptionalJsonBody,
  requestTime,
} from "@/lib/api";
import { resetDemoFlow } from "@/lib/workflow";
import { withWorkspace } from "@/lib/workspace";

export async function POST(req: Request) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      await readOptionalJsonBody(req);
      await resetDemoFlow();
      return await okResponse();
    } catch (err) {
      return errorResponse(err);
    }
  });
}
