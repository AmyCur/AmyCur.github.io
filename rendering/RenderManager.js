
//#region Initialisation

let fogFallOffRange = 100;
let currentHealthColor = 1;
let targetFallOffRange = fogFallOffRange;

function ReadyScene() {
    const gl = Global.gl;
    gl.clearColor(MathUtil.lerp(1, 0, player.health / 100), 0.0, MathUtil.lerp(0, 0.2, player.health / 100), 1.0); // Clear to black, fully opaque
    gl.clearDepth(1.0); // Clear everything
    gl.enable(gl.DEPTH_TEST); // Enable depth testing
    gl.depthFunc(gl.LEQUAL); // Near things obscure far things
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // Clear the canvas before we start drawing on it.

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
}



// Run once on start, gets all of the shader variables ready and compiles the shaders;
function InitRendering() {
    const canvas = document.getElementById("gl-canvas");

    const gl = canvas.getContext("webgl2");

    // Only continue if WebGL is available and working
    if (gl === null) {
        console.warn(
            "Unable to initialize WebGL",
        );
        return;
    }

    Global.gl = gl;
    Global.canvas = canvas;

    // Set clear color to black, fully opaque
    gl.clearColor(0.0, 0.0, 0.2, 1.0);
    // Clear the color buffer with specified clear color
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Initialize a shader program; this is where all the lighting
    // for the vertices and so forth is established.
    const shaderProgram = InitShaders();

    const programInfo = {
        program: shaderProgram,
        inLocations: {
            vertexPosition: gl.getAttribLocation(shaderProgram, "aVertexPosition"),
            textureCoord: gl.getAttribLocation(shaderProgram, "aTextureCoord"),
            aNormal: gl.getAttribLocation(shaderProgram, "aNormal"),
        },
        uniformLocations: {
            projectionMatrix: gl.getUniformLocation(shaderProgram, "uProjectionMatrix"),
            modelViewMatrix: gl.getUniformLocation(shaderProgram, "uModelViewMatrix"),
            uModelMatrix: gl.getUniformLocation(shaderProgram, "uModelMatrix"),
            uTexture: gl.getUniformLocation(shaderProgram, "uTexture"),
            health: gl.getUniformLocation(shaderProgram, "uHealth"),
            uDepth: gl.getUniformLocation(shaderProgram, "uDepth"),
            uKd: gl.getUniformLocation(shaderProgram, "uKd"),
            uLightPosition: gl.getUniformLocation(shaderProgram, "uLightPosition"),
            uLightColor: gl.getUniformLocation(shaderProgram, "uLightColor"),
            uResolution: gl.getUniformLocation(shaderProgram, "uResolution"),
            uTime: gl.getUniformLocation(shaderProgram, "uTime"),
            uCameraPosition: gl.getUniformLocation(shaderProgram, "uCameraPosition"),
            uKs: gl.getUniformLocation(shaderProgram, "uKs"),
            uShininess: gl.getUniformLocation(shaderProgram, "uShininess"),
            uRand: gl.getUniformLocation(shaderProgram, "uRand"),
            normalMatrix: gl.getUniformLocation(shaderProgram, "normalMatrix"),
            uPlayerPosition: gl.getUniformLocation(shaderProgram, "uPlayerPosition"),
            uFogFallOffRange: gl.getUniformLocation(shaderProgram, "uFogFallOffRange"),
            uConstant: gl.getUniformLocation(shaderProgram, "uConstant"),
            uLinear: gl.getUniformLocation(shaderProgram, "uLinear"),
            uQuadratic: gl.getUniformLocation(shaderProgram, "uQuadratic"),
            uAlpha: gl.getUniformLocation(shaderProgram, "uAlpha"),
            uTransparent: gl.getUniformLocation(shaderProgram, "uTransparent"),
        },
    };

    Global.programInfo = programInfo;

    gl.useProgram(programInfo.program);

    gl.uniform2fv(
        programInfo.uniformLocations.uResolution,
        [canvas.clientWidth, canvas.clientHeight]
    )

    //* Create the buffers

    const tr = GenerateStaticMeshs();

    return {
        gl: gl,
        programInfo: programInfo,
        tr: tr,
    }
}
//#endregion

//#region Rendering Each Frame

// This will create the projection matrix and model view matrix (Not the model matrix because that is made a on a per Mesh basis)

