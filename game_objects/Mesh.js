
"use strict";

class Mesh extends TransObject {
    static default = () => new Mesh(
        Buffer.default(),
        Transform.default(),
    )

    static defaultProperties() {
        return {
            name: "Kevin",
            raycastable: true,
            texture: undefined
        }
    };

    InitModelMatrix() {
        const mm = new Mat4();

        mm.translate([this.transform.position.x, this.transform.position.y, this.transform.position.z]);

        mm.rotate([1, 0, 0], this.transform.rotation.x);
        mm.rotate([0, 1, 0], this.transform.rotation.y);
        mm.rotate([0, 0, 1], this.transform.rotation.z);

        mm.scale([this.transform.scale.x / 2, this.transform.scale.y / 2, this.transform.scale.z / 2]);



        return mm;
    }

    constructor(mesh) {

        super({
            transform: mesh.transform,
            velocity: mesh.velocity,
            components: mesh.components,
            properties: mesh.properties
        });

        this.buffers = mesh.buffers;

        this.bufferData = mesh.bufferData;

        this.components = mesh.components;
        this.properties = mesh.properties;
        this.OnRaycast = mesh.OnRaycast;

        this.update = mesh.update;



        // Gives the ability to parse whatever variable is required 
        // for extra functionality.
        // Also parses junk data that is not needed on the mesh (not really a problem)
        for (const prop in mesh) {
            if (!this.hasOwnProperty(prop)) this[prop] = mesh[prop];
        }

        if (mesh.properties.texture !== undefined) {
            this.texture = textures.loadTexture({
                url: mesh.properties.texture,
            });
        }

        else {
            this.texture = textures.loadTexture({
                url: textures.paths.null,
            });
        }

        if (mesh.properties.transTexture !== undefined) {
            this.transTexture = textures.loadTexture({
                url: mesh.properties.transTexture
            })
        }
        else {
            this.transTexture = textures.loadTexture({
                url: "assets/Base_Trans.png",
            })
        }

    }

    ShouldRender() {
        const pp = player.transform.position;
        const pos = this.transform.position;

        return VectorUtil.GetLength(VectorUtil.Subtract(pos, pp)) < Global.renderDistance
    }

    IsEnemy() {
        if (this.components === undefined) return false;
        return Object.hasOwn(this.components, "enemy");
    }
}