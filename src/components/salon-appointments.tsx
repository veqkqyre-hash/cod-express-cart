import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { salon } from "@/lib/salon";
import { SERVICES } from "@/components/appointment-booking";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

type Booking = { id: string; day: string; slot: string; service: string };

export function SalonAppointments() {
  const { lang } = useI18n();
  const sq = lang === "sq";
  const [pending, setPending] = useState(false);
  const query = useQuery({
    queryKey: ["admin-salon-appointments"],
    refetchInterval: 15000,
    queryFn: async () => {
      const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Belgrade" });
      const { data, error } = await salon.from("salon_bookings").select("id,day,slot,service")
        .is("cancelled_at", null).gte("day", today).order("day").order("slot");
      if (error) throw error;
      return data as Booking[];
    },
  });

  async function release(row: Booking) {
    if (!confirm((sq ? "Ta liroj orën për rezervime?" : "Release this slot?") + " " + row.day + " " + row.slot.slice(0,5))) return;
    setPending(true);
    try {
      const { data, error } = await salon.rpc("salon_release", { p_id: row.id });
      if (error || !data) throw error ?? new Error();
      toast.success(sq ? "Ora u lirua." : "Time released.");
    } catch {
      toast.error(sq ? "Kontrollo listën dhe provo përsëri." : "Check the list and retry.");
    } finally {
      await query.refetch();
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <p>{sq ? "Orët e zëna nga sot. Krahaso kodin me kërkesën në WhatsApp para se të lirosh një orë." : "Booked times from today. Match the code with the WhatsApp request before releasing a slot."}</p>
      {query.isLoading && <p>…</p>}
      {query.isError && <button onClick={() => void query.refetch()}>{sq ? "Provo përsëri" : "Retry"}</button>}
      {query.data?.length === 0 && <p>{sq ? "Nuk ka termine." : "No appointments."}</p>}
      {query.data?.map(row => (
        <div key={row.id} className="flex flex-wrap items-center gap-4 rounded-xl border p-4">
          <strong>{row.day.split("-").reverse().join(".")} · {row.slot.slice(0,5)}</strong>
          <span>{SERVICES.find(s => s.id === row.service)?.[lang] ?? row.service}</span>
          <code>#{row.id.slice(0,8)}</code>
          <button type="button" disabled={pending} onClick={() => release(row)} className="ml-auto rounded-lg border px-3 py-2">
            {sq ? "Liro orën" : "Release time"}
          </button>
        </div>
      ))}
    </div>
  );
}
