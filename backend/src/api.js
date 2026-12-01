import {createServer} from 'node:http';
import {HttpError,registration,publicUser,email,password,verifyPassword,token,digest,uuid,petInput,applicationInput,reviewInput,assertRole} from './domain.js';
async function body(req){if(!String(req.headers['content-type']||'').includes('application/json'))throw new HttpError(415,'Envie JSON.');let data='';for await(const chunk of req){data+=chunk;if(Buffer.byteLength(data)>32768)throw new HttpError(413,'Requisição muito grande.');}try{const obj=JSON.parse(data);if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error();return obj}catch{throw new HttpError(400,'JSON inválido.')}}
export function createApi(repo){return createServer(async(req,res)=>{
 const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));};
 try{
 const path=new URL(req.url,'http://localhost').pathname.replace(/\/$/,'');const method=req.method;const match=path.match(/^\/api\/(pets|favorites|applications)\/([a-zA-Z0-9-]+)$/);const bearer=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];const user=bearer?await repo.userByToken(digest(bearer)):null;
 if(path==='/api/health'&&method==='GET')return send(200,{status:'ok'});
 if(path==='/api/register'&&method==='POST'){const u=await repo.createUser(registration(await body(req)));return send(201,publicUser(u));}
 if(path==='/api/login'&&method==='POST'){const b=await body(req);const u=await repo.userByEmail(email(b.email));if(!u||!verifyPassword(password(b.password),u.password_hash))throw new HttpError(401,'E-mail ou senha incorretos.');const t=token();await repo.session(digest(t),u.id);return send(200,{token:t,user:publicUser(u)});}
 if(path==='/api/logout'&&method==='POST'){if(bearer)await repo.logout(digest(bearer));return send(200,{ok:true});}
 if(path==='/api/me'&&method==='GET'){if(!user)throw new HttpError(401,'Sessão expirada.');return send(200,publicUser(user));}
 if(path==='/api/pets'&&method==='GET')return send(200,await repo.listPets());
 if(match?.[1]==='pets'&&method==='GET'){const p=await repo.getPet(match[2]);if(!p)throw new HttpError(404,'Animal não encontrado.');return send(200,p);}
 if(path==='/api/ngo/pets'&&method==='GET'){assertRole(user,'ngo');return send(200,await repo.orgPets(user.id));}
 if(path==='/api/pets'&&method==='POST'){assertRole(user,'ngo');return send(201,await repo.addPet({id:uuid(),org_id:user.id,...petInput(await body(req))}));}
 if(match?.[1]==='pets'&&method==='PUT'){assertRole(user,'ngo');return send(200,await repo.editPet(match[2],user.id,petInput(await body(req))));}
 if(path==='/api/favorites'&&method==='GET'){assertRole(user,'adopter');return send(200,await repo.favorites(user.id));}
 if(match?.[1]==='favorites'&&['PUT','DELETE'].includes(method)){assertRole(user,'adopter');await repo.favorite(user.id,match[2],method==='PUT');return send(200,{ok:true});}
 if(path==='/api/applications'&&method==='GET'){if(!user)throw new HttpError(401,'Entre na sua conta.');return send(200,await repo.applications(user.id,user.role));}
 if(path==='/api/applications'&&method==='POST'){assertRole(user,'adopter');const b=await body(req);if(typeof b.pet_id!=='string')throw new HttpError(400,'Animal inválido.');return send(201,await repo.apply({id:uuid(),pet_id:b.pet_id,user_id:user.id,...applicationInput(b),status:'Pendente'}));}
 if(match?.[1]==='applications'&&method==='PATCH'){assertRole(user,'ngo');return send(200,await repo.review(match[2],user.id,reviewInput(await body(req))));}
 throw new HttpError(404,'Rota não encontrada.');
 }catch(e){if(!e.status)console.error(e);return send(e.status||500,{message:e.status?e.message:'Falha interna. Tente novamente.'});}
 });}
