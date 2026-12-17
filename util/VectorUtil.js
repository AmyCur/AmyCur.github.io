
const VectorUtil = {
    Print(v, mult = 1) {
        const x = SUtil.TruncateComponent(v.x * mult);
        const y = SUtil.TruncateComponent(v.y * mult);
        const z = SUtil.TruncateComponent(v.z * mult);
        return `X: ${x}, Y: ${y}, Z: ${z}`;
    },

    Subtract(v1, v2) {
        return new Vector3(v1.x - v2.x, v1.y - v2.y, v1.z - v2.z);
    },

    Multiply(v1, f) {
        const nx = v1.x * f;
        const ny = v1.y * f;
        const nz = v1.z * f;

        return new Vector3(nx, ny, nz);
    },

    Clamp(vec, min, max) {
        const v = vec;
        if (v.x < min.x) v.x = min.x;
        if (v.x > max.x) v.x = max.x;

        if (v.y < min.y) v.y = min.y;
        if (v.y > max.y) v.y = max.y;

        if (v.z < min.z) v.z = min.z;
        if (v.z > max.z) v.z = max.z;

        return v;
    },

    RotateTowards(c, p, o=0){

        const dx = c.x-p.x;
        const dz = c.z-p.z;

        const yaw = Math.atan2(dx, dz);
        
        
        
        return new Vector3(0, yaw-(o*MathUtil.Deg2Rad), 0);
    },

    ClampPlayerPositon(pp, min, max) {
        min.y = -10000;
        max.y = 10000;
        const clampedPos = this.Clamp(pp, min, max);
        clampedPos.y = pp.y;
        return clampedPos;
    },

    GetMinAndMaxBounds(transform) {
        const position = transform.position;
        const scale = transform.scale;

        const minPos = this.Subtract(position, this.Multiply(scale, 5));
        const maxPos = this.Add(position, this.Multiply(scale, 5));

        // console.log("Min", minPos, "\n Max: ", maxPos);


        return {
            min: minPos,
            max: maxPos
        };
    },

    InRange(f, min, max) {
        return f >= min && f <= max;
    },

    VectorInRange(v, min, max) {
        const xir = this.InRange(v.x, min.x, max.x);
        const yir = this.InRange(v.y, min.y, max.y);
        const zir = this.InRange(v.z, min.z, max.z);

        return (xir && yir && zir);
    },

    MultiplyVector(v1, v2) {
        const v = new Vector3(0, 0, 0);
        v.x = v1.x * v2.x;
        v.y = v1.y * v2.y;
        v.z = v1.z * v2.z;

        return v;
    },

    ClampVectorByLength(vec, min, max) {

        const length = this.GetLength(vec);


        if (length > max) return VectorUtil.Multiply(VectorUtil.Normalize(vec), max);
        if (length < min) return VectorUtil.Multiply(VectorUtil.Normalize(vec), min);

        return vec;

    },

    GetCrossProduct(a, b) {
        return new Vector3(
            a.y * b.z - a.z * b.y,
            a.z * b.x - a.x * b.z,
            a.x * b.y - a.y * b.x
        );
    },


    WithinRange(v, min, max) {
        const xInRange = v.x >= min.x && v.x <= max.x;
        const yInRange = v.y >= min.y && v.y <= max.y;
        const zInRange = v.z >= min.z && v.z <= max.z;

        return xInRange && yInRange && zInRange;
    },

    Add(v1, v2) {
        if(v2==null) return v1;
        return new Vector3(v1.x + v2.x, v1.y + v2.y, v1.z + v2.z);
    },

    GetLength(v) {
        return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    },

    Invert(v) {
        return new Vector3(-v.x, -v.y, -v.z);
    },

    IsPlayerLooking(v, pp) {
        const cf = this.Normalize(this.GetCameraForwardVector());
        const dp = this.GetDotProduct3D(v, pp);

        const sign = Math.sign(dp);
        console.log(sign);
        return (sign === 1);
    },

    GetDotProduct2D(v1, v2) {

        const nv1 = this.Normalize(v1);
        const nv2 = this.Normalize(v2);

        const a = new Vector3(nv1.x, -nv1.z, 0);
        const b = new Vector3(nv2.x, -nv2.z, 0);

        const dot = MathUtil.clamp(2 * ((a.x * b.x) + (a.y * b.y)), 0.01, 10000);

        const lengths = MathUtil.clamp((this.GetLength(a) * this.GetLength(b)), 0.01, 1000000);

        const angle = Math.acos(dot / lengths);


        return angle;
    },

    GetDotProduct3D(v1, v2) {
        const dot = (v1.x * v2.x) + (v1.y * v2.y) + (v1.z * v2.z);

        const length = this.GetLength(v1) * this.GetLength(v2);

        return (Math.acos(dot / length));
    },

    GetDotProductAngle(v1, v2) {

    },


    GetCameraForwardVector() {
        const rot = camera.transform.rotation;

        const alpha = rot.x;
        const beta = rot.y;

        return this.GetVectorFromAngles(alpha, beta);
    },

    Dividef(v, f) {
        return new Vector3(v.x / f, v.y / f, v.z / f);
    },

    GetVectorFromAngles(alpha, beta) {

        // I have changed this and not tested it
        const x = -Math.sin(alpha) * Math.cos(beta);
        const y = Math.sin(beta);
        const z = -Math.cos(alpha) * Math.cos(beta);

        let attackDir = new Vector3(x, y, z);

        return this.Normalize(attackDir);
    },

    Normalize(v) {
        if (v.x === 0 && v.y === 0 && v.z === 0) return new Vector3(0, 0, 0);
        const len = this.GetLength(v);
        return this.Multiply(v, 1 / len);
    },

    IsZero(v) {
        return v.x === 0 && v.y === 0 && v.z === 0;
    }
}