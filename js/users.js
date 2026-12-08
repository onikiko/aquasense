const db = window.aquaSupabase;
const tbody = document.getElementById("users-table");
let allUsers = [];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
}
function renderUsers(list) {
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No student records found.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(user => {
    const used = Number(user.daily_usage_ml || 0);
    const quota = Number(user.daily_quota_ml || 700);
    const remaining = Math.max(0, quota - used);
    const registered = user.face_registration_status === "registered";
    return `<tr>
      <td><strong>${escapeHtml(user.full_name)}</strong></td>
      <td>${escapeHtml(user.student_id)}</td>
      <td><span class="status-badge ${registered ? "success" : "pending"}">${registered ? "Registered" : "Pending"}</span></td>
      <td>${used.toLocaleString()} ml</td><td>${remaining.toLocaleString()} ml</td>
    </tr>`;
  }).join("");
}
async function loadUsers() {
  if (!db) { tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Connect Supabase in js/config.js first.</td></tr>`; return; }
  const { data, error } = await db.from("users").select("*").order("full_name");
  if (error) { tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Unable to load users. Check database setup and access policies.</td></tr>`; console.error(error); return; }
  allUsers = data || [];
  document.getElementById("user-count").textContent = allUsers.length;
  document.getElementById("registered-count").textContent = allUsers.filter(u => u.face_registration_status === "registered").length;
  document.getElementById("pending-count").textContent = allUsers.filter(u => u.face_registration_status !== "registered").length;
  renderUsers(allUsers);
}
document.getElementById("user-search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  renderUsers(allUsers.filter(u => `${u.full_name} ${u.student_id}`.toLowerCase().includes(q)));
});
loadUsers();
if (db) db.channel("users-updates").on("postgres_changes", { event: "*", schema: "public", table: "users" }, loadUsers).subscribe();
