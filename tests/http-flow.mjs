import { checkLocalInquiries, loopback } from "./studio-http.mjs";

await checkLocalInquiries(loopback(process.argv[2]));
