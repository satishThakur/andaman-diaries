import { getDb } from "../../../db";
import { expenseAudit } from "../../../db/schema";
import { desc } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const rows=await getDb().select().from(expenseAudit).orderBy(desc(expenseAudit.id));
    return Response.json(rows.map(({beforeJson,afterJson,...row})=>({...row,before:beforeJson?JSON.parse(beforeJson):null,after:afterJson?JSON.parse(afterJson):null})),{headers:{"Cache-Control":"no-store"}});
  } catch {
    return Response.json({error:"Could not load audit history."},{status:500,headers:{"Cache-Control":"no-store"}});
  }
}
