const {execSync}=require("child_process");
const u=new URL(process.env.DATABASE_URL);u.searchParams.set("schema","prueba");
const env={...process.env,DATABASE_URL:u.toString()};
for(const c of ["prisma generate","prisma db push --skip-generate --accept-data-loss","tsx prisma/seed.ts","next build"])execSync("npx "+c,{stdio:"inherit",env});
