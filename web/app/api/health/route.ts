import { NextResponse } from "next/server";
import { getServerConfig } from "@/server/env";

export async function GET(){
    const config = getServerConfig();
    return NextResponse.json({
        ok:true,
        service: "susuvault-backend",
        network: config.stellarNetwork,
        timestamp: new Date().toISOString(),
    })
}