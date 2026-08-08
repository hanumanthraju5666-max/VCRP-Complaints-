const form = document.getElementById("complaintForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  message.textContent = "Submitting...";
  message.className = "message";

  const { error } = await supabaseClient.from("Complaints").insert({
    "Name": document.getElementById("reporter").value.trim(),
    "Reported player": document.getElementById("reported").value.trim(),
    "Category": document.getElementById("category").value,
    "Incident Date": document.getElementById("incidentTime").value,
    "Details": document.getElementById("details").value.trim(),
    "Evidence link": document.getElementById("evidence").value.trim() || null
  });

  if (error) {
    console.error(error);
    message.textContent = `Could not submit complaint: ${error.message}`;
    message.className = "message error";
    return;
  }

  form.reset();
  message.textContent = "Complaint submitted successfully.";
  message.className = "message success";
});