import { NextResponse } from "next/server";
import { WORKFLOWS, executeWorkflow } from "@/lib/workflows";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const message: string = (body?.message ?? "").toString();
  const workflowId: string = (body?.workflowId ?? "greet").toString();

  const workflow = WORKFLOWS.find(w => w.id === workflowId) || WORKFLOWS[0];
  const result = await executeWorkflow(workflow, message);

  return NextResponse.json({
    reply: result.reply,
    workflowId: workflow.id,
    log: result.log,
    context: result.context,
  });
}
