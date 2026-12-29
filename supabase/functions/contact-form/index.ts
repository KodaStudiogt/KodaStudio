// Retirada el 29 dic 2026: la reemplazó `contact`. Se deja respondiendo 410 hasta borrarla en
// Supabase › Edge Functions.
Deno.serve(() => new Response(JSON.stringify({ ok: false, error: "gone" }), {
  status: 410,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
}));
