import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {documents,agents} from '../lib/seed';
import {readTool,retrieve} from '../lib/engine';
const server=new McpServer({name:'barondoss-enterprise-sandbox',version:'1.0.0'});
server.registerTool('search_knowledge',{description:'Retrieve fictional, approved sandbox policies using lexical retrieval. Read-only.',inputSchema:{query:z.string().min(1).max(2000)},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},async({query})=>({content:[{type:'text',text:JSON.stringify(retrieve(query,documents))}]}));
server.registerTool('list_incidents',{description:'Read synthetic support and incident ticket fixtures.',inputSchema:{},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},async()=>({content:[{type:'text',text:JSON.stringify(readTool(agents[0]))}]}));
server.registerTool('list_inventory',{description:'Read synthetic inventory fixtures. Never executes a purchase.',inputSchema:{},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},async()=>({content:[{type:'text',text:JSON.stringify(readTool(agents[2]))}]}));
async function main(){await server.connect(new StdioServerTransport());}
main().catch(()=>{console.error('MCP server failed to start');process.exit(1)});
