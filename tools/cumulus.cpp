// Original cloud hemisphere. A tileable condensation field is shaped by an
// inversion layer and eroded using 3-D turbulence, then lit by extinction and
// forward scattering. All calculations are performed offline.
#include <cmath>
#include <vector>
#include <algorithm>
#include <thread>
#include <atomic>
#include <cstdio>
#include <cstdlib>
#include <random>
#include <cstdint>
using namespace std;
const float PI=3.1415926535898f;
inline float sat(float v){return v<0?0:v>1?1:v;}
inline float linear(float a,float b,float t){return a+(b-a)*t;}
inline float smooth(float t){return t*t*(3-2*t);}
struct Layer{
 int n,mask;
 vector<float> grid;
 Layer(int size,unsigned seed):n(size),mask(size-1),grid(n*n*n){
  mt19937 rng(seed);uniform_real_distribution<float> u(-1.f,1.f);
  for(auto& c:grid)c=u(rng);
 }
 inline float get(int x,int z,int y)const{return grid[((y&mask)*n+(z&mask))*n+(x&mask)];}
 inline float sample(float x,float z,float y)const{
  int X=int(floorf(x)),Z=int(floorf(z)),Y=int(floorf(y));
  float u=smooth(x-X),v=smooth(z-Z),w=smooth(y-Y);
  float a=linear(get(X,Z,Y),get(X+1,Z,Y),u),b=linear(get(X,Z+1,Y),get(X+1,Z+1,Y),u);
  float c=linear(get(X,Z,Y+1),get(X+1,Z,Y+1),u),d=linear(get(X,Z+1,Y+1),get(X+1,Z+1,Y+1),u);
  return linear(linear(a,b,v),linear(c,d,v),w);
 }
};
unsigned workers(){return min(8u,max(2u,thread::hardware_concurrency()-2));}
template<typename F>void parallelRows(int cnt,F f){
 atomic<int> next{0};vector<thread> pool;
 for(unsigned i=0;i<workers();i++)pool.emplace_back([&]{
  for(;;){int j=next.fetch_add(1);if(j>=cnt)break;f(j);}
 });
 for(auto& t:pool)t.join();
}
struct Point{float rho,light;};
const int N=1024,L=84,mask=N-1;
static vector<Point> air;
inline int offset(int x,int z,int y){return (y*N+(z&mask))*N+(x&mask);}
inline float surf(int x,int z,int y){return y>=L||y<0?0:air[offset(x,z,y)].rho;}
inline float opacity(float x,float z,int y){
 int i=int(floorf(x)),j=int(floorf(z));float u=x-i,v=z-j;
 return linear(linear(surf(i,j,y),surf(i+1,j,y),u),linear(surf(i,j+1,y),surf(i+1,j+1,y),u),v);
}
inline Point sample(float x,float z,int y){
 int i=int(floorf(x)),j=int(floorf(z));float u=x-i,v=z-j;
 const auto a=air[offset(i,j,y)],b=air[offset(i+1,j,y)],c=air[offset(i,j+1,y)],d=air[offset(i+1,j+1,y)];
 return {linear(linear(a.rho,b.rho,u),linear(c.rho,d.rho,u),v),linear(linear(a.light,b.light,u),linear(c.light,d.light,u),v)};
}
inline float peak(float x){return x*x;}
int main(int argc,char**argv){
 if(argc<6)return 1;
 int W=atoi(argv[1]),H=W/4,seed=atoi(argv[2]);
 float cloudbase=atof(argv[3]),threshold=atof(argv[4]);
 Layer low(8,seed),mid(16,seed+24),high(64,seed+67),ripple(128,seed+44);
 air.resize(N*N*L);
 parallelRows(L,[&](int j){
  const float y=j/float(L-1);
  for(int z=0;z<N;z++)for(int x=0;x<N;x++){
   float X=x*8.f/N,Z=z*8.f/N;
   float shape=low.sample(X,Z,2.17f)*.62f+mid.sample(X*2,Z*2,.46f+y*.80f)*.59f;
   const float h=shape-.64f*peak(y+.06f)-.066f/(y+.077f);
   if(h<threshold-.56f)continue;
   float u=X*4,v=Z*4,w=y*1.86f;
   float f=.33f*high.sample(u,v,w+3.f)+.187f*high.sample(2*u,2*v,w*2.f+14.2f);
   f+=.122f*ripple.sample(u*4,v*4,w*4)+.086f*ripple.sample(u*8,v*8,w*8+62.3f);
   f+=.052f*ripple.sample(u*16,v*16,w*16+.538f)+.029f*ripple.sample(u*32,v*32,w*32+8.2f);
   float den=smooth(sat((h+f-threshold)*3.3f))*smooth(sat(y*14))*smooth(sat((1-y)*7));
   air[offset(x,z,j)]={den,0};
  }
 });
 fprintf(stderr,"Density done\n");
 // The light field is integrated from the top downward at a slant.
 vector<float> m(N*N),n(N*N);
 for(int j=L-1;j>=0;j--){
  parallelRows(N,[&](int z){
   for(int x=0;x<N;x++){
    auto& q=air[offset(x,z,j)];
    float tr=m[((z+1)&mask)*N+x]*.244f+m[z*N+((x+1)&mask)]*.446f+m[z*N+x]*.197f+m[((z+1)&mask)*N+((x+1)&mask)]*.113f;
    n[z*N+x]=tr+q.rho*.185f;
    if(q.rho>.0001f){
     float edge=sat(q.rho-opacity(x+2,z+.9f,j+3));
     q.light=(.20f+.48f*(j/float(L))+.51f*expf(-.69f*tr)+.16f*edge);
    }
   }
  });
  n.swap(m);
 }
 fprintf(stderr,"Illumination done\n");
 vector<unsigned char> film(W*H*3);
 parallelRows(H,[&](int y){
  mt19937 rng(y+31);uniform_real_distribution<float> u(-.5f,.5f);
  float elev=(H-y-.5f)/H*PI*.5f,st=sinf(elev),ct=cosf(elev);
  for(int x=0;x<W;x++){
   float angle=2*PI*x/W,dx=sinf(angle)*ct,dz=cosf(angle)*ct;
   float zen[3]={69,106,156},horizon[3]={223,231,237},filmcol[3],scat=expf(-3.08f*st);
   float sun=max(0.f,dx*.522f+dz*.414f+st*.745f);
   float raypow=powf(sun,14.0f)*22.f+powf(sun,72.f)*46.f;
   float X=dx/max(.05f,st),Z=dz/max(.05f,st);
   float cirrus=sat((mid.sample(X*2.4,Z*.61,6.74)+.44f*high.sample(4.8f*X,2.1f*Z,6.f)+.158f*high.sample(X*17,Z*4.18,5.2f)-.32f)*1.27f);
   float acc=0,light=0;
   float J=u(rng)*.85f;
   for(int j=0;j<L&&acc<.998f;j++){
    float d=cloudbase+j*.577f+J*.22f;
    auto p=sample(N*.45f+X*d,N*.472f+Z*d,j);
    if(p.rho<.0002f)continue;
    float grain=1+u(rng)*.19f;
    float a=(1-acc)*(1-expf(-.151f*p.rho/max(.12f,st)*grain));
    acc+=a;light+=p.light*a;
   }
   const float coverage=smooth(sat((st-.016f)*8.f))*(.84f+.16f*smooth(sat(st*4)));
   float base[3]={139,158,184},white[3]={263,266,264};
   float noise=u(rng)*1.57f;
   for(int c=0;c<3;c++){
    float a=linear(zen[c],horizon[c],scat)+raypow;
    a=linear(a,249.f,cirrus*.119f*coverage);
    float cloud=light*(white[c]-base[c])+acc*(base[c]+24*scat);
    film[(y*W+x)*3+c]=uint8_t(clamp(a*(1-acc*coverage)+cloud*coverage+noise,0.f,255.f));
   }
  }
 });
 auto f=fopen(argv[5],"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);fwrite(film.data(),1,film.size(),f);fclose(f);
}
