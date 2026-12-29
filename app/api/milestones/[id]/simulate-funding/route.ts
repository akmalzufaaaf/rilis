import {
  errorResponse,
  okResponse,
  parseMilestoneId,
  readOptionalJsonBody,
  requestTime,
} from "@/lib/api";
import { simulateFunding } from "@/lib/workflow";
import { withWorkspace } from "@/lib/workspace";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      const milestoneId = parseMilestoneId((await params).id);
      await readOptionalJsonBody(req);
      await simulateFunding(milestoneId);
      return await okResponse();
    } catch (err) {
      return errorResponse(err);
    }
  });
}
