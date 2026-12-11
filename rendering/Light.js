
class Light extends TransObject {

    constructor(light) {
        super({
            transform: light.transform,
            components: {},
            properties: {},
            velocity: Vector3.zero()
        })
        this.color = light.color;
        this.constant = 1.0;
        this.linear = 0.1;
        this.quadratic = 0.01;
    }

    toShader() {
        const gl = Global.gl;
        const program = Global.programInfo;

        gl.useProgram(program.program);

        // Light vectors
        gl.uniform3fv(program.uniformLocations.uLightPosition, this.transform.position.ToArray());
        gl.uniform3fv(program.uniformLocations.uLightColor, this.color);
        gl.uniform1f(program.uniformLocations.uConstant, this.constant);
        gl.uniform1f(program.uniformLocations.uLinear, this.linear);
        gl.uniform1f(program.uniformLocations.uLinear, this.quadratic)
    }
}