const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
// In Kubernetes this is the backend Service name: http://flask-backend:5000
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

app.use(express.urlencoded({ extended: true }));

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function page(message = "", type = "", name = "", email = "") {
  const box = message ? `<p class="msg ${type}">${escapeHtml(message)}</p>` : "";
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Student Form</title>
  <style>
    body { font-family: Arial, sans-serif; background: #eef2f7; }
    .card { width: 380px; margin: 60px auto; background: #fff; padding: 25px 30px;
            border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
    h2 { margin-top: 0; color: #326ce5; }
    label { display: block; margin-top: 12px; font-weight: bold; }
    input { width: 100%; padding: 8px; margin-top: 5px; box-sizing: border-box; }
    button { margin-top: 18px; width: 100%; padding: 10px; background: #326ce5;
             color: #fff; border: none; border-radius: 4px; font-size: 15px; cursor: pointer; }
    .msg { padding: 10px; border-radius: 4px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    small { color: #777; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Student Form</h2>
    ${box}
    <form method="POST" action="/submit">
      <label>Name</label>
      <input type="text" name="name" value="${escapeHtml(name)}">
      <label>Email</label>
      <input type="text" name="email" value="${escapeHtml(email)}">
      <button type="submit">Submit</button>
    </form>
    <p><small>Frontend: Express (Kubernetes pod) &rarr; Backend: Flask &rarr; MongoDB Atlas</small></p>
  </div>
</body>
</html>`;
}

app.get("/", (req, res) => {
  res.send(page());
});

app.post("/submit", async (req, res) => {
  const name = req.body.name || "";
  const email = req.body.email || "";
  try {
    const response = await fetch(`${BACKEND_URL}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ name, email }),
    });
    const data = await response.json();
    if (response.ok) {
      res.send(page(data.message, "success"));
    } else {
      // show the error on the same page and keep the typed values
      res.send(page(data.message, "error", name, email));
    }
  } catch (err) {
    res.send(page(`Could not reach the backend: ${err.message}`, "error", name, email));
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Frontend running on port ${PORT}, backend URL: ${BACKEND_URL}`);
});
