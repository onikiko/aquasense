const $ = (id) => document.getElementById(id);
const db = window.aquaSupabase;

function formatLitres(ml) {
  const litres = Number(ml || 0) / 1000;
  return `${litres.toLocaleString("en-US", { maximumFractionDigits: 2 })} L`;
}
function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}
function setText(id, value) { if ($(id)) $(id).textContent = value; }
function showError(message) {
  const targets = ["transaction-table", "recent-transactions"];
  targets.forEach(id => { if ($(id)) $(id).innerHTML = `<div class="empty-state">${message}</div>`; });
}

async function loadDashboard() {
  if (!db) {
    showError("Connect Supabase first. Add your project URL and anon key in js/config.js.");
    setText("total-water", "—"); setText("total-users", "—");
    setText("dispenser-status", "Not connected"); setText("water-level", "—");
    return;
  }
  const start = new Date(); start.setHours(0,0,0,0);
  const [{ data: users, error: userErr }, { data: transactions, error: txErr }, { data: dispensers, error: dispenserErr }] = await Promise.all([
    db.from("users").select("id"),
    db.from("transactions").select("id, user_id, water_amount_ml, transaction_type, additional_fee, status, created_at, users(full_name, student_id)").gte("created_at", start.toISOString()).order("created_at", { ascending: false }).limit(8),
    db.from("dispensers").select("*").order("updated_at", { ascending: false }).limit(1)
  ]);
  if (userErr || txErr || dispenserErr) {
    showError("Could not load data. Check your Supabase tables and Row Level Security policies.");
    console.error(userErr, txErr, dispenserErr); return;
  }
  const totalMl = (transactions || []).reduce((sum, t) => sum + Number(t.water_amount_ml || 0), 0);
  setText("total-water", formatLitres(totalMl));
  setText("total-users", (users || []).length.toLocaleString());
  const device = dispensers?.[0];
  if (device) {
    const level = Number(device.water_level_percent || 0);
    setText("dispenser-status", device.status || "Unknown");
    setText("water-level", `${level}%`);
    setText("tank-percent", `${level}%`);
    setText("tank-litres", `${Number(device.current_volume_l || 0).toLocaleString()} L`);
    setText("tank-capacity", `Capacity ${Number(device.capacity_l || 0).toLocaleString()} L`);
    setText("connection-status", device.status || "Unknown");
    setText("monitor-pill", device.status || "Unknown");
    $("tank-fill").style.height = `${Math.max(0, Math.min(level,100))}%`;
    $("level-progress").style.width = `${Math.max(0, Math.min(level,100))}%`;
  }
  const tbody = $("transaction-table");
  if (!transactions?.length) tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No transactions recorded today.</td></tr>`;
  else tbody.innerHTML = transactions.map(t => `<tr>
    <td>${escapeHtml(t.users?.full_name || "Unknown user")}</td>
    <td>${escapeHtml(t.users?.student_id || "—")}</td>
    <td>${Number(t.water_amount_ml || 0).toLocaleString()} ml</td>
    <td>${formatDate(t.created_at)}</td>
    <td><span class="status-badge ${t.status === "completed" ? "success" : "pending"}">${escapeHtml(t.status || "pending")}</span></td>
  </tr>`).join("");
  const activity = $("recent-transactions");
  activity.innerHTML = transactions?.length ? transactions.slice(0,4).map(t => `<div class="activity-item">
    <div class="activity-avatar">≋</div><div class="activity-info"><strong>${escapeHtml(t.users?.full_name || "Unknown user")}</strong><small>${formatDate(t.created_at)}</small></div>
    <strong class="activity-amount">${Number(t.water_amount_ml || 0).toLocaleString()} ml</strong>
  </div>`).join("") : `<div class="empty-state">No activity yet.</div>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}
loadDashboard();
if (db) db.channel("dashboard-updates").on("postgres_changes", { event: "*", schema: "public" }, loadDashboard).subscribe();
