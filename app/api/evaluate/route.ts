import {NextResponse} from 'next/server';
import {demoRun,grade,validateRun} from '@/lib/engine';
import {evalCases,agents} from '@/lib/seed';
export async function POST(req:Request){try{const raw=await req.text();if(raw.length>350000)return NextResponse.json({error:'Request too large'},{status:413});const body=JSON.parse(raw);const results=evalCases.map(c=>{const agent=agents.find(a=>a.id===c.agentId)!;const validated=validateRun({query:c.query,agent,docs:body.docs});return grade(c,demoRun(c.query,agent,validated.docs))});return NextResponse.json({results,at:new Date().toISOString()});}catch{return NextResponse.json({error:'Evaluation failed: invalid knowledge base.'},{status:400});}}
