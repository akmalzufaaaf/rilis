import {
  errorResponse,
  okResponse,
  parsePolicyBody,
  readJsonBody,
  requestTime,
} from "@/lib/api";
import { updatePolicy } from "@/lib/workflow";
import { withWorkspace } from "@/lib/workspace";

export async function PATCH(req: Request) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      const patch = parsePolicyBody(await readJsonBody(req));
      await updatePolicy(patch);
      return await okResponse();
    } catch (err) {
      return errorResponse(err);
    }
  });
}
