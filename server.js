// server.js (CRUD ultra básico en un solo archivo)
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// "Base de datos" en memoria
let notes = [
  { id: 1, title: 'Bienvenido', content: 'Esta es tu primera nota.' }
];
let nextId = 2;

// ---------- FRONTEND ultra simple ----------
app.get('/', (req, res) => {
  res.send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>CRUD Básico</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body { font-family: system-ui, Arial; max-width: 900px; margin: 2rem auto; padding: 0 1rem; }
    form { display: grid; grid-template-columns: 1fr 2fr auto; gap: .5rem; margin-bottom: 1rem; }
    input, textarea, button { padding: .5rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: .5rem; }
    tr:hover { background: #fafafa; }
    .muted { color: #666; font-size: .9rem; margin: .25rem 0 1rem; }
    .actions { display:flex; gap:.25rem; }
  </style>
</head>
<body>
  <h1>CRUD Básico (Notas)</h1>
  <p class="muted">Datos en memoria (se borran al reiniciar el servidor).</p>

  <form id="form">
    <input id="title" placeholder="Título" required />
    <textarea id="content" placeholder="Contenido" rows="1" required></textarea>
    <button>Guardar</button>
  </form>

  <table>
    <thead><tr><th>ID</th><th>Título</th><th>Contenido</th><th>Acciones</th></tr></thead>
    <tbody id="tbody"></tbody>
  </table>

  <script>
    const API = '/api/notes';
    const tbody = document.getElementById('tbody');
    const form = document.getElementById('form');
    const title = document.getElementById('title');
    const content = document.getElementById('content');

    async function listar() {
      const res = await fetch(API);
      const data = await res.json();
      let rows = '';
      data.forEach(n => {
        rows += '<tr>'
          + '<td>' + n.id + '</td>'
          + '<td>' + n.title + '</td>'
          + '<td>' + n.content + '</td>'
          + '<td class="actions">'
          +   '<button onclick="editar(' + n.id + ', \\'' + encodeURIComponent(n.title) + '\\', \\'' + encodeURIComponent(n.content) + '\\')">Editar</button>'
          +   '<button onclick="eliminar(' + n.id + ')">Eliminar</button>'
          + '</td>'
          + '</tr>';
      });
      tbody.innerHTML = rows;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = { title: title.value.trim(), content: content.value.trim() };
      if (!body.title || !body.content) return;
      await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      form.reset();
      listar();
    });

    async function editar(id, t, c) {
      const nuevoTitulo = prompt('Nuevo título:', decodeURIComponent(t));
      if (nuevoTitulo === null) return;
      const nuevoContenido = prompt('Nuevo contenido:', decodeURIComponent(c));
      if (nuevoContenido === null) return;
      await fetch(API + '/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: nuevoTitulo, content: nuevoContenido })
      });
      listar();
    }

    async function eliminar(id) {
      if (!confirm('¿Eliminar nota?')) return;
      await fetch(API + '/' + id, { method: 'DELETE' });
      listar();
    }

    // Exponer funciones al scope global
    window.editar = editar;
    window.eliminar = eliminar;

    listar();
  </script>
</body>
</html>`);
});

// ---------- API REST ----------
app.get('/api/notes', (req, res) => {
  res.json(notes);
});

app.get('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const note = notes.find(n => n.id === id);
  if (!note) return res.status(404).json({ message: 'No encontrada' });
  res.json(note);
});

app.post('/api/notes', (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) return res.status(400).json({ message: 'title y content son obligatorios' });
  const note = { id: nextId++, title, content };
  notes.push(note);
  res.status(201).json(note);
});

app.put('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, content } = req.body || {};
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) return res.status(404).json({ message: 'No encontrada' });
  if (title !== undefined) notes[idx].title = title;
  if (content !== undefined) notes[idx].content = content;
  res.json(notes[idx]);
});

app.delete('/api/notes/:id', (req, res) => {
  const id = Number(req.params.id);
  const exists = notes.some(n => n.id === id);
  if (!exists) return res.status(404).json({ message: 'No encontrada' });
  notes = notes.filter(n => n.id !== id);
  res.status(204).send();
});

// Arrancar servidor
app.listen(PORT, () => console.log('Servidor en http://localhost:' + PORT));
