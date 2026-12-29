import {
  errorResponse,
  okResponse,
  parseDeliverableBody,
  parseMilestoneId,
  readJsonBody,
  requestTime,
} from "@/lib/api";
import { decide, submitDeliverable } from "@/lib/workflow";
import { withWorkspace } from "@/lib/workspace";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withWorkspace(req, async () => {
    try {
      await requestTime();
      const milestoneId = parseMilestoneId((await params).id);
      const input = parseDeliverableBody(await readJsonBody(req));
      await submitDeliverable(milestoneId, input);
      // The agent checks every submission automatically: verification +
      // policy run in the same request, so the returned state is already
      // VERIFIED's outcome (RELEASED or ESCALATED). If the check itself
      // fails, the deliverable stays DELIVERED and the manual
      // "Run agent check" retry in the UI remains available.
      try {
        await decide(milestoneId);
      } catch (err) {
        console.error("auto agent check failed after deliver:", err);
      }
      return await okResponse();
    } catch (err) {
      return errorResponse(err);
    }
  });
}
