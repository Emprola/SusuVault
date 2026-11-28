import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export async function GET(){
    try{
        const userCount = await prisma.user.count();
        return NextResponse.json({
            ok:true,
            database:"connected",
            users: userCount
        });
    } catch(error){
        console.error("Database health check faild:",error);
        return NextResponse.json(
            {ok: false,database:"error"},
            {status:500}
        );
    }
}