import { DataExchange } from "@/components/data-exchange";

export default function DataExchangePage() {
  const configuredMax = Number(process.env.MAX_UPLOAD_MB ?? 10);
  const maxUploadMb = Number.isFinite(configuredMax) && configuredMax > 0 ? configuredMax : 10;
  return <DataExchange maxUploadMb={maxUploadMb} />;
}