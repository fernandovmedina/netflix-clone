import { AdminTitleEditor } from "@/components/admin/AdminTitleEditor";
import { adminApi } from "@/utils/api/client";
import { pageMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = Number((await params).id);
  const detail = await adminApi.title("series", id).catch(() => null);
  return pageMetadata(detail?.title ? `Edit ${detail.title}` : "Edit Series", "Edit series metadata, seasons, episodes, and media.", { authenticated: true });
}

export default async function EditSeriesPage({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const detail = await adminApi.title("series", id).catch(() => null);
  return <Suspense fallback={<p className="animate-pulse">Preparing editor…</p>}><AdminTitleEditor kind="series" titleId={id} initialDetail={detail ?? undefined} /></Suspense>;
}
