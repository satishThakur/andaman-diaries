import { getDb } from "../../../db";
import { expenses } from "../../../db/schema";
import { desc } from "drizzle-orm";
export const dynamic = "force-dynamic";
const response = (data: unknown, status=200) => Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function GET() {
 try { return response(await getDb().select().from(expenses).orderBy(desc(expenses.createdAt))); }
 catch { return response({error:"Could not load expenses. Try again."},500); }
}
const closed=()=>response({error:"Trip expenses are closed. Ask Vikram to add any late expense in ChatGPT."},403);
export async function POST(){return closed();}
export async function PUT(){return closed();}
export async function DELETE(){return closed();}
