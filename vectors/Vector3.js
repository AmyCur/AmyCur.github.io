
 class Vector3 {
    static zero = () => new Vector3(0,0,0);
    static one = () => new Vector3(1,1,1);
    static down = () => new Vector3(0,-1,0);
    static up = () => new Vector3(0,1,0);
    

    constructor(x, y, z) {
        if(x===undefined) console.error("X is undefined in a Vector3");
        if(y===undefined) console.error("Y is undefined in a Vector3");
        if(z===undefined) console.error("Z is undefined in a Vector3");
        this.x = x;
        this.y = y;
        this.z = z;
    }

    Print(v, mult = 1) {
        const x = SUtil.TruncateComponent(this.x * mult);
        const y = SUtil.TruncateComponent(this.y * mult);
        const z = SUtil.TruncateComponent(this.z * mult);
        return `X: ${x}, Y: ${y}, Z: ${z}`;
    }

    Rotate(angle) {
        angle *= MathUtil.Deg2Rad;
        const nx = (this.x * Math.cos(angle)) - (this.y * Math.sin(angle));
        const ny = (this.x * Math.sin(angle)) + (this.y * Math.cos(angle));

        return new Vector3(nx, ny, 0);
    }

    ToArray(){
        return [this.x, this.y, this.z];
    }

    SY(y) {
        const v = this;
        v.y = y;
        return v;
    }

    ZY() {
        const v = this;
        v.y=0;
        return v;
    }

    ZX() {
        const v = this;
        v.x=0;
        return v;
    }

    ZZ() {
        const v = this;
        v.z=0;
        return v;
    }

    // Swap X Z
    SXZ(){
        const v1 = this;
        const v2 = this;
        v2.x=v1.z;
        v2.z=v1.x;

        return v2;
    }

    Dividef(f){

        if(f===0){
            console.error("Divide by zero error");
            return this;
        }

        const nv = this;
        
        nv.x/=f;
        nv.y/=f;
        nv.z/=f;

        return nv;
    }

    Add(v) {
        const nx = this.x+v.x;
        const ny = this.y+v.y;
        const nz = this.z+v.z;

        this.x=nx;
        this.y=ny;
        this.z=nz;

        
    }

    Divide(v){

        if(v===0){
            console.error("Divide by zero error");
            return this;
        }

        const nv = this;
        
        nv.x/=v.x;
        nv.y/=v.y;
        nv.z/=v.z;

        return nv;
    }

    Subtract(x,y,z){
        const nv = this;
        nv.x-=x;
        nv.y-=y;
        nv.z-=z;
        return nv;
    }
}