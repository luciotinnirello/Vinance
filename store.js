// Guarda las acciones: en Firebase si hay URL, o en este dispositivo si no.
export function openStore(url) {
  url = url.trim().replace(/\/+$/, '');
  return url ? firebase(url) : local();
}

function local() {
  const K = 'vinance-acciones';
  let list = [], notify = () => {};
  try { list = JSON.parse(localStorage.getItem(K)) || []; } catch {}
  const save = next => { localStorage.setItem(K, JSON.stringify(next)); list = next; notify(list); };
  return {
    shared: false,
    watch(cb) { notify = cb; cb(list); },
    async add(a) { save([...list, { ...a, id: crypto.randomUUID(), at: Date.now() }]); },
    async remove(id) { save(list.filter(a => a.id !== id)); },
  };
}

function firebase(url) {
  // "pases" lleva la clave del grupo; las reglas la comparan y nadie puede leerla.
  async function patch(body) {
    const r = await fetch(url + '/.json?print=silent', { method: 'PATCH', body: JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { denied: r.status === 401 || r.status === 403 });
  }
  return {
    shared: true,
    watch(cb) {
      let data = {};
      const emit = () => cb(Object.entries(data).filter(([, a]) => a && typeof a === 'object').map(([id, a]) => ({ ...a, id })));
      const put = (path, v) => {
        const [id, field] = path.split('/').filter(Boolean);
        if (!id) data = v || {};
        else if (field) data[id] = { ...data[id], [field]: v };
        else if (v === null) delete data[id];
        else data[id] = v;
      };
      const open = () => {
        const es = new EventSource(url + '/acciones.json');
        es.addEventListener('put', e => { const m = JSON.parse(e.data); put(m.path, m.data); emit(); });
        es.addEventListener('patch', e => {
          const m = JSON.parse(e.data);
          for (const k in m.data) put(m.path + '/' + k, m.data[k]);
          emit();
        });
        es.onerror = () => { if (es.readyState === 2) setTimeout(open, 5000); };
      };
      open();
    },
    add(a, key) {
      const id = crypto.randomUUID();
      return patch({ ['acciones/' + id]: { ...a, at: { '.sv': 'timestamp' } }, ['pases/' + id]: key });
    },
    remove(id, key) { return patch({ ['acciones/' + id]: null, ['pases/' + id]: key + ':borrar' }); },
  };
}
