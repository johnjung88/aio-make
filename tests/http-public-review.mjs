import { checkStudioHttp, loopback } from "./studio-http.mjs";

await checkStudioHttp(loopback(process.argv[2]));
