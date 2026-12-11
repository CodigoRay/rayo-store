import { NextResponse } from "next/server";
import { asTrimmedString, isValidEmail } from "@/lib/format";
import { isSupabaseConfigured, supabaseRequest } from "@/lib/supabase";
export async function POST(request:Request){
 try{
  if(!isSupabaseConfigured())return NextResponse.json({error:"El formulario de retoma está preparado, pero falta configurar la base de datos."},{status:503});
  const body=await request.json() as Record<string,unknown>;
  const consent=body.consent===true;const name=asTrimmedString(body.name,100);const email=asTrimmedString(body.email,160).toLowerCase();const phone=asTrimmedString(body.phone,24);const city=asTrimmedString(body.city,100);const brand=asTrimmedString(body.brand,60);const model=asTrimmedString(body.model,100);const storage=asTrimmedString(body.storage,60);const condition=asTrimmedString(body.condition,20);const notes=asTrimmedString(body.notes,1000);
  if(!consent||name.length<3||!isValidEmail(email)||phone.length<7||city.length<2||brand.length<2||model.length<2||!["excellent","good","fair","damaged"].includes(condition))return NextResponse.json({error:"Revisa los datos de contacto y del dispositivo."},{status:400});
  await supabaseRequest("trade_in_requests",{method:"POST",body:JSON.stringify({customer_name:name,email,phone,city,device_brand:brand,device_model:model,device_storage:storage,device_condition:condition,notes,consent:true}),prefer:"return=minimal"});
  return NextResponse.json({ok:true},{status:201});
 }catch(error){console.error("Trade-in request error",error);return NextResponse.json({error:"No se pudo guardar la solicitud. Inténtalo más tarde."},{status:500});}
}
