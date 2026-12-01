import {randomBytes, scryptSync, timingSafeEqual, createHash, randomUUID} from 'node:crypto';
export const uuid=()=>randomUUID();
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const token=()=>randomBytes(32).toString('hex');
export function hashPassword(value){const salt=randomBytes(16).toString('hex');return `${salt}:${scryptSync(value,salt,64).toString('hex')}`;}
export function verifyPassword(value,hash){try{const [salt,hex]=hash.split(':');const a=Buffer.from(hex,'hex');const b=scryptSync(value,salt,64);return a.length===b.length&&timingSafeEqual(a,b);}catch{return false;}}
export class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
export function required(v,label,min=1,max=120){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw new HttpError(400,`${label}: informe entre ${min} e ${max} caracteres.`);return v.trim();}
export function one(v,values,label){if(!values.includes(v))throw new HttpError(400,`${label} inválido.`);return v;}
export function email(v){v=required(v,'E-mail',3,190).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw new HttpError(400,'E-mail inválido.');return v;}
export function password(v){if(typeof v!=='string'||v.length<8||v.length>128)throw new HttpError(400,'A senha deve ter de 8 a 128 caracteres.');return v;}
export function registration(b){return {id:uuid(),name:required(b.name,'Nome',3),email:email(b.email),password_hash:hashPassword(password(b.password)),role:one(b.role,['adopter','ngo'],'Perfil'),city:required(b.city,'Cidade',2,100)};}
export const publicUser=({id,name,email,role,city})=>({id,name,email,role,city});
export function petInput(b){return {name:required(b.name,'Nome',2,80),species:one(b.species,['Cachorro','Gato','Outro'],'Espécie'),sex:one(b.sex,['Macho','Fêmea'],'Sexo'),age:required(b.age,'Idade',1,40),size:one(b.size,['Pequeno','Médio','Grande'],'Porte'),region:required(b.region,'Região',2,100),health:required(b.health,'Saúde',2,255),description:required(b.description,'Descrição',5,2000),status:one(b.status??'Disponível',['Disponível','Em adoção','Adotado'],'Status'),color:'#f0e9fa',fur:'#a36d42'};}
export function applicationInput(b){return {housing:required(b.housing,'Moradia',2,120),experience:required(b.experience,'Experiência',2,255),message:required(b.message,'Motivação',10,2000)};}
export function reviewInput(b){return {status:one(b.status,['Em análise','Aprovada','Rejeitada'],'Decisão'),feedback:typeof b.feedback==='string'?b.feedback.trim().slice(0,500):''};}
export function assertRole(u,role){if(!u)throw new HttpError(401,'Entre na sua conta.');if(u.role!==role)throw new HttpError(403,'Perfil sem permissão para esta ação.');}
