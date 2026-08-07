let complaints = [];

async function requireAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    location.href = "login.html";
    return null;
  }
  return session;
}

async function loadComplaints() {
  const session = await requireAuth();
  if (!session) return;

  const { data, error } = await supabaseClient
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    document.getElementById("dashboardMessage").textContent =
      "You are not authorised to view complaints.";
    document.getElementById("dashboardMessage").className = "message error";
    return;
  }

  complaints = data || [];
  render();
}

function render() {
  const search = document.getElementById("search").value.toLowerCase();
  const status = document.getElementById("statusFilter").value;
  const box = document.getElementById("complaints");

  const filtered = complaints.filter(c => {
    const matchesSearch =
      !search ||
      `${c.reporter_name} ${c.reported_player} ${c.category} ${c.details}`
        .toLowerCase().includes(search);
    const matchesStatus = status === "ALL" || c.status === status;
    return matchesSearch && matchesStatus;
  });

  if (!filtered.length) {
    box.innerHTML = `<section class="card"><p class="muted">No complaints found.</p></section>`;
    return;
  }

  box.innerHTML = filtered.map(c => `
    <article class="card complaint">
      <div class="complaint-head">
        <div>
          <span class="id">#${escapeHtml(c.id)}</span>
          <h2>${escapeHtml(c.reported_player)}</h2>
        </div>
        <span class="status">${escapeHtml(c.status)}</span>
      </div>

      <div class="meta">
        <span><b>Reporter:</b> ${escapeHtml(c.reporter_name)}</span>
        <span><b>Category:</b> ${escapeHtml(c.category)}</span>
        <span><b>Incident:</b> ${escapeHtml(c.incident_time || "Not provided")}</span>
      </div>

      <p>${escapeHtml(c.details)}</p>

      ${c.evidence_url ? `<p><a class="link" href="${safeUrl(c.evidence_url)}" target="_blank" rel="noopener">Open evidence</a></p>` : ""}

      <div class="review">
        <select data-status="${c.id}">
          ${["Pending","Under Review","Resolved","Rejected"].map(s =>
            `<option ${s === c.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <input data-action="${c.id}" value="${escapeAttr(c.action_taken || "")}" placeholder="Action / decision">
        <button class="button save" data-id="${c.id}">Save Review</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".save").forEach(btn => {
    btn.addEventListener("click", () => saveReview(btn.dataset.id));
  });
}

async function saveReview(id) {
  const status = document.querySelector(`[data-status="${id}"]`).value;
  const action = document.querySelector(`[data-action="${id}"]`).value.trim();

  const { data: { user } } = await supabaseClient.auth.getUser();

  const { error } = await supabaseClient
    .from("complaints")
    .update({
      status,
      action_taken: action,
      reviewed_by: user?.email || "Authorised Admin",
      reviewed_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) {
    alert("Could not save review. Check admin permissions.");
    return;
  }

  await loadComplaints();
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function safeUrl(value) {
  try {
    const u = new URL(value);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "#";
  } catch {
    return "#";
  }
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("statusFilter").addEventListener("change", render);
document.getElementById("refresh").addEventListener("click", loadComplaints);
document.getElementById("logout").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  location.href = "login.html";
});

loadComplaints();