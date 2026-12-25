import { NextResponse } from 'next/server';

const MODELS = {
  image: 'fal-ai/flux/schnell',
  video: 'alibaba/wan-3.0/text-to-video',
};

// Basic guardrail for this starter: fictional adult subjects and non-explicit creative work only.
const blocked = [
  /\b(child|children|kid|kids|teen|teenager|underage|minor|schoolgirl|schoolboy)\b/i,
  /\b(non[- ]?consensual|revenge porn|deepfake|upskirt|偷拍)\b/i,
  /\b(nude|nudity|porn|pornographic|explicit sex|sexual intercourse|genitals|裸|裸体|色情)\b/i,
];

export async function POST(request) {
  const key = process.env.FAL_KEY;
  if (!key) return NextResponse.json({error:'Máy chủ chưa cấu hình FAL_KEY. Hãy thêm API key trong Environment Variables.'},{status:503});
  try {
    const {kind, prompt} = await request.json();
    if (!['image','video'].includes(kind)) return NextResponse.json({error:'Loại tác vụ không hợp lệ.'},{status:400});
    if (typeof prompt !== 'string' || prompt.trim().length < 5 || prompt.length > 1200) return NextResponse.json({error:'Prompt phải có từ 5 đến 1200 ký tự.'},{status:400});
    if (blocked.some(pattern => pattern.test(prompt))) return NextResponse.json({error:'Prompt bị từ chối: ứng dụng chỉ hỗ trợ tác phẩm không khiêu dâm, nhân vật hư cấu trưởng thành và nội dung có sự đồng thuận.'},{status:400});
    const model = MODELS[kind];
    const response = await fetch(`https://queue.fal.run/${model}`, {
      method:'POST',
      headers:{Authorization:`Key ${key}`,'Content-Type':'application/json'},
      body:JSON.stringify({prompt:prompt.trim()}),
      cache:'no-store',
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({error:data.detail || data.message || 'Nhà cung cấp AI từ chối yêu cầu.'},{status:response.status});
    if (!data.request_id) return NextResponse.json({error:'Không nhận được mã tác vụ từ nhà cung cấp AI.'},{status:502});
    return NextResponse.json({request_id:data.request_id});
  } catch (error) {
    return NextResponse.json({error:'Không thể gửi tác vụ AI. Vui lòng thử lại.'},{status:500});
  }
}