function CreateMatricies() {
    // Get scene settings

    // Init projection matrix
    const projectionMatrix = new Mat4();

    // Set the projection matrix to an actual projection matrix
    projectionMatrix.perspective(camera.fov, camera.zNear, camera.zFar);

    // Initialise the model view matrix (Not to be confused with the model matrix)
    const modelViewMatrix = new Mat4();

    // Move the world based on player inverted position (so that enemies going towards the player go to the player)
    modelViewMatrix.translate([-player.transform.position.x - camera.transform.position.x, -player.transform.position.y - camera.transform.position.y, -player.transform.position.z - camera.transform.position.z])

    // Apply viewbobbing
    const bobRate = player.sprinting ? 1.2 : 1;

    modelViewMatrix.translate([0, Math.sin((input.angle / 1.3) * bobRate) / 5, 0]);

    // Rotate the camera
    projectionMatrix.rotate([1, 0, 0], -camera.transform.rotation.y);
    projectionMatrix.rotate([0, 1, 0], -camera.transform.rotation.x);

    // Return then to be used (obvs)
    return [projectionMatrix, modelViewMatrix];

}


// This function will empty any buffers that need to be reset every frame
// This used to be very useful but is now depricated
function ResetBuffers() {
    // objects.mesh.other = [];
    // objects.mesh.enemies =    [];
    objects.mesh.colliders = [];
}

// This is called every frame and will render all of the buffers, as well as set all of the per frame variables (i.e. projectionMatrix, modelViewMatrix, uCameraPosition);
function Render(programInfo) {

    const gl = Global.gl;

    ResetBuffers();

    // console.log(objects.GetAllObjects());

    // Clear everything
    ReadyScene();

    // Get matricies
    const [projectionMatrix, modelViewMatrix] = CreateMatricies();



    const light = new Light({
        transform: Transform.default().SetPosition(DeterminePosition(world.center, world.center, world.center)),
        color: [1, 1, 1]
    })

    light.toShader();

    const normalMat = new Mat4().copy(modelViewMatrix);
    normalMat.inverse();
    normalMat.transpose();

    gl.uniformMatrix4fv(
        programInfo.uniformLocations.normalMatrix,
        false,
        normalMat.m,
    );

    // Assign the projection matrix and model view matrix
    //? Note that the mode matrix (not the mode view matrix) is set on a per buffer basis
    //? hence it is set in the RenderBuffer() function


    gl.uniform3fv(
        programInfo.uniformLocations.uPlayerPosition,
        player.transform.position.ToArray()
    )

    fogFallOffRange = MathUtil.lerp(fogFallOffRange, targetFallOffRange, Global.Time.deltaTime);

    gl.uniform1f(
        programInfo.uniformLocations.uFogFallOffRange,
        fogFallOffRange + (Global.Time.Trigonometry.PositiveSinDeltaTime(0.7) * fogFallOffRange / 4)
    )

    gl.uniform1f(
        programInfo.uniformLocations.uTime,
        Global.Time.elapsed
    )

    gl.uniform3fv(
        programInfo.uniformLocations.uCameraPosition,
        camera.GetCameraPosition().ToArray()
    )

    gl.uniform1f(
        programInfo.uniformLocations.uKs,
        1
    )

    gl.uniform1f(
        programInfo.uniformLocations.uShininess,
        1
    )


    gl.uniformMatrix4fv(
        programInfo.uniformLocations.projectionMatrix,
        false,
        projectionMatrix.m,
    );

    let targetHealth = 0;

    if (player.health > 20) {
        targetHealth = MathUtil.clamp(player.health / 100, 0, 1)
    }
    else {
        const blinkSpeed = (101 - player.health) / 20
        targetHealth = MathUtil.clamp((player.health / 100) + (Math.sin(player.angle * MathUtil.Deg2Rad * blinkSpeed) / 5), 0, 1);
    }

    currentHealthColor = MathUtil.lerp(currentHealthColor, targetHealth, Global.Time.deltaTime);


    // Set Player health in shader
    gl.uniform1f(
        programInfo.uniformLocations.health,
        currentHealthColor
    );



    gl.uniformMatrix4fv(
        programInfo.uniformLocations.modelViewMatrix,
        false,
        modelViewMatrix.m,
    );

    // {
    //     let mp = [];

    //     loadGLB({
    //         url: "/assets/models/Cube.glb"
    //     }).then((prim) => mp = prim);

    //     for (const prim of mp) {
    //         gl.bindTexture(gl.TEXTURE_2D, prim.texture);
    //         gl.bindVertexArray(prim.vao);

    //         if (prim.indexCount > 0) {
    //             gl.drawElements(gl.TRIANGLES, prim.indexCount, prim.indexType, 0);
    //         } else {
    //             gl.drawArrays(gl.TRIANGLES, 0, prim.vertexCount);
    //         }
    //     }
    // }

    const allMesh = objects.mesh.GetAll();

    for (let mesh of allMesh) {
        if (mesh.ShouldRender()) {
            RenderBuffer(mesh, programInfo, mesh.shape==="plane" ? 6 : 36);
        }
       

        if(mesh.components.collider!=null) mesh.components.collider.active = !mesh.ShouldRender();
    }
}

