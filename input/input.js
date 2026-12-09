
 const input = {

    keysDown: {
        KeyW: false,
        KeyS: false,
        KeyA: false,
        KeyD: false,
        KeyK: false,
        ShiftLeft: false,
        ControlLeft: false,
        Mouse: false
    },

    keysDownThisFrame: {

    },

    forwards(cameraRotationX) {
        return new Vector3(
            Math.sin(cameraRotationX),
            Math.cos(cameraRotationX),
            0
        );
    },

    angle: 0,

    GetKey(code) {
        if (this.keysDown.hasOwnProperty(code)) return this.keysDown[code];
        return false;
    },

    GetKeyThisFrame(code){
        if(this.keysDownThisFrame.hasOwnProperty(code)) return this.keysDownThisFrame[code];
        return false;
    },

    SetKey(code, value) {
        this.keysDown[code] = value;
    },

    AddListeners() {
        document.addEventListener("keydown", (e) => {

            if(e.code==="Space"){
                e.preventDefault();
            }

            if(!e.repeat) this.keysDownThisFrame[e.code]=true;
            this.SetKey(e.code, true);
        });

        document.addEventListener("keyup", (e) => {
            this.SetKey(e.code, false);
        });

        document.addEventListener("mousedown", (e) => {
            this.SetKey("Mouse", true);
        })

        document.addEventListener("mouseup", (e) => {
            this.SetKey("Mouse", false);
        })
    }



}