const db = window.aquaSupabase;
const $ = id => document.getElementById(id);
async function loadMonitoring() {
  if (!db) { $("device-status").textContent = "Not connected"; return; }
  const { data, error } = await db.from("dispensers").select("*").order("updated_at", { ascending:false }).limit(1);
  if (error || !data?.length) {
    $("device-status").textContent = error ? "Unable to load" : "No device record";
    console.error(error); return;
  }
  const d = data[0], level = Math.max(0,Math.min(100,Number(d.water_level_percent || 0)));
  $("device-name").textContent = d.dispenser_name || "—";
  $("device-location").textContent = d.location || "—";
  $("device-status").textContent = d.status || "Unknown";
  $("device-volume").textContent = `${Number(d.current_volume_l || 0)} L / ${Number(d.capacity_l || 0)} L`;
  $("device-updated").textContent = d.updated_at ? new Date(d.updated_at).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}) : "—";
  $("monitor-tank-percent").textContent = `${level}%`;
  $("monitor-tank-fill").style.height = `${level}%`;
  $("device-status-pill").textContent = d.status || "Unknown";
}
loadMonitoring();
if (db) db.channel("monitoring-updates").on("postgres_changes", { event:"*", schema:"public", table:"dispensers" }, loadMonitoring).subscribe();
