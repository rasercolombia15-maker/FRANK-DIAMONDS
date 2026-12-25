// Plantilla de endpoint seguro. Completar con el proveedor contratado antes de producción.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anon) return Response.json({ error: "Server configuration missing" }, { status: 500 });

  const authHeader = req.headers.get("Authorization") || "";
  const supabase = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body.player_uid !== "string" || !/^[0-9]{5,20}$/.test(body.player_uid)) {
    return Response.json({ error: "Invalid player UID" }, { status: 400 });
  }

  // TODO: comprobar paquete/precio en base de datos, disponibilidad, saldo y proveedor.
  // No marcar pedido como pagado ni entregar diamantes hasta verificar operaciones en servidor.
  return Response.json({ error: "Provider integration required" }, { status: 501 });
});
