import {createRepository} from './mysql.js';
import {createApi} from './api.js';
const repo=createRepository({host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER||'petconnect',password:process.env.DB_PASSWORD||'petconnect_dev',database:process.env.DB_NAME||'petconnect'});
for(let attempt=1;;attempt++){try{await repo.init(process.env.DEMO_SEED!=='false');break}catch(e){if(attempt>=30)throw e;console.log('Aguardando MySQL:',attempt);await new Promise(r=>setTimeout(r,2000));}}
const server=createApi(repo);server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('PetConnect API disponível'));
