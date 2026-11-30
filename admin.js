// Use the SAME Supabase URL and anon/public key as in script.js.
const SUPABASE_URL = "https://hnbqfqrdtnjqvulozybl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhuYnFmcXJkdG5qcXZ1bG96eWJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTg4MjMsImV4cCI6MjExMTYzNDgyM30.s9eoEgsGzt9mmQpd14cJmNvZ6EZEhreLorp6xEjmBfA";
const STORAGE_BUCKET = "project-media";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");
const loginMessage = document.getElementById("loginMessage");
const formMessage = document.getElementById("formMessage");
const form = document.getElementById("projectForm");

function say(el, msg) { el.textContent = msg; }
function cleanFileName(name) { return name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-"); }

async function checkSession() {
  const { data: { session } } = await db.auth.getSession();
  if (session) await showDashboard(); else showLogin();
}
function showLogin() { loginPanel.classList.remove("hidden"); dashboard.classList.add("hidden"); }
async function showDashboard() {
  loginPanel.classList.add("hidden"); dashboard.classList.remove("hidden");
  await loadAdminProjects();
}
document.getElementById("loginButton").addEventListener("click", async () => {
  say(loginMessage, "Signing in…");
  const { error } = await db.auth.signInWithPassword({
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  });
  if (error) return say(loginMessage, error.message);
  say(loginMessage, "Signed in.");
  await showDashboard();
});
document.getElementById("logoutButton").addEventListener("click", async () => {
  await db.auth.signOut(); showLogin();
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const button = document.getElementById("publishButton");
  const files = Array.from(document.getElementById("media").files || []);
  if (!files.length) return say(formMessage, "Please select at least one image or video.");
  button.disabled = true;
  say(formMessage, "Uploading files… please keep this page open.");
  const uploadedUrls = [];
  try {
    for (const file of files) {
      const path = `${crypto.randomUUID()}-${cleanFileName(file.name)}`;
      const { error: uploadError } = await db.storage.from(STORAGE_BUCKET).upload(path, file, {
        cacheControl: "3600", upsert: false, contentType: file.type
      });
      if (uploadError) throw uploadError;
      const { data } = db.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      uploadedUrls.push(data.publicUrl);
    }
    say(formMessage, "Saving project details…");
    const { error } = await db.from("projects").insert({
      title: document.getElementById("title").value.trim(),
      category: document.getElementById("category").value,
      description: document.getElementById("description").value.trim(),
      media_urls: uploadedUrls,
      published: document.getElementById("published").checked
    });
    if (error) throw error;
    form.reset();
    document.getElementById("published").checked = true;
    say(formMessage, "Project uploaded successfully. It is now available in the website gallery.");
    await loadAdminProjects();
  } catch (err) {
    console.error(err);
    say(formMessage, `Upload failed: ${err.message || err}. Check your Supabase setup and storage limits.`);
  } finally {
    button.disabled = false;
  }
});

async function loadAdminProjects() {
  const target = document.getElementById("adminProjects");
  target.textContent = "Loading projects…";
  const { data, error } = await db.from("projects").select("id,title,category,published,created_at").order("created_at", {ascending:false});
  if (error) { target.textContent = error.message; return; }
  if (!data.length) { target.textContent = "No projects added yet."; return; }
  target.innerHTML = data.map(p => `<div class="admin-item"><div><strong>${escapeHtml(p.title)}</strong><small>${escapeHtml(p.category)} · ${p.published ? "Published" : "Draft"}</small></div><button data-delete="${p.id}">Delete</button></div>`).join("");
  target.querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", () => deleteProject(btn.dataset.delete)));
}
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

async function deleteProject(id) {
  if (!confirm("Delete this project from the website? (Uploaded media files may remain in storage.)")) return;
  const { error } = await db.from("projects").delete().eq("id", id);
  if (error) alert(error.message); else await loadAdminProjects();
}
checkSession();
