import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:8080/api';
const stamp=Date.now();
async function call(path,method='GET',data,token){const res=await fetch(base+path,{method,headers:{...(data?{'content-type':'application/json'}:{}),...(token?{authorization:`Bearer ${token}`}:{})},...(data?{body:JSON.stringify(data)}:{})});const result=await res.json();return [res.status,result]}
const check=async(path,method,data,token,expected=200)=>{const [status,result]=await call(path,method,data,token);assert.equal(status,expected,`${method} ${path}: ${JSON.stringify(result)}`);return result};
try{
await check('/health','GET');
async function create(role){let data={name:`Teste ${role} ${stamp}`,email:`${role}${stamp}@petconnect.test`,password:'Teste123!',role,city:'Brasília'};await check('/register','POST',data,undefined,201);return (await check('/login','POST',{email:data.email,password:data.password})).token}
const adopter=await create('adopter'),ngo=await create('ngo');
const pet=await check('/pets','POST',{name:`Pet teste ${stamp}`,species:'Gato',sex:'Fêmea',age:'1 ano',size:'Pequeno',region:'Guará',health:'Vacinada',description:'Animal fictício de teste de integração.',status:'Disponível'},ngo,201);
await check('/favorites/'+pet.id,'PUT',undefined,adopter);assert.ok((await check('/favorites','GET',undefined,adopter)).some(p=>p.id===pet.id));
const input={pet_id:pet.id,housing:'Casa',experience:'Experiência com gatos',message:'Tenho disponibilidade e espaço adequado.'};
const application=await check('/applications','POST',input,adopter,201);await check('/applications','POST',input,adopter,409);await check('/applications/'+application.id,'PATCH',{status:'Aprovada'},adopter,403);await check('/applications/'+application.id,'PATCH',{status:'Aprovada',feedback:'Entrevista agendada.'},ngo);
assert.equal((await check('/pets/'+pet.id,'GET')).status,'Em adoção');assert.equal((await check('/applications','GET',undefined,adopter)).find(a=>a.id===application.id)?.status,'Aprovada');assert.ok(!(await check('/pets','GET')).some(p=>p.id===pet.id));await check('/logout','POST',undefined,adopter);await check('/me','GET',undefined,adopter,401);
console.log('PASSOU: integração real de API, banco, autenticação, favoritos e adoção. Dados fictícios de teste criados.');
}catch(e){console.error('FALHOU:',e.message);process.exitCode=1;}
