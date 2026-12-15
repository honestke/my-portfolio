import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateService } from "../../actions";
import { ServiceForm } from "../../_components/ServiceForm";

export default async function EditServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: service } = await supabase.from("services").select("*").eq("id", id).single();

  if (!service) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Edit Service</h1>
      <div className="mt-6">
        <ServiceForm action={updateService} service={service} error={error} />
      </div>
    </div>
  );
}
