import {NextResponse} from 'next/server';
export function GET(){return NextResponse.json({status:'ok',service:'barondoss-ai-operations',version:'1.0.0',mode:'demo',live:{openai:Boolean(process.env.LIVE_ACCESS_TOKEN&&process.env.OPENAI_API_KEY),anthropic:Boolean(process.env.LIVE_ACCESS_TOKEN&&process.env.ANTHROPIC_API_KEY)},persistence:'browser-local',at:new Date().toISOString()});}
