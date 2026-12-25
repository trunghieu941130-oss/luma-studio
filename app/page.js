'use client';
import { useEffect, useState } from 'react';

const examples = [
  'A cinematic portrait of a fictional adult character in a futuristic city at sunset, elegant fashion, tasteful editorial style',
  'A mysterious fantasy queen in an enchanted garden, flowing silk outfit, moonlight, painterly details',
  'A luxury fashion campaign with a fictional adult model, dramatic studio lighting, high-end magazine aesthetic',
];

export default function Home() {
  const [kind, setKind] = useState('image');
  const [prompt, setPrompt] = useState('A cinematic portrait of a fictional adult character in a futuristic city at sunset, elegant fashion, tasteful editorial style');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [output, setOutput] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem('luma-history') || '[]')); } catch {}
  }, []);

  async function generate() {
    setBusy(true); setError(''); setOutput(null); setStatus('Đang gửi yêu cầu đến AI…');
    try {
      const response = await fetch('/api/generate', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ kind, prompt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Không thể gửi yêu cầu.');
      setStatus('Đang chờ GPU xử lý…');
      let result = null;
      for (let i = 0; i < 180; i++) {
        await new Promise(r => setTimeout(r, 3000));
        const check = await fetch(`/api/status/${kind}/${data.request_id}`);
        const state = await check.json();
        if (!check.ok) throw new Error(state.error || 'Lỗi khi kiểm tra trạng thái.');
        if (state.status === 'COMPLETED') { result = state.result; break; }
        if (state.status === 'FAILED') throw new Error('Tác vụ AI thất bại. Hãy thử prompt khác.');
        setStatus(state.status === 'IN_PROGRESS' ? 'AI đang tạo nội dung…' : 'Đang ở hàng đợi…');
      }
      if (!result) throw new Error('Tác vụ mất quá nhiều thời gian. Vui lòng thử lại sau.');
      const url = kind === 'image' ? result.images?.[0]?.url : result.video?.url;
      if (!url) throw new Error('AI đã phản hồi nhưng không tìm thấy tệp kết quả.');
      setOutput({kind, url, prompt});
      setStatus('Hoàn tất!');
      const next = [{kind, url, prompt, date: new Date().toISOString()}, ...history].slice(0, 12);
      setHistory(next); localStorage.setItem('luma-history', JSON.stringify(next));
    } catch (e) { setError(e.message); setStatus(''); }
    finally { setBusy(false); }
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brandMark">✦</span> LUMA <span>STUDIO</span></a><div className="topRight"><span className="liveDot"/> AI CREATIVE WORKSPACE <a href="https://fal.ai" target="_blank" rel="noreferrer">Powered by fal ↗</a></div></header>
    <section className="hero"><div className="eyebrow">✦ YOUR IMAGINATION, RENDERED</div><h1>Make something<br/><em>extraordinary.</em></h1><p>Biến ý tưởng thành hình ảnh và video bằng AI. Mô tả khung cảnh bạn muốn tạo — Luma sẽ lo phần còn lại.</p></section>
    <section className="workspace">
      <div className="composer">
        <div className="sectionHead"><div><span className="step">01 / CREATE</span><h2>Studio sáng tạo</h2></div><span className="secure">● PRIVATE API KEY</span></div>
        <div className="tabs"><button className={kind==='image'?'active':''} onClick={()=>{setKind('image');setOutput(null);}} disabled={busy}>▧  Tạo hình ảnh</button><button className={kind==='video'?'active':''} onClick={()=>{setKind('video');setOutput(null);}} disabled={busy}>▷  Tạo video</button></div>
        <label className="fieldLabel" htmlFor="prompt">MÔ TẢ Ý TƯỞNG CỦA BẠN</label>
        <textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} maxLength={1200} placeholder="Mô tả chủ thể, bối cảnh, ánh sáng, phong cách…" disabled={busy}/>
        <div className="promptMeta"><span>✧ Hãy mô tả rõ chủ thể, góc máy và ánh sáng</span><span>{prompt.length}/1200</span></div>
        <div className="examples"><span>GỢI Ý</span>{examples.map((x,i)=><button key={i} onClick={()=>setPrompt(x)} disabled={busy}>Prompt {i+1}</button>)}</div>
        <div className="notice"><span>ⓘ</span><p>Chỉ tạo nội dung không khiêu dâm, với nhân vật hư cấu là người trưởng thành. Không tạo hình ảnh nhạy cảm của người thật, người chưa thành niên hoặc nội dung không có sự đồng thuận.</p></div>
        <button className="generate" onClick={generate} disabled={busy || !prompt.trim()}>{busy ? <><span className="spinner"/> ĐANG XỬ LÝ…</> : <>✦  GENERATE {kind==='image'?'IMAGE':'VIDEO'} <span>↗</span></>}</button>
        {status && <div className="status"> <span className="spinner small"/> {status}</div>}
        {error && <div className="error">{error}</div>}
        <div className="fineprint">Tác vụ sử dụng credit của nhà cung cấp AI. Chi phí phụ thuộc model và thời lượng đầu ra.</div>
      </div>
      <div className="preview">
        <div className="sectionHead"><div><span className="step">02 / PREVIEW</span><h2>Kết quả của bạn</h2></div><span className="format">{kind==='image'?'IMAGE / PNG':'VIDEO / MP4'}</span></div>
        <div className="canvas">{output ? output.kind==='image' ? <img src={output.url} alt="AI generated"/> : <video src={output.url} controls playsInline/> : <div className="empty"><div className="orbit"><span>✦</span></div><strong>Không gian sáng tạo đang chờ</strong><p>Kết quả AI sẽ xuất hiện ở đây sau khi hoàn tất.</p></div>}</div>
        {output && <div className="resultBar"><span>✦ GENERATION COMPLETE</span><a href={output.url} target="_blank" rel="noreferrer" download>Tải kết quả ↓</a></div>}
      </div>
    </section>
    <section className="history"><div className="sectionHead"><div><span className="step">03 / YOUR WORK</span><h2>Lịch sử gần đây</h2></div><span className="format">LƯU TRÊN TRÌNH DUYỆT NÀY</span></div>
      {history.length ? <div className="historyGrid">{history.map((item,i)=><a className="historyItem" key={i} href={item.url} target="_blank" rel="noreferrer">{item.kind==='image'?<img src={item.url} alt="Generated"/>:<div className="videoThumb">▷ VIDEO</div>}<span>{item.kind==='image'?'IMAGE':'VIDEO'} · {new Date(item.date).toLocaleString('vi-VN')}</span></a>)}</div> : <div className="historyEmpty">Chưa có tác phẩm nào. Tạo tác phẩm đầu tiên của bạn ở phía trên.</div>}
    </section>
    <footer><span>© 2026 LUMA STUDIO</span><span>Made for imagination · <a href="https://fal.ai/docs" target="_blank" rel="noreferrer">API docs</a></span></footer>
  </main>;
}
