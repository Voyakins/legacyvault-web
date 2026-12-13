import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { title, type } = await req.json();
  if (!title) return NextResponse.json({ error: "Title needed" }, { status: 400 });
  const user = await prisma.user.upsert({
    where: { email: "demo@legacyvault.local" },
    update: {},
    create: { email: "demo@legacyvault.local", name: "Demo Account" },
  });
  const entry = await prisma.vaultEntry.create({
    data: { title, type: type || "will", userId: user.id },
  });
  return NextResponse.json(entry);
}

export async function GET() {
  const entries = await prisma.vaultEntry.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(entries);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Id needed" }, { status: 400 });
  await prisma.vaultEntry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}