function RenderBuffer(mesh, programInfo, vertexCount = 6) {

    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, null);

    const modelMatrix = mesh.InitModelMatrix();
    const modelDist = VectorUtil.GetLength(VectorUtil.Subtract(mesh.transform.position, player.transform.position));

    Global.gl.useProgram(programInfo.program);

    Global.gl.uniform

    Global.gl.uniform1f(
        programInfo.uniformLocations.uDepth,
        MathUtil.clamp(modelDist / 400, 0.3, .9)
    )

    Global.gl.uniform1f(
        programInfo.uniformLocations.uRand,
        Math.random()
    )

    Global.gl.uniform1f(
        programInfo.uniformLocations.uKd,
        0.1
    )

    Global.gl.uniform1f(
        programInfo.uniformLocations.uAlpha,
        mesh.alpha == undefined ? 1 : mesh.alpha
    )

    //* Set the modelMatrix (NOT MODEL VIEW MATRIX)

    Global.gl.uniformMatrix4fv(
        programInfo.uniformLocations.uModelMatrix,
        false,
        modelMatrix.m
    )

    Global.gl.bindBuffer(Global.gl.ELEMENT_ARRAY_BUFFER, mesh.buffers.index);

    Global.gl.activeTexture(Global.gl.TEXTURE0);
    Global.gl.bindTexture(Global.gl.TEXTURE_2D, mesh.transTexture);
    Global.gl.uniform1i(programInfo.uniformLocations.uTransparent, 0);
    Global.gl.bindTexture(Global.gl.TEXTURE_2D, mesh.texture);
    Global.gl.uniform1i(programInfo.uniformLocations.uTexture, 0);

    SetPositionInBuffer(mesh.buffers, programInfo);
    SetTexCoordInBuffer(mesh.buffers, programInfo);
    SetNormalsInBuffer(mesh.buffers, programInfo);

    //! RENDERING

    {
        Global.gl.drawElements(Global.gl.TRIANGLES, vertexCount, Global.gl.UNSIGNED_SHORT, 0);
    }
}

// Tell WebGL how to pull out the positions from the position
// buffer into the vertexPosition attribute.
function SetPositionInBuffer(buffers, programInfo) {

    const size = 3;
    const type = Global.gl.FLOAT;

    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, buffers.position);

    Global.gl.vertexAttribPointer(
        programInfo.inLocations.vertexPosition,
        size,
        type,
        false,
        0,
        0,
    );

    Global.gl.enableVertexAttribArray(programInfo.inLocations.vertexPosition);
}


function SetTexCoordInBuffer(buffers, programInfo) {

const size = 2;
    const type = Global.gl.FLOAT;

    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, buffers.texCoord);

    Global.gl.vertexAttribPointer(
        programInfo.inLocations.textureCoord,
        size,
        type,
        false,
        0,
        0,
    );

    Global.gl.enableVertexAttribArray(programInfo.inLocations.textureCoord);
}

function SetNormalsInBuffer(buffers, programInfo) {
    const gl = Global.gl;

    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, buffers.normal);

    gl.vertexAttribPointer(
        programInfo.inLocations.aNormal,
        3,
        gl.FLOAT,
        0,
        0,
        0
    );

    gl.enableVertexAttribArray(programInfo.inLocations.aNormal);
}
//#endregion

