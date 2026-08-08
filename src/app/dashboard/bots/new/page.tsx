import { createBot } from "../actions";
import { BotForm } from "../_components/BotForm";

export default async function NewBotPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">New Bot</h1>
      <div className="mt-6">
        <BotForm action={createBot} error={error} />
      </div>
    </div>
  );
}
