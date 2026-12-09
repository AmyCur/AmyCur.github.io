

class Camera extends TransObject {

    constructor(cameraData) {
        
        super({
            transform: cameraData.transform, 
            components: {}, 
            properties: {}
        })

        this.fov = cameraData.fov;

        this.canvas = cameraData.canvas;

        this.screenWidth = this.canvas.clientWidth;
        this.screenHeight = this.canvas.clientHeight;
        this.aspectRatio = this.screenHeight / this.screenHeight;
        this.zNear = cameraData.zNear;
        this.zFar = cameraData.zFar;

    }

    ClampRotation() {
        this.transform.rotation.y = MathUtil.clamp(this.transform.rotation.y, -90 * MathUtil.Deg2Rad, 90 * MathUtil.Deg2Rad);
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
        rotation: new Vector3(0, 0, 0),
        scale: new Vector3(1, 1, 1),
    },
    fov: 45,
    canvas: document.getElementById("gl-canvas"),
    zNear: 0.01,
    zFar: 10_000
});