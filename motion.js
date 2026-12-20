'use strict';

// Angles in radians, time in seconds. Tilt is measured from vertical.
// The eight numbered face normals are spaced around the shaft at π/4.
class TopMotion {
  // The octagon and the contact solver share the same dimensions.
  static shape={tip:-117, radius:100, halfHeight:37, bevelRadius:96, bevelHeight:40};
  // Columns of the single model-to-world rotation. Y is the shaft, +Z is face 0.
  basis() {
    const {sin,cos}=Math;
    const s=sin(this.lean),c=cos(this.lean),p=sin(this.azimuth),q=cos(this.azimuth);
    const a=sin(this.roll),b=cos(this.roll);
    return [q*c*b+p*a,-s*b,p*c*b-q*a, q*s,c,p*s, q*c*a-p*b,-s*a,p*c*a+q*b];
  }
  // Support of the convex lower hull. At an edge either endpoint has the
  // same height. All recessed ornament and the stem lie inside this hull.
  support() {
    const {tip,radius,halfHeight,bevelRadius,bevelHeight}=TopMotion.shape;
    const s=Math.sin(this.lean),c=Math.cos(this.lean);
    const radial=Math.cos(Math.PI/8-Math.abs(this.error));
    const bevel=c*bevelHeight+s*bevelRadius*radial;
    const rim=c*halfHeight+s*radius*radial;
    if(-tip*c>=Math.max(bevel,rim)) return {height:-tip*c,along:tip,radial:0};
    return bevel>rim ? {height:bevel,along:-bevelHeight,radial:bevelRadius*radial}
                     : {height:rim,along:-halfHeight,radial:radius*radial};
  }
  constructor() {
    this.mode='ready';
    this.lean=.095;
    this.azimuth=Math.PI-.12;
    this.roll=this.azimuth-.15;
    this.speed=this.nod=this.phase=this.x=this.z=this.bump=0;
    this.hit=this.grip=0;
    this.brake=false;
  }
  get moving() { return this.mode!=='ready' && this.mode!=='rest'; }
  get face() {
    // In the tilted frame the upward radial vector is at -π/2.
    return (Math.round((-Math.PI/2-this.roll)/(Math.PI/4))%8+8)%8;
  }
  get error() {
    const step=Math.PI/4, a=this.roll+Math.PI/2;
    return a-step*Math.round(a/step);
  }
  push(impulse) {
    const start=!this.moving;
    if (!impulse && !start) {
      this.brake=true;
      return;
    }
    if(start) {
      // Slight differences in the grip keep successive taps from being identical.
      this.speed=0;
      this.phase=Math.random()*Math.PI*2;
      impulse=(impulse || 36)*(.983+Math.random()*.034);
    }
    this.brake=false;
    // Release from a different grip on the stem, spread over the first
    // revolutions so even identical taps can explore all eight facets.
    this.grip=start ? (Math.random()-.5)*2*Math.PI : 0;
    this.speed=Math.max(-64,Math.min(64,this.speed+impulse));
    if (this.mode==='ready') this.mode='spin';
    if (this.mode==='rest' || (this.mode==='fall' && Math.abs(this.speed)>10)) {
      this.mode='lift';
      this.nod=0;
    }
  }
  step(dt) {
    if(!this.moving) return;
    const {sin,cos,abs,sign,min,max}=Math;
    const rate=abs(this.speed), dir=sign(this.speed);
    this.phase+=dt*(9+.18*rate);
    this.bump*=Math.exp(-12*dt);
    if(this.mode==='lift') {
      const progress=min(1,dt*5.6/max(.0001,this.lean-.08));
      this.x*=1-progress;
      this.z*=1-progress;
      this.lean=max(.08,this.lean-dt*5.6);
      this.roll+=this.speed*dt*(1-this.lean/1.6);
      if(this.lean<=.08) this.mode='spin';
      return;
    }
    if(this.mode==='spin') {
      // Sliding friction and air drag. Increasing precession as angular
      // momentum decays, with damped nutation about the equilibrium tilt.
      this.speed=dir*max(0,rate-dt*(this.brake?max(13,rate*4):3.1+.04*rate));
      const target=.022+min(.56,16/(rate*rate+8))*(1+.13*sin(this.phase));
      this.nod+=dt*(105*(target-this.lean)-11*this.nod);
      this.lean=max(.008,this.lean+dt*this.nod);
      const precession=dir*dt*33/(rate+1.6);
      const release=this.grip*(1-Math.exp(-5*dt));
      this.grip-=release;
      this.roll+=this.speed*dt+release+precession*cos(this.lean);
      this.azimuth+=precession;
      // As the axis sweeps outward the tip travels in a widening circle.
      const sweep=22*sin(this.lean);
      this.x+=dt*6*(3*sin(this.phase*.18)-sweep*cos(this.azimuth)-this.x);
      this.z+=dt*6*(3*cos(this.phase*.22)-sweep*sin(this.azimuth)-this.z);
      if(rate<3.7) {
        this.mode='fall';
        this.nod=max(.6,this.nod);
        this.hit=0;
      }
    } else {
      // Pivot onto the rim, then rock on the octagon. Gravity takes
      // each contacting edge toward its stable face, with energy loss.
      const start=this.lean;
      const contact=this.support();
      const precession=dt*this.speed*(this.hit ? .12 : 1.35)*cos(start);
      this.roll+=precession*cos(start);
      this.azimuth+=precession;
      this.nod+=dt*13*sin(start);
      this.lean+=dt*this.nod;
      if(!this.hit && this.support().radial>0) {
        this.hit=1;
        this.nod*=.56;
        this.speed*=1.3;
        this.bump=1;
      }
      if(this.lean>=Math.PI/2) {
        this.lean=Math.PI/2;
        if(this.nod>.28) {
          this.bump=min(.82,this.nod*.17);
          this.nod*=-.23;
        } else this.nod=0;
        this.hit=2;
      }
      // Before rim contact the tip can slide. Then pivot about the lowest
      // bevel/edge during tilt, retaining tangential slip from the spin.
      const dx=cos(this.azimuth),dz=sin(this.azimuth);
      if(!contact.radial) {
        const follow=1-Math.exp(-dt*14);
        this.x+=follow*(-24*sin(this.lean)*dx-this.x);
        this.z+=follow*(-24*sin(this.lean)*dz-this.z);
      } else {
        const travel=contact.along*(sin(start)-sin(this.lean))
                    +contact.radial*(cos(start)-cos(this.lean));
        // The spinning brass skids on polished wood. More of the pivot
        // transfers to translation as grip increases near the flat face.
        const grip=.06+.19*(this.lean*2/Math.PI)**2;
        this.x+=travel*dx*grip;
        this.z+=travel*dz*grip;
      }
      if(this.hit===2) {
        this.speed+=dt*(-118*sin(this.error)-10*this.speed);
        // On the last rocking contact the edge also carries the body sideways.
        const rollDistance=contact.height*this.speed*dt*.17;
        this.x-=dz*rollDistance;
        this.z+=dx*rollDistance;
      }
      this.roll+=this.speed*dt;
      if(this.hit===2 && abs(this.speed)<.022 && abs(this.error)<.0025 && this.nod===0) {
        this.roll-=this.error;
        this.roll%=Math.PI*2;
        this.azimuth%=Math.PI*2;
        this.speed=0;
        this.mode='rest';
      }
    }
  }
}
if(typeof module!=='undefined') module.exports=TopMotion;
