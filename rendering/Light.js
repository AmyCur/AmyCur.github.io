
 class Light extends TransObject {

    constructor(light) {
        super({
            transform: light.transform,
            components: {},
            properties: {},
            velocity: Vector3.zero()
        })
        this.color = light.color;
    }

    toShader() {
        const gl = Global.gl;
        const program=Global.programInfo;

        gl.useProgram(program.program);

        // Light vectors
        gl.uniform3fv(program.uniformLocations.uLightPosition, this.transform.position.ToArray());  
        gl.uniform3fv(program.uniformLocations.uLightColor, this.color);
    }
}