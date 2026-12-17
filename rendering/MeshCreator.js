
const MeshCreator = {

  Pow(x) {
    return 2 ** x;
  },

  UpdateTexCoordData(mesh, data) {
    const nt = data.texCoord;

    if (mesh.properties.targetSize === undefined) mesh.properties.targetSize = 3;

    const sc = VectorUtil.Dividef(mesh.transform.scale, 100 / this.Pow(mesh.properties.targetSize));

    // Note: trial and error

    // Front
    nt[2] *= sc.x;
    nt[4] *= sc.x;
    nt[5] *= sc.y;
    nt[7] *= sc.y;
    // Back
    nt[2 + 8] *= sc.y;
    nt[4 + 8] *= sc.y;
    nt[5 + 8] *= sc.x;
    nt[7 + 8] *= sc.x;

    // Top
    nt[2 + 16] *= sc.z;
    nt[4 + 16] *= sc.z;
    nt[5 + 16] *= sc.x;
    nt[7 + 16] *= sc.x;

    // Bottom
    nt[2 + 24] *= sc.z;
    nt[4 + 24] *= sc.z;
    nt[5 + 24] *= sc.x;
    nt[7 + 24] *= sc.x;

    // Right
    nt[2 + 32] *= sc.y;
    nt[4 + 32] *= sc.y;
    nt[5 + 32] *= sc.z;
    nt[7 + 32] *= sc.z;

    //Left
    nt[2 + 40] *= sc.z;
    nt[4 + 40] *= sc.z;
    nt[5 + 40] *= sc.y;
    nt[7 + 40] *= sc.y;

    return nt;
  },

  CreateStandardMesh(meshData) {
    // Takes in a texture, and a transform

    if(meshData.shape===undefined) meshData.shape="cube";

    return MeshCreator.CreateMesh({
      shape: meshData.shape,
      properties: {
        raycastable: true,
        name: "StandardObject",
        texture: meshData.texture,
        targetSize: meshData.targetSize,
      },
      components: {
        collider: BoxCollider.default(),
      },
      transform: meshData.transform,
      velocity: {
        current: Vector3.zero(),
      },
      targetArray: (v) => {
        if (meshData.targetArray != undefined) meshData.targetArray(v);
        else objects.mesh.static.push(v);
      },
    })
  },



  CreateMesh(meshData) {
    const m = {};
    m.inTexture = meshData.properties.texture;

    const bufferData = GetShape(meshData.shape);

    if (meshData.tileType !== "clamp") bufferData.texCoord = this.UpdateTexCoordData(meshData, bufferData);


    const bufferInstance = this.CreateBuffer(bufferData);

    if (meshData.properties === undefined) meshData.properties = Mesh.defaultProperties();
    if (meshData.components === undefined) meshData.components = {};



    for (const prop in meshData) {
      m[prop] = meshData[prop];
    }


    m["bufferData"] = bufferData;

    m["buffers"] = new Buffer(
      bufferInstance.positionBuffer,
      bufferInstance.textureBuffer,
      bufferInstance.indexBuffer,
      bufferInstance.normalBuffer
    );


    const mesh = new Mesh(m);



    if (meshData.targetArray !== undefined) meshData.targetArray(mesh);
    // if(mesh.properties.name==="Button") console.log(mesh);

    return mesh;
  },

  CreateBuffer(data) {
    const positionBuffer = this.CreatePositionBuffer(data.position);
    const textureBuffer = this.CreateTextureBuffer(data.texCoord);
    const indexBuffer = this.CreateIndexBuffer(data.index);
    const normalBuffer = this.CreateNormalBuffer(data.normal)

    return {
      positionBuffer: positionBuffer,
      textureBuffer: textureBuffer,
      indexBuffer: indexBuffer,
      normalBuffer: normalBuffer,
    };
  },

  CreateNormalBuffer(normals) {
    const normalBuffer = Global.gl.createBuffer();

    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, normalBuffer);

    Global.gl.bufferData(Global.gl.ARRAY_BUFFER, new Float32Array(normals), Global.gl.STATIC_DRAW);

    return normalBuffer;
  },

  CreatePositionBuffer(positions) {
    // Create a buffer for the square's positions.
    const positionBuffer = Global.gl.createBuffer();

    // Select the positionBuffer as the one to apply buffer
    // operations to from here out.
    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, positionBuffer);



    // Now pass the list of positions into WebGL to build the
    // shape. We do this by creating a Float32Array from the
    // JavaScript array, then use it to fill the current buffer.
    Global.gl.bufferData(Global.gl.ARRAY_BUFFER, new Float32Array(positions), Global.gl.STATIC_DRAW);

    return positionBuffer;
  },


  CreateTextureBuffer(texCoords) {
    const textureCoordBuffer = Global.gl.createBuffer();
    Global.gl.bindBuffer(Global.gl.ARRAY_BUFFER, textureCoordBuffer);


    Global.gl.bufferData(
      Global.gl.ARRAY_BUFFER,
      new Float32Array(texCoords),
      Global.gl.STATIC_DRAW,
    );

    return textureCoordBuffer;
  },


  CreateIndexBuffer(indices) {
    const indexBuffer = Global.gl.createBuffer();
    Global.gl.bindBuffer(Global.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);

    // This array defines each face as two triangles, using the
    // indices into the vertex array to specify each triangle's
    // position.


    // Now send the element array to GL

    Global.gl.bufferData(
      Global.gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      Global.gl.STATIC_DRAW
    );

    return indexBuffer;
  }
}

