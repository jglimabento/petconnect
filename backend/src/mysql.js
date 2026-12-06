import mysql from 'mysql2/promise';
import {demoUsers,demoPets} from './seed.js';
import {HttpError} from './domain.js';
export function createRepository(config){
 const pool=mysql.createPool({...config,connectionLimit:10,charset:'utf8mb4',timezone:'Z'});
 const q=async(sql,args=[])=>{const [rows]=await pool.execute(sql,args);return rows};
 const first=async(sql,args)=> (await q(sql,args))[0]??null;
 const insert=async(table,obj)=>{const keys=Object.keys(obj);await q(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,Object.values(obj));return obj};
 const appSelect=`SELECT a.*,p.name AS pet_name,p.org_id,u.name AS applicant_name FROM applications a JOIN pets p ON p.id=a.pet_id JOIN users u ON u.id=a.user_id`;
 const petSelect=`SELECT p.*,u.name AS org_name FROM pets p JOIN users u ON u.id=p.org_id`;
 const repo={
 async init(seed=true){await q('SELECT 1');if(seed){for(const u of demoUsers())await q('INSERT IGNORE INTO users (id,name,email,password_hash,role,city) VALUES (?,?,?,?,?,?)',[u.id,u.name,u.email,u.password_hash,u.role,u.city]);for(const p of demoPets()){const keys=Object.keys(p);await q(`INSERT IGNORE INTO pets (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,Object.values(p));}}},
 close:()=>pool.end(),
 userByEmail:email=>first('SELECT * FROM users WHERE email=?',[email]),
 userByToken:hash=>first('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP()',[hash]),
 async createUser(u){try{return await insert('users',u)}catch(e){if(e.code==='ER_DUP_ENTRY')throw new HttpError(409,'E-mail já cadastrado.');throw e}},
 async session(hash,id){await q('DELETE FROM sessions WHERE expires_at<=UTC_TIMESTAMP()');await q('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 12 HOUR))',[hash,id]);},
 logout:hash=>q('DELETE FROM sessions WHERE token_hash=?',[hash]),
 listPets:()=>q(`${petSelect} WHERE p.status='Disponível' ORDER BY p.name`),
 getPet:id=>first(`${petSelect} WHERE p.id=?`,[id]),
 orgPets:id=>q(`${petSelect} WHERE p.org_id=? ORDER BY p.name`,[id]),
 async addPet(p){await insert('pets',p);return repo.getPet(p.id)},
 async editPet(id,org,p){
  const c=await pool.getConnection();
  try{
   await c.beginTransaction();
   const [[animal]]=await c.execute('SELECT id FROM pets WHERE id=? AND org_id=? FOR UPDATE',[id,org]);
   if(!animal)throw new HttpError(404,'Animal não encontrado.');
   if(p.status==='Disponível'){
    const [[approved]]=await c.execute("SELECT id FROM applications WHERE pet_id=? AND status='Aprovada' LIMIT 1",[id]);
    if(approved)throw new HttpError(409,'Animal com candidatura aprovada não pode voltar ao catálogo.');
   }
   const keys=Object.keys(p);
   await c.execute(`UPDATE pets SET ${keys.map(k=>`${k}=?`).join(',')} WHERE id=? AND org_id=?`,[...Object.values(p),id,org]);
   await c.commit();
  }catch(e){await c.rollback();throw e}finally{c.release()}
  return repo.getPet(id);
 },
 favorites:id=>q(`SELECT p.*,u.name AS org_name FROM favorites f JOIN pets p ON p.id=f.pet_id JOIN users u ON u.id=p.org_id WHERE f.user_id=? ORDER BY p.name`,[id]),
 async favorite(id,pid,on){if(on){if(!await repo.getPet(pid))throw new HttpError(404,'Animal não encontrado.');await q('INSERT IGNORE INTO favorites(user_id,pet_id) VALUES (?,?)',[id,pid]);}else await q('DELETE FROM favorites WHERE user_id=? AND pet_id=?',[id,pid]);},
 applications:(id,role)=>q(`${appSelect} WHERE ${role==='ngo'?'p.org_id':'a.user_id'}=? ORDER BY a.created_at DESC`,[id]),
 async apply(a){const c=await pool.getConnection();try{await c.beginTransaction();const [[p]]=await c.execute('SELECT status FROM pets WHERE id=? FOR UPDATE',[a.pet_id]);if(!p)throw new HttpError(404,'Animal não encontrado.');if(p.status!=='Disponível')throw new HttpError(409,'Animal indisponível.');const keys=Object.keys(a);await c.execute(`INSERT INTO applications (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,Object.values(a));await c.commit();return a;}catch(e){await c.rollback();if(e.code==='ER_DUP_ENTRY')throw new HttpError(409,'Você já enviou uma candidatura para este animal.');throw e;}finally{c.release()}},
 async review(id,org,input){const c=await pool.getConnection();try{await c.beginTransaction();const [[a]]=await c.execute('SELECT a.*,p.org_id,p.status AS pet_status FROM applications a JOIN pets p ON p.id=a.pet_id WHERE a.id=? AND p.org_id=? FOR UPDATE',[id,org]);if(!a)throw new HttpError(404,'Candidatura não encontrada.');if(['Aprovada','Rejeitada'].includes(a.status))throw new HttpError(409,'Candidatura já finalizada.');if(input.status==='Aprovada'){if(a.pet_status!=='Disponível')throw new HttpError(409,'Animal já indisponível.');await c.execute("UPDATE pets SET status='Em adoção' WHERE id=?",[a.pet_id]);await c.execute("UPDATE applications SET status='Rejeitada',feedback='Animal encaminhado para outra candidatura.' WHERE pet_id=? AND id<>? AND status IN ('Pendente','Em análise')",[a.pet_id,id]);}await c.execute('UPDATE applications SET status=?,feedback=? WHERE id=?',[input.status,input.feedback,id]);await c.commit();return {id,...input};}catch(e){await c.rollback();throw e}finally{c.release()}}
 };return repo;
}
