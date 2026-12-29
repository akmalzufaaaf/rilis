import {
  errorResponse,
  okResponse,
  parseMilestoneId,
  readJsonBody,
  requestTime,
  requireStringField,
} from "@/lib/api";
import { fundMilestone } from "@/lib/workflow";
import { withWorkspace } from "@/lib/workspace";

export async function POST(req: Request) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      const body = await readJsonBody(req);
      const milestoneId = parseMilestoneId(
        requireStringField(body, "milestoneId"),
      );
      const { orderId } = await fundMilestone(milestoneId);
      return await okResponse({ orderId });
    } catch (err) {
      return errorResponse(err);
    }
  });
}
