// 1) Create a Supabase project and paste its Project URL and anon/public key below.
// These are public browser credentials. NEVER put a service_role key in this file.
const SUPABASE_URL = "https://hnbqfqrdtnjqvulozybl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhuYnFmcXJkdG5qcXZ1bG96eWJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNTg4MjMsImV4cCI6MjExMTYzNDgyM30.s9eoEgsGzt9mmQpd14cJmNvZ6EZEhreLorp6xEjmBfA";
const STORAGE_BUCKET = "project-media";

let db = null;
if (window.supabase && SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_")) {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

const grid = document.getElementById("projectGrid");
let allProjects = [];

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => document.getElementById("mainNav").classList.remove("open")));

// Change this to your WhatsApp number, including country code, without + or spaces.
const WHATSAPP_NUMBER = "+919645725759";
document.getElementById("whatsappLink").href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Prime Fit, I would like to enquire about your interior installation services.")}`;

function safeText(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

async function loadProjects() {
  if (!db) {
    grid.innerHTML = '<div class="empty-state">Connect your Supabase project to display your live project gallery. Follow the SETUP guide included with this website.</div>';
    return;
  }
  const { data, error } = await db.from("projects").select("*").eq("published", true).order("created_at", {ascending:false});
  if (error) {
    console.error(error);
    grid.innerHTML = '<div class="empty-state">Projects could not be loaded. Please check the Supabase setup.</div>';
    return;
  }
  allProjects = data || [];
  renderProjects("All");
}

function renderProjects(category) {
  const projects = category === "All" ? allProjects : allProjects.filter(p => p.category === category);
  if (!projects.length) {
    grid.innerHTML = '<div class="empty-state">No projects in this category yet. New work will be added soon.</div>';
    return;
  }
  grid.innerHTML = projects.map(p => {
    const first = (p.media_urls || [])[0];
    const isVideo = first && /\.(mp4|webm|mov)(\?|$)/i.test(first);
    const preview = first ? (isVideo
      ? `<video src="${safeText(first)}" muted playsinline></video>`
      : `<img src="${safeText(first)}" alt="${safeText(p.title)}" loading="lazy">`)
      : `<div class="empty-state">No media</div>`;
    return `<article class="project-card" data-id="${safeText(p.id)}">${preview}<div class="project-meta"><small>${safeText(p.category || "Project")}</small><h3>${safeText(p.title)}</h3></div></article>`;
  }).join("");
  grid.querySelectorAll(".project-card").forEach(card => card.addEventListener("click", () => openProject(card.dataset.id)));
}

document.getElementById("filters").addEventListener("click", e => {
  const button = e.target.closest("button[data-category]");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  renderProjects(button.dataset.category);
});

function openProject(id) {
  const p = allProjects.find(x => x.id === id);
  if (!p) return;
  const media = (p.media_urls || []).map(url => /\.(mp4|webm|mov)(\?|$)/i.test(url)
    ? `<video src="${safeText(url)}" controls playsinline></video>`
    : `<img src="${safeText(url)}" alt="${safeText(p.title)}">`).join("");
  document.getElementById("dialogContent").innerHTML =
    `<p class="eyebrow dark">${safeText(p.category || "PROJECT")}</p><h2>${safeText(p.title)}</h2><p class="dialog-description">${safeText(p.description || "")}</p><div class="dialog-media">${media}</div>`;
  document.getElementById("projectDialog").showModal();
}
document.getElementById("dialogClose").addEventListener("click", () => document.getElementById("projectDialog").close());
document.getElementById("projectDialog").addEventListener("click", e => { if (e.target.id === "projectDialog") e.target.close(); });

loadProjects();
