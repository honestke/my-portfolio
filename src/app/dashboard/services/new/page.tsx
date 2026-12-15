import { createService } from "../actions";
import { ServiceForm } from "../_components/ServiceForm";

export default async function NewServicePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">New Service</h1>
      <div className="mt-6">
        <ServiceForm action={createService} error={error} />
      </div>
    </div>
  );
}
