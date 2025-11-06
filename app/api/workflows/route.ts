import { NextResponse } from "next/server";
import { WORKFLOWS } from "@/lib/workflows";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    workflows: WORKFLOWS.map(w => ({ id: w.id, name: w.name, description: w.description }))
  });
}
