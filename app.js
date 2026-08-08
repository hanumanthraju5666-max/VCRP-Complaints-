const form = document.getElementById("complaintForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  message.textContent = "Submitting...";
  message.className = "message";

  const complaint = {
    reporter_name: document.getElementById("reporter").value.trim(),
    reported_player: document.getElementById("reported").value.trim(),
    category: document.getElementById("category").value,
    incident_time: document.getElementById("incidentTime").value,
    details: document.getElementById("details").value.trim(),
    evidence_url: document.getElementById("evidence").value.trim() || null
  };

  const { error } = await supabaseClient
    .from("Complaints")
    .insert(complaint);

  if (error) {
    console.error(error);
    message.textContent = "Could not submit complaint: " + error.message;
    message.className = "message error";
    return;
  }

  form.reset();
  message.textContent = "Complaint submitted successfully!";
  message.className = "message success";
});
