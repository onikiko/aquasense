const db = window.aquaSupabase;
const tbody = document.getElementById("transactions-table");
let allTransactions = [];
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c])); }
function formatDate(value) { return value ? new Date(value).toLocaleString("en-GB", { dateStyle:"medium", timeStyle:"short" }) : "—"; }
function render(list) {
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No transactions found.</td></tr>`; return; }
  tbody.innerHTML = list.map(t => `<tr>
    <td><strong>${escapeHtml(t.users?.full_name || "Unknown user")}</strong></td>
    <td>${escapeHtml(t.users?.student_id || "—")}</td>
    <td>${Number(t.water_amount_ml || 0).toLocaleString()} ml</td>
    <td>Rp ${Number(t.additional_fee || 0).toLocaleString("id-ID")}</td>
    <td>${formatDate(t.created_at)}</td>
    <td><span class="status-badge ${t.status === "completed" ? "success" : "pending"}">${escapeHtml(t.status || "pending")}</span></td>
  </tr>`).join("");
}
async function loadTransactions() {
  if (!db) { tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Connect Supabase in js/config.js first.</td></tr>`; return; }
  const { data, error } = await db.from("transactions").select("*, users(full_name, student_id)").order("created_at", { ascending:false }).limit(500);
  if (error) { tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Unable to load transactions. Check database setup.</td></tr>`; console.error(error); return; }
  allTransactions = data || [];
  const today = new Date(); today.setHours(0,0,0,0);
  const todayRows = allTransactions.filter(t => new Date(t.created_at) >= today);
  document.getElementById("today-count").textContent = todayRows.length;
  document.getElementById("today-volume").textContent = `${(todayRows.reduce((sum,t) => sum + Number(t.water_amount_ml || 0),0)/1000).toLocaleString("en-US",{maximumFractionDigits:2})} L`;
  render(allTransactions);
}
document.getElementById("transaction-search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  render(allTransactions.filter(t => `${t.users?.full_name || ""} ${t.users?.student_id || ""}`.toLowerCase().includes(q)));
});
loadTransactions();
if (db) db.channel("transaction-updates").on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, loadTransactions).subscribe();
