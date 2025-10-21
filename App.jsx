import React, { useState } from 'react';

export default function App() {
  const [tool, setTool] = useState('enhance-image');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [subOutput, setSubOutput] = useState(null);
  const [style, setStyle] = useState('default');
  const [quality, setQuality] = useState('medium');
  const [previewSrc, setPreviewSrc] = useState(null);
  const [progressText, setProgressText] = useState('');

  function handleFile(e) {
    const f = e.target.files[0];
    setFile(f);
    setResultUrl('');
    setSubOutput(null);
    if (f && f.type.startsWith('image/')) {
      setPreviewSrc(URL.createObjectURL(f));
    } else if (f && f.type.startsWith('video/')) {
      setPreviewSrc(URL.createObjectURL(f));
    } else {
      setPreviewSrc(null);
    }
  }

  async function submit() {
    if (!file) return alert('Please upload a file first.');
    setLoading(true);
    setProgressText('Uploading file...');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('style', style);
    fd.append('quality', quality);

    let endpoint = '/api/enhance-image';
    if (tool === 'enhance-image') endpoint = '/api/enhance-image';
    if (tool === 'enhance-video') endpoint = '/api/enhance-video';
    if (tool === 'remove-bg-image') endpoint = '/api/remove-bg-image';
    if (tool === 'remove-bg-video') endpoint = '/api/remove-bg-video';
    if (tool === 'subtitles') endpoint = '/api/generate-subtitles';

    setProgressText('Uploading file to backend...');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Server error');
      }
      setProgressText('Processing...');
      const j = await res.json();
      if (tool === 'subtitles') {
        setSubOutput(j);
      } else {
        setResultUrl(j.url);
      }
      setProgressText('Done');
    } catch (err) {
      console.error(err);
      alert('Error: ' + (err.message || 'Unknown'));
      setProgressText('Error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: 'Inter, system-ui, Arial', padding: 20 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', background: '#fff', padding: 20, borderRadius: 10, boxShadow: '0 6px 18px rgba(0,0,0,0.08)' }}>
        <h1 style={{ fontSize: 22 }}>AI Tools Studio — Image & Video Tools</h1>
        <p style={{ color: '#666' }}>Upload a file and pick a tool. This frontend calls backend endpoints (see backend/).</p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {['enhance-image','enhance-video','remove-bg-image','remove-bg-video','subtitles'].map(t=>(
            <button key={t} onClick={()=>setTool(t)} style={{ padding: 10, borderRadius: 8, border: tool===t ? '2px solid #2563eb' : '1px solid #ddd', background: tool===t ? '#eff6ff' : '#fff' }}>{t}</button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <input type="file" onChange={handleFile} />
          <select value={style} onChange={(e)=>setStyle(e.target.value)}>
            <option value="default">Default</option>
            <option value="cinematic">Cinematic</option>
            <option value="minimal">Minimal</option>
          </select>
          <select value={quality} onChange={(e)=>setQuality(e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button onClick={submit} disabled={loading} style={{ marginLeft: 'auto', padding: '10px 14px', background: '#2563eb', color: '#fff', borderRadius: 8 }}>
            {loading ? 'Processing...' : 'Run'}
          </button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ color: '#666', marginBottom: 6 }}>Preview</div>
          <div style={{ minHeight: 180, border: '1px dashed #ddd', borderRadius: 8, padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {previewSrc ? (file && file.type.startsWith('image/') ? <img src={previewSrc} alt="preview" style={{ maxHeight: 160 }} /> : <video src={previewSrc} controls style={{ maxHeight: 160 }} />) : <div style={{ color: '#bbb' }}>No file selected</div>}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ color: '#666', marginBottom: 6 }}>Progress</div>
          <div style={{ padding: 10, borderRadius: 6, background: '#fafafa' }}>{progressText || 'Idle'}</div>
        </div>

        <div>
          <div style={{ color: '#666', marginBottom: 6 }}>Result</div>
          <div style={{ padding: 10, border: '1px solid #eee', borderRadius: 8 }}>
            {resultUrl && (<div><div style={{ fontWeight: 600, marginBottom: 8 }}>Processed file</div>{resultUrl.endsWith('.mp4') || resultUrl.endsWith('.webm') ? <video src={resultUrl} controls style={{ maxWidth: '100%', maxHeight: 360 }} /> : <img src={resultUrl} alt="result" style={{ maxWidth: '100%', maxHeight: 360 }} />}<div style={{ marginTop: 8 }}><a href={resultUrl} target="_blank" rel="noreferrer">Open / Download</a></div></div>)}
            {subOutput && (<div><div style={{ fontWeight: 600 }}>Subtitles</div><div style={{ marginBottom: 8 }}><a href={'data:text/plain;charset=utf-8,' + encodeURIComponent(subOutput.srt)} download="subs.srt">Download .srt</a> &nbsp; <a href={'data:text/vtt;charset=utf-8,' + encodeURIComponent(subOutput.vtt)} download="subs.vtt">Download .vtt</a></div><div style={{ padding: 10, borderRadius: 6, background: '#f7f7f7' }} dangerouslySetInnerHTML={{ __html: subOutput.styledHtml }} /></div>)}
            {!resultUrl && !subOutput && <div style={{ color: '#bbb' }}>No result yet. Run a tool to see output here.</div>}
          </div>
        </div>

      </div>
    </div>
  );
}
