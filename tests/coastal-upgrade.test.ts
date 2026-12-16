import {it,expect} from "vitest";
import Database from "better-sqlite3";
import {drizzle} from "drizzle-orm/better-sqlite3";
import {migrate} from "drizzle-orm/better-sqlite3/migrator";
import {readFileSync} from "node:fs";
import {upgradeLegacy} from "../src/db/legacy";
it("preserves the earlier Command Center profile and contacts, rejecting unexpected changes",()=>{
 const db=new Database(":memory:");
 try{
 const sql=readFileSync("drizzle/0000_init.sql","utf8").split("CREATE TABLE `vault_notes`")[0].replaceAll("--> statement-breakpoint","").replace("'Vanessa Bukowski'","'Vanessa Smith'").replace("'SERHANT.'","'Compass'");
 db.exec(sql);
 db.exec("CREATE TABLE __drizzle_migrations(id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric);INSERT INTO __drizzle_migrations(hash,created_at) VALUES ('fixture',1788321757608); INSERT INTO contacts(id,first_name) VALUES ('c','Sample'); INSERT INTO settings(id,agent_name) VALUES ('st1','Existing'); CREATE TABLE unexpected(k text)");
 expect(()=>upgradeLegacy(db,"drizzle")).toThrow();db.exec("DROP TABLE unexpected");
 upgradeLegacy(db,"drizzle");migrate(drizzle(db),{migrationsFolder:"drizzle"});upgradeLegacy(db,"drizzle");
 expect(db.prepare("SELECT first_name FROM contacts").pluck().get()).toBe("Sample");
 expect(db.prepare("SELECT agent_name FROM settings").pluck().get()).toBe("Existing");
 expect(db.prepare("SELECT COUNT(*) FROM reviews").pluck().get()).toBe(0);
 expect(db.pragma("foreign_key_check")).toEqual([]);
 }finally{db.close()}
})