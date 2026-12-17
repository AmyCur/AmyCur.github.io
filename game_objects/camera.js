

class Camera extends TransObject {

    constructor(cameraData) {
        
        super({
            transform: cameraData.transform, 
            components: {}, 
            properties: {}
        })

        this.fov = cameraData.fov;

        this.canvas = cameraData.canvas;
        this.worldUp = new Vector3(0,1,0);


        this.forward=new Vector3(0, 0,-1);
        this.backwards=new Vector3(0, 0,1);
        this.left = new Vector3(-1, 0, 0);
        this.right = new Vector3(1, 0, 0);
        this.up = new Vector3(0, 1, 0);
        this.down = new Vector3(0, -1, 0);

        this.screenWidth = this.canvas.clientWidth;
        this.screenHeight = this.canvas.clientHeight;
        this.aspectRatio = this.screenHeight / this.screenHeight;
        this.zNear = cameraData.zNear;
        this.zFar = cameraData.zFar;

    }

    ClampRotation() {
        this.transform.rotation.y = MathUtil.clamp(this.transform.rotation.y, -90 * MathUtil.Deg2Rad, 90 * MathUtil.Deg2Rad);
    }

    Update(){
        this.forward=VectorUtil.GetCameraForwardVector();
        this.backwards=VectorUtil.Invert(this.forward);

        this.right = VectorUtil.Normalize(VectorUtil.GetCrossProduct(this.forward, this.worldUp));
        this.up = VectorUtil.Normalize(VectorUtil.GetCrossProduct(this.right, this.forward));
        this.left = VectorUtil.Invert(this.right);
        this.down = VectorUtil.Invert(this.up);

      
    }


    Rotate(x, y) {
        this.transform.rotation.x += x;
        this.transform.rotation.y += y;

        this.ClampRotation();
    }

    LockMouse(canvas) {
        canvas.addEventListener("mousedown", async () => {
            await canvas.requestPointerLock({
                unadjustedMovement: false,
            });
        });
    }

    GetInvertedCameraPosition() {
        return VectorUtil.Invert(this.GetCameraPosition());
    }

    GetCameraPosition() {
        return VectorUtil.Add(player.transform.position, camera.transform.position)
    }

    AddListeners() {
        document.addEventListener("mousemove", (e) => {
            if (!input.GetKey("ControlLeft")) {
                this.Rotate(-e.movementX / 300, -e.movementY / 300);
            }
        });
    }
}

 const camera = new Camera({
    transform: {
        position: new Vector3(0, player.transform.scale.y/2, 0),
        rotation: new Vector3(-Math.PI/2, 0, 0),
        scale: new Vector3(1, 1, 1),
    },
    fov: 45,
    canvas: document.getElementById("gl-canvas"),
    zNear: 0.01,
    zFar: 10_000
});