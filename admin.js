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
    .from("Complaints")
    .select("*")
    .order("Created at", { ascending: false });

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
  const box = document.getElementById("complaints");

  const filtered = complaints.filter(c =>
    !search ||
    `${c["Name"]} ${c["Reported player"]} ${c["Category"]} ${c["Details"]}`
      .toLowerCase().includes(search)
  );

  if (!filtered.length) {
    box.innerHTML = `<section class="card"><p class="muted">No complaints found.</p></section>`;
    return;
  }

  box.innerHTML = filtered.map(c => `
    <article class="card complaint">
      <div class="complaint-head">
        <div><span class="id">#${escapeHtml(c.id)}</span>
        <h2>${escapeHtml(c["Reported player"])}</h2></div>
        <span class="status">Submitted</span>
      </div>
      <div class="meta">
        <span><b>Reporter:</b> ${escapeHtml(c["Name"])}</span>
        <span><b>Category:</b> ${escapeHtml(c["Category"])}</span>
        <span><b>Incident:</b> ${escapeHtml(c["Incident Date"])}</span>
      </div>
      <p>${escapeHtml(c["Details"])}</p>
      ${c["Evidence link"] ? `<p><a class="link" href="${safeUrl(c["Evidence link"])}" target="_blank" rel="noopener">Open evidence</a></p>` : ""}
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

function safeUrl(value) {
  try {
    const u = new URL(value);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "#";
  } catch { return "#"; }
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("refresh").addEventListener("click", loadComplaints);
document.getElementById("logout").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  location.href = "login.html";
});

loadComplaints();