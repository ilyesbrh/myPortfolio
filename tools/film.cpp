#include<bits/stdc++.h>
using namespace std;
extern "C" size_t WebPEncodeRGBA(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
struct V{
 float x,y,z;
 V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return{x-a.x,y-a.y,z-a.z};}
 V operator*(float a)const{return{x*a,y*a,z*a};}
 float dot(V a){return x*a.x+y*a.y+z*a.z;}
 V norm(){return *this*(1/sqrtf(max(1.e-10f,dot(*this))));}
 V rot(float a,float b,float c){
 float Y=y*cosf(a)-z*sinf(a),Z=z*cosf(a)+y*sinf(a),X=x*cosf(b)+Z*sinf(b);
 return {X*cosf(c)-Y*sinf(c),Y*cosf(c)+X*sinf(c),Z*cosf(b)-x*sinf(b)};}
 float &operator[](int i){return (&x)[i];}
};
float sat(float v){return clamp(v,0.f,1.f);}
float smooth(float a,float b,float v){float t=sat((v-a)/(b-a));return t*t*(3-2*t);}
float sq(float a){return a*a;}
const int W=900,N=W*2;
V berry{104,6,56},gold{255,175,10},white{248,223,187},glass{15,4,19},black{29,1,16},pink{182,31,96};
struct P{V p,n;};
struct Scene{
 vector<float> depth=vector<float>(N*N,-100);
 vector<unsigned char> data=vector<unsigned char>(N*N*4);
 float yaw,pitch,roll,scale,t;
 V color;int mat;
 V light(V n,V p){
 if(mat==2)return color;
 float d=max(0.f,n.dot({-.42,.78,.46})), rim=1-sat(n.z);
 V r=n*(2*n.z)-V{0,0,1};
 float spec=powf(max(0.f,r.dot({-.52,.67,.53})),22);
 float strip=smooth(.1,0,abs(r.x+.73f+.07f*p.y)) *smooth(-.3,.32,r.y);
 float edge=smooth(.25,0,abs(r.y-.83f+.08f*r.x))*smooth(-.9,.05,r.x);
 float glow=powf(rim,3);
 float s=spec*.86+strip*.6+edge*.58+glow*.53;
 float a=.44+.66*d+.13*n.y+.13*sat(p.y*.38+.6)+.14*sin(5*r.y+1.9*r.x+p.y*.55);
 if(mat==1)return color*(.68+.46*d+.11*n.y)+V{66,87,100}*s;
 if(mat==3)return color+V{45,43,59}*(sq(sat(.69+.19*p.y-.36*p.x))*.44+1.6*s);
 return color*a+V{255,179,211}*s+V{121,11,53}*(sq(sat(r.x))*.54+glow*.7);
 }
 void tri(P a,P b,P c){
 V u=b.p-a.p,v=c.p-a.p;
 float det=u.x*v.y-u.y*v.x;if(abs(det)<.001)return;
 int x0=max(0,int(min({a.p.x,b.p.x,c.p.x}))),x1=min(N-1,int(max({a.p.x,b.p.x,c.p.x})));
 int y0=max(0,int(min({a.p.y,b.p.y,c.p.y}))),y1=min(N-1,int(max({a.p.y,b.p.y,c.p.y})));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
 float X=x+.5-a.p.x,Y=y+.5-a.p.y,f=(X*v.y-Y*v.x)/det,g=(Y*u.x-X*u.y)/det,h=1-f-g;
 if(min({f,g,h})<-.00001)continue;
 int i=y*N+x;float z=a.p.z+f*u.z+g*v.z;
 if(z<=depth[i])continue;
 V n=(a.n*h+b.n*f+c.n*g).norm(); if(n.z<-.15)continue;
 depth[i]=z;V col=light(n,{(x-N*.5f)/scale,(N*.5f-y)/scale,z});
 for(int j=0;j<3;j++)data[4*i+j]=clamp(col[j],0.f,255.f);
 data[4*i+3]=255;
 }}
 void box(V center,V size,float radius,V col,int m=0,V rot={},int k=4,bool local=true){
 mat=m;color=col;V dim=size*.5;radius=min({radius,dim.x,dim.y,dim.z});
 auto trans=[&](V a){return local?a.rot(pitch,0,0).rot(0,yaw,0).rot(.28,0,roll):a;};
 for(int axis=0;axis<3;axis++)for(int sign:{-1,1}){
 int j=(axis+1)%3,l=(axis+2)%3;
 int M=k*2+2; P grid[22][22];
 for(int i=0;i<M;i++)for(int h=0;h<M;h++){
 V n={},p={};n[axis]=sign;
 auto fill=[&](int a,int q){n[a]=q<=k?(q-k)*1.f/k:(q-k-1)*1.f/k;p[a]=(q<=k?-1:1)*(dim[a]-radius);};
 fill(j,i);fill(l,h);p[axis]=sign*(dim[axis]-radius);
 n=n.norm();p=trans((p+n*radius).rot(rot.x,rot.y,rot.z)+center);
 n=trans(n.rot(rot.x,rot.y,rot.z));
 float s=scale*14/(14-p.z);
 grid[i][h]={{N*.5f+p.x*s,N*.472f-p.y*s,p.z},n};
 if(i&&h){tri(grid[i-1][h-1],grid[i-1][h],grid[i][h]);tri(grid[i][h],grid[i-1][h-1],grid[i][h-1]);}
 }}}
 void render(int index){
 t=index/180.f;
 float e=smooth(.02,.34,t)-smooth(.38,.57,t),wave=smooth(.14,.46,t)-smooth(.59,.82,t);
 yaw=.51-1.11*smooth(0,.27,t)+6.32*smooth(.28,.79,t)+.45*smooth(.78,1,t);
 pitch=-.03+.16*sin(6.28*t);roll=-.086+.16*sin(7*t);scale=N/(7.28+2.1*wave+.58*sin(t*3.14));
 float front=1.04+e*.72, back=-.54-e*.87;
 box({0,.45f,back},{3.47,3.54,1.9},.36,berry,0,{},8);
 for(int i=0;i<12;i++){
 box({(i-5.5f)*.194f,.98f,back-.95f},{.082,.89,.036},.018,black,0,{},1);
 for(int s:{-1,1})box({s*1.733f,.56f,back-.61f+i*.091f},{.024,.92,.048},.012,black,0,{},1);}
 box({0,-.55f,back-.95f},{1.31,.45,.04},.02,black);
 for(int i=-2;i<=2;i++)box({i*.23f,-.55f,back-.98f},{.12,.12,.08},.03,gold,1);
 box({0,.39f,.48f},{3.25,3.19,.25},.11,black);
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)box({i*.53f,.4f+j*.52f,.63f},{.43,.44,.12},.04,(i+j)%3?berry:gold,1,{},1);
 box({0,.43f,front-.16f},{3.63,3.66,1.13},.36,berry,0,{},9);
 box({0,.77f,front+.34f},{3.27,2.52,.38},.19,black,0,{},7);
 box({0,.77f,front+.44f},{3.06,2.29,.43},.215,glass,3,{},9);
 auto bar=[&](float x,float y,float w,float h,float a,V c){box({x,y+.77f,front+.663f},{w,h,.033},.016,c,2,{0,0,a},1);};
 if(t<.18||t>.84){
 for(int s:{-1,1})for(int v:{-1,1})bar(s*.78,v*.18,.60,.145,s*v*-.72,{255,246,210});
 bar(0,0,.15,1.21,-.37,gold);
 }else{
 for(int i=0;i<6;i++)for(int j=0;j<3;j++)bar(-1.04+j*.67+.14*(i%2),.73-i*.28,.23+.24*abs(sin(i+j+t*9)),.08,0,(i+j)%3==0?gold:white);}
 box({.72f,-.95f,front+.41f},{1.45,.126,.06},.03,black);
 box({-1.18f,-.94f,front+.42f},{.21,.21,.08},.04,gold,2);
 box({0,-1.44f,-.02f},{3.02,.36,2.36},.17,black);
 float ky=-1.85-.62*wave,kz=1.88+.23*wave;
 box({-.34f,ky,kz},{3.23,.21,1.19},.104,berry,0,{.13,0,0},6);
 for(int row=0;row<4;row++)for(int i=0;i<11;i++){
 if(row==3&&i>=4&&i<8)continue;
 float x=(i-5)*.274-.34,z=(row-1.5)*.259;
 bool space=row==3&&i==3;if(space)x+=.548;
 float f=wave*(.51+.43*sinf(i*.67+row*.43+t*12));
 box({x*(1+.38f*wave),ky+.17f-z*.13f+f,kz+z*(1+.4f*wave)},{space?1.34f:.245f,.178,.229},.046,i==10&&row==2?gold:white,1,{.13f+f*.42f,f*.22f,f*.23f},2);}
 box({1.81f,ky+.1f,kz-.06f},{.75,.46,1.1},.22,berry,0,{0,.17,0},6);
 box({1.836f,ky+.305f,kz+.091f},{.12,.08,.28},.04,gold,1,{0,.17,0},2);
 for(int i=0;i<77;i++){
 float a=i*2.39996+t*5.4,r=2.77+.81*sin(i*3.71+t*7),amp=smooth(.015,.24,t)-smooth(.76,.998,t);
 float sz=(.086+.22*sq(sin(i*3.4)))*amp;
 if(i<3){sz=.31+.11*cos(i*3+t*4);a=.7+i*2.21+t*6.28;r=2.93;}
 if(sz<.02)continue;
 V pos={float(r*cos(a)),float(r*sin(a)),float(1.82*sin(i*.82+t*13)-1.2)};
 float grid=smooth(.48,.62,t)-smooth(.69,.86,t);
 pos=pos*(1-grid)+V{float((i%11-5)*.72),float((i/11-3)*.95),float(-1.4+sin(i+t*20))}*grid;
 box(pos,{sz,sz,sz},sz*.09,gold,1,{a,t*11+i,a*.79f},1,false);}
 vector<unsigned char> out(W*W*4);
 for(int y=0;y<W;y++)for(int x=0;x<W;x++){
 int q=(y*W+x)*4,d=(y*N+x)*8,n=0;int rgb[3]={};
 for(int b:{0,4,N*4,N*4+4})if(data[d+b+3]){n++;for(int j=0;j<3;j++)rgb[j]+=data[d+b+j];}
 if(n){for(int j=0;j<3;j++)out[q+j]=rgb[j]/n;out[q+3]=255*n/4;}}
 unsigned char* buf;auto len=WebPEncodeRGBA(out.data(),W,W,W*4,87,&buf);
 ofstream f("dist/film/"+to_string(index)+".webp",ios::binary);f.write((char*)buf,len);WebPFree(buf);
 }};
int main(int argc,char**argv){
#pragma omp parallel for schedule(dynamic) num_threads(6)
 for(int i=0;i<=180;i++)Scene().render(i);}
