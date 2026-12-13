import { useState, useEffect } from 'react';
import './App.css';

const DEFAULT_HTML = `<h1>Welcome to the WebCode PlayVault!</h1>\n<p>Edit the code to see live changes.</p>\n<button id="btn">Click Me</button>`;
const DEFAULT_CSS = `body { font-family: system-ui, sans-serif; padding: 20px; color: #222; }\nbutton { padding: 8px 16px; cursor: pointer; background: #2563eb; color: white; border: none; border-radius: 6px; }`;
const DEFAULT_JS = `document.getElementById('btn').addEventListener('click', () => {\n  alert('It works offline!');\n});`;

export default function App() {
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState(DEFAULT_JS);
  const [title, setTitle] = useState('');
  const [archives, setArchives] = useState(() => {
    const saved = localStorage.getItem('codevault_archives');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('webcode_playvault_archives', JSON.stringify(archives));
  }, [archives]);

  // Clear all editors without restarting/reloading the app
  const handleClearAll = () => {
    setHtml('');
    setCss('');
    setJs('');
    setTitle('');
  };

  // Archive current creation
  const handleArchive = (e) => {
    e.preventDefault();
    if (!html.trim() && !css.trim() && !js.trim()) return;

    const newEntry = {
      id: Date.now(),
      title: title.trim() || `Creation #${archives.length + 1}`,
      date: new Date().toLocaleDateString(),
      html,
      css,
      js,
    };

    setArchives([newEntry, ...archives]);
    setTitle('');
  };

  // Load an archived creation back into the playground
  const handleLoad = (item) => {
    setHtml(item.html);
    setCss(item.css);
    setJs(item.js);
    setTitle(item.title);
  };

  const handleDeleteArchive = (id) => {
    setArchives(archives.filter((item) => item.id !== id));
  };

  // Compile HTML, CSS, and JS for the sandboxed iframe
  const srcDoc = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>${css}</style>
      </head>
      <body>
        ${html}
        <script>${js}<\/script>
      </body>
    </html>
  `;

  return (
    <div className="app-container">
      <header className="topbar">
        <div className="brand">WebCode-PlayVault PWA</div>
        <form onSubmit={handleArchive} className="controls">
          <input
            type="text"
            placeholder="Creation name..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" className="btn-save">Archive</button>
          <button type="button" onClick={handleClearAll} className="btn-clear">
            Clear All
          </button>
        </form>
      </header>

      <main className="workspace">
        {/* Code Editors Section */}
        <section className="editors">
          <div className="editor-box">
            <label>HTML</label>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              placeholder="Write HTML here..."
              spellCheck="false"
            />
          </div>
          <div className="editor-box">
            <label>CSS</label>
            <textarea
              value={css}
              onChange={(e) => setCss(e.target.value)}
              placeholder="Write CSS here..."
              spellCheck="false"
            />
          </div>
          <div className="editor-box">
            <label>JavaScript</label>
            <textarea
              value={js}
              onChange={(e) => setJs(e.target.value)}
              placeholder="Write JS here..."
              spellCheck="false"
            />
          </div>
        </section>

        {/* Live Output & Archive Sidebar */}
        <section className="output-and-vault">
          <div className="preview-box">
            <label>Live Preview</label>
            <iframe
              srcDoc={srcDoc}
              title="Live Output"
              sandbox="allow-scripts"
              frameBorder="0"
            />
          </div>

          <aside className="vault-box">
            <h3>Archived Creations ({archives.length})</h3>
            {archives.length === 0 ? (
              <p className="empty-msg">No archived code yet.</p>
            ) : (
              <ul className="archive-list">
                {archives.map((item) => (
                  <li key={item.id} className="archive-item">
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.date}</small>
                    </div>
                    <div className="archive-actions">
                      <button onClick={() => handleLoad(item)}>Load</button>
                      <button
                        className="btn-del"
                        onClick={() => handleDeleteArchive(item.id)}
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
