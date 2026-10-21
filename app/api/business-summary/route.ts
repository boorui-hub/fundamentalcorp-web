import {cms} from '@/lib/payload'
import {isSales} from '@/lib/access'
import {businessSummary} from '@/lib/business-summary'
export async function GET(req:Request){const p=await cms();const {user}=await p.auth({headers:req.headers});if(!isSales(user))return Response.json({error:'无销售业务权限'},{status:403});return Response.json(await businessSummary(p,user),{headers:{'Cache-Control':'private, no-store'}})}
