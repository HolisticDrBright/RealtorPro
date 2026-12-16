import Database from "better-sqlite3";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import path from "node:path";

const oldTime=1788321757608;
export function upgradeLegacy(db: Database.Database,folder:string){
 if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='__drizzle_migrations'").get())return;
 const rows=db.prepare("SELECT created_at FROM __drizzle_migrations").all() as {created_at:number}[];
 if(rows.length!==1||Number(rows[0].created_at)!==oldTime)return;
 const sql=readFileSync(path.join(folder,"0000_init.sql"),"utf8");
 const sections=sql.split("--> statement-breakpoint");
 const split=sections.findIndex(s=>s.trim().startsWith("CREATE TABLE `vault_notes`"));
 if(split<1)throw Error("Unexpected initial migration");
 const reference=new Database(":memory:");
 const schema=(connection:Database.Database)=>JSON.stringify(connection.prepare("SELECT name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' AND name!='__drizzle_migrations' ORDER BY name").all()).replace(/\\r/g,"");
 let expected:string;
 try{
 reference.exec(sections.slice(0,split).join("\n").replace("'Vanessa Bukowski'","'Vanessa Smith'").replace("'SERHANT.'","'Compass'"));
 expected=schema(reference);
 }finally{reference.close()}
 db.transaction(()=>{
 if(schema(db)!==expected||db.pragma("integrity_check",{simple:true})!=="ok"||(db.pragma("foreign_key_check") as unknown[]).length)throw Error("Unrecognized legacy schema or integrity issue");
 db.exec(sections.slice(split).join("\n"));
 db.prepare("INSERT INTO __drizzle_migrations(hash,created_at) VALUES (?,?)").run(createHash("sha256").update(sql).digest("hex"),1788367765929);
 }).immediate();
}