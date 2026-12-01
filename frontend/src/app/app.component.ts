import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
type Role='adopter'|'ngo';
interface User {id:string; name:string;email:string;role:Role;city:string}
interface Pet {id:string;org_id:string;org_name:string;name:string;species:string;sex:string;age:string;size:string;region:string;health:string;description:string;status:string;color:string;fur:string}
interface Application {id:string;pet_id:string;pet_name:string;applicant_name:string;housing:string;experience:string;message:string;status:string;feedback:string;created_at:string}
@Component({selector:'app-root',standalone:true,imports:[CommonModule,FormsModule],templateUrl:'./app.component.html'})
export class AppComponent implements OnInit {
 page='home'; user:User|null=null; pets:Pet[]=[]; favorites:Pet[]=[]; orgPets:Pet[]=[]; applications:Application[]=[]; selected:Pet|null=null; selectedApp:Application|null=null; busy=false; error=''; toast=''; toastTimer:any;
 private token='';
 search=''; species=''; size=''; region=''; sex='';
 loginForm={email:'',password:''}; registerForm={name:'',email:'',password:'',city:'Brasília',role:'adopter'};
 applyForm={housing:'',experience:'',message:''}; petForm=this.blankPet(); reviewForm={status:'Em análise',feedback:''}; editingId='';
 blankPet(){return {name:'',species:'Cachorro',sex:'Fêmea',age:'',size:'Médio',region:'',health:'',description:'',status:'Disponível'};}
 get regions(){return [...new Set(this.pets.map(p=>p.region))].sort()}
 get filtered(){let q=this.search.trim().toLocaleLowerCase('pt-BR');return this.pets.filter(p=>(!q||`${p.name} ${p.species} ${p.region} ${p.description}`.toLocaleLowerCase('pt-BR').includes(q))&&(!this.species||p.species===this.species)&&(!this.size||p.size===this.size)&&(!this.region||p.region===this.region)&&(!this.sex||p.sex===this.sex))}
 get existing(){return this.applications.some(a=>a.pet_id===this.selected?.id)}
 get pending(){return this.applications.filter(a=>['Pendente','Em análise'].includes(a.status)).length}
 get approved(){return this.applications.filter(a=>a.status==='Aprovada').length}
 get availableCount(){return this.orgPets.filter(p=>p.status==='Disponível').length}
 async ngOnInit(){try{this.token=sessionStorage.getItem('pc_session')||'';}catch{}if(this.token){try{this.user=await this.api<User>('/me')}catch{this.clearSession()}}await this.go('home')}
 private clearSession(){this.token='';this.user=null;this.favorites=[];this.applications=[];this.orgPets=[];try{sessionStorage.removeItem('pc_session')}catch{}}
 private async api<T>(url:string,method='GET',data?:unknown):Promise<T>{const r=await fetch('/api'+url,{method,headers:{...(data!==undefined?{'Content-Type':'application/json'}:{}),...(this.token?{Authorization:`Bearer ${this.token}`}:{})},...(data!==undefined?{body:JSON.stringify(data)}:{})});const result=await r.json();if(!r.ok)throw new Error(result.message||'Não foi possível concluir a operação.');return result as T}
 private message(e:unknown){return e instanceof Error?e.message:'Falha inesperada.'}
 notify(message:string){this.toast=message;clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>this.toast='',3500)}
 async task(fn:()=>Promise<void>){if(this.busy)return;this.busy=true;this.error='';try{await fn()}catch(e){this.error=this.message(e);this.notify(this.error)}finally{this.busy=false}}
 async refresh(){this.pets=await this.api<Pet[]>('/pets');if(this.user?.role==='adopter'){[this.favorites,this.applications]=await Promise.all([this.api<Pet[]>('/favorites'),this.api<Application[]>('/applications')])}else if(this.user?.role==='ngo'){[this.orgPets,this.applications]=await Promise.all([this.api<Pet[]>('/ngo/pets'),this.api<Application[]>('/applications')])}}
 private show(page:string){this.page=page;this.error='';window.scrollTo(0,0)}
 async go(page:string){const adopter=['favorites','applications','apply'];const ngo=['dashboard','manage','petform','review','reviewone'];if((adopter.includes(page)&&this.user?.role!=='adopter')||(ngo.includes(page)&&this.user?.role!=='ngo'))page='login';this.show(page);if(['home','catalog','favorites','applications','dashboard','manage','review'].includes(page))await this.task(()=>this.refresh())}
 clearFilters(){this.search=this.species=this.size=this.region=this.sex=''}
 isFav(p:Pet){return this.favorites.some(f=>f.id===p.id)}
 async favorite(p:Pet){if(!this.user){await this.go('login');return}if(this.user.role!=='adopter'){this.notify('Favoritos estão disponíveis para adotantes.');return}await this.task(async()=>{await this.api('/favorites/'+p.id,this.isFav(p)?'DELETE':'PUT');this.favorites=await this.api<Pet[]>('/favorites');this.notify(this.isFav(p)?'Animal adicionado aos favoritos.':'Animal removido dos favoritos.')})}
 async detail(p:Pet){await this.task(async()=>{this.selected=await this.api<Pet>('/pets/'+p.id);if(this.user?.role==='adopter')this.applications=await this.api<Application[]>('/applications');this.show('detail')})}
 async signin(demo?:Role){if(demo)this.loginForm={email:demo==='ngo'?'ong@petconnect.demo':'adotante@petconnect.demo',password:'Demo123!'};await this.task(async()=>{const r=await this.api<{token:string;user:User}>('/login','POST',this.loginForm);this.token=r.token;this.user=r.user;try{sessionStorage.setItem('pc_session',r.token)}catch{}this.loginForm={email:'',password:''};this.show(this.user.role==='ngo'?'dashboard':'home');await this.refresh();this.notify('Bem-vindo(a), '+this.user.name+'!')})}
 async signup(){await this.task(async()=>{await this.api('/register','POST',this.registerForm);this.loginForm={email:this.registerForm.email,password:''};this.registerForm={name:'',email:'',password:'',city:'Brasília',role:'adopter'};this.show('login');this.notify('Conta criada. Entre com sua senha.')})}
 async logout(){await this.task(async()=>{try{await this.api('/logout','POST')}finally{this.clearSession();this.show('home')}await this.refresh();this.notify('Sessão encerrada.')})}
 async openApply(){if(this.user?.role!=='adopter'){await this.go('login');return}if(!this.selected||this.existing||this.selected.status!=='Disponível')return;this.applyForm={housing:'',experience:'',message:''};this.show('apply')}
 async submitApply(){if(!this.selected)return;await this.task(async()=>{await this.api('/applications','POST',{pet_id:this.selected!.id,...this.applyForm});this.show('applications');await this.refresh();this.notify('Candidatura enviada com sucesso!')})}
 edit(p?:Pet){if(this.user?.role!=='ngo')return;this.editingId=p?.id||'';this.petForm=p?{name:p.name,species:p.species,sex:p.sex,age:p.age,size:p.size,region:p.region,health:p.health,description:p.description,status:p.status}:this.blankPet();this.show('petform')}
 async savePet(){await this.task(async()=>{await this.api('/pets'+(this.editingId?'/'+this.editingId:''),this.editingId?'PUT':'POST',this.petForm);this.show('manage');await this.refresh();this.notify('Animal salvo com sucesso.')})}
 review(a:Application){if(this.user?.role!=='ngo')return;this.selectedApp=a;this.reviewForm={status:'Em análise',feedback:a.feedback||''};this.show('reviewone')}
 async submitReview(){if(!this.selectedApp)return;await this.task(async()=>{await this.api('/applications/'+this.selectedApp!.id,'PATCH',this.reviewForm);this.show('review');await this.refresh();this.notify('Candidatura atualizada.')})}
 animal(p:Pet){return p.species==='Gato'?'🐱':p.species==='Cachorro'?'🐶':'🐾'}
 date(s:string){return s?new Date(s).toLocaleDateString('pt-BR'):'—'}
}
