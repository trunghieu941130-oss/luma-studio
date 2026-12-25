import { NextResponse } from 'next/server';

const MODELS = { image:'fal-ai/flux/schnell', video:'alibaba/wan-3.0/text-to-video' };

export async function GET(_request, {params}) {
  const key = process.env.FAL_KEY;
  if (!key) return NextResponse.json({error:'Thiếu FAL_KEY.'},{status:503});
  const {kind, requestId} = await params;
  const model = MODELS[kind];
  if (!model || !/^[a-zA-Z0-9-]+$/.test(requestId)) return NextResponse.json({error:'Yêu cầu không hợp lệ.'},{status:400});
  const base = `https://queue.fal.run/${model}/requests/${requestId}`;
  try {
    const statusResponse = await fetch(`${base}/status`, {headers:{Authorization:`Key ${key}`},cache:'no-store'});
    const statusData = await statusResponse.json();
    if (!statusResponse.ok) return NextResponse.json({error:'Không thể kiểm tra trạng thái tác vụ.'},{status:statusResponse.status});
    if (statusData.status !== 'COMPLETED') return NextResponse.json({status:statusData.status});
    const resultResponse = await fetch(base, {headers:{Authorization:`Key ${key}`},cache:'no-store'});
    const result = await resultResponse.json();
    if (!resultResponse.ok) return NextResponse.json({error:'Không thể lấy kết quả.'},{status:resultResponse.status});
    return NextResponse.json({status:'COMPLETED',result});
  } catch {
    return NextResponse.json({error:'Lỗi kết nối nhà cung cấp AI.'},{status:502});
  }
}
