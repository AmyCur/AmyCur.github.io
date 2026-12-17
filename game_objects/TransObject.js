"use strict";

class TransObject {


    static default = () => new TransObject
        ({
            transform: Transform.default(),
            velocity: {
                current: Vector3.zero(),
                min: -300,
                max: 300
            },
            components: {
                collider: null,

            },
            properties: {
                name: "Unnamed TransObject",
                static: true,
            }
        })

    transform;
    components;
    properties;
    drag = new Vector3(0.9, 0.9, 0.9);
    // transform = Transform.default(), velocity = Vector3.zero(), components, properties

    constructor(transObj) {
        this.transform = transObj.transform;
        this.components = transObj.components;
        this.properties = transObj.properties;
        this.velocity = transObj.velocity;
        if (transObj.properties?.static !== undefined) this.properties.static = true;

    }

    GetCorners() {
        const cp = this.transform.position;
        const scale = this.transform.scale;

        const corners = [
            // Bottom Front Left
            new Vector3(cp.x - (scale.x / 2), cp.y - (scale.y / 2), cp.z - (scale.z / 2)),

            // Top Back Right
            new Vector3(cp.x + (scale.x / 2), cp.y + (scale.y / 2), cp.z + (scale.z / 2)),
        ]

        return corners;
    }

    IsColliding() {

        if (this.properties.static == undefined || this.properties.static == true) return false;

        const cv = this.velocity.current;
        const range = 2;

        const faces = [
            new Vector3(this.transform.scale.x / 2, 0, 0),
            new Vector3(-this.transform.scale.x / 2, 0, 0),
            new Vector3(0, this.transform.scale.y / 2, 0),
            new Vector3(0, -this.transform.scale.y / 2, 0),
            new Vector3(0, 0, this.transform.scale.z / 2),
            new Vector3(0, 0, -this.transform.scale.z / 2),
        ]

        // console.log(faces);

        for (const face of faces) {

            const cardinality = new Vector3(
                Math.sign(face.x),
                Math.sign(face.y),
                Math.sign(face.z)
            );


            const sp = VectorUtil.Add(face, this.transform.position);

            const ray = Raycast.ShootRay({
                increments: 100,
                trans: this,
                startPos: sp,
                direction: cardinality,
                maxRange: range,
            })

            if (ray != null && ray.properties.raycasable != false && !ray.components.collider?.trigger && ray!=this) {
                if (cardinality.x === -1) cv.x = MathUtil.clamp(cv.x, 0, 10_000);
                if (cardinality.x === 1) cv.x = MathUtil.clamp(cv.x, -10_000, 0);

                if (cardinality.y === -1 || this.Grounded()) cv.y = MathUtil.clamp(cv.y, 0, 10_000);
                if (cardinality.y === 1) cv.y = MathUtil.clamp(cv.y, -10_000, 0);

                if (cardinality.z === -1) cv.z = MathUtil.clamp(cv.z, 0, 10_000);
                if (cardinality.z === 1) cv.z = MathUtil.clamp(cv.z, -10_000, 0);

            }


        }

        this.velocity.current = cv;

        return false;
    }

    ClampVelocityByCollision() {
        // if (this.IsColliding()) return Vector3;
        // this.IsColliding();
        return this.velocity.current;

    }

    Move() {


        // If colliding after movement (i.e object spawned on mobing object without collision checking) move backwards
        if (this.IsColliding()) {
            this.transform.position = VectorUtil.Subtract(this.transform.position, this.velocity.current);
            if(objects.mesh.enemies.includes(this)) console.log("Col");
        }
        this.transform.position.Add(this.ClampVelocityByCollision());

    }

    HandleVelocity() {
        this.ReduceVelocity();
        this.Move();
    }

    ClampVelocityVector(vec) {

        const min = this.velocity.min === undefined ? -10 : this.velocity.min;
        const max = this.velocity.max === undefined ? 10 : this.velocity.max;

        return VectorUtil.ClampVectorByLength(vec, min, max);
    }

    AddVelocity(nv) {
        const currentVelocityVector = this.ClampVelocityVector(VectorUtil.Add(this.velocity.current, nv));
        this.velocity.current = currentVelocityVector;
    }


    ReduceVelocity() {


        this.velocity.current = VectorUtil.MultiplyVector(this.velocity.current, this.drag)

        if (MathUtil.magnitude(this.velocity.current.x) <= 0.01) this.velocity.current.x = 0;
        if (MathUtil.magnitude(this.velocity.current.y) <= 0.01) this.velocity.current.y = 0;
        if (MathUtil.magnitude(this.velocity.current.z) <= 0.01) this.velocity.current.z = 0;
    }

    Grounded() {
        const obj = Raycast.ShootRay({
            startPos: this.transform.position,
            direction: Vector3.down(),
            maxRange: this.transform.scale.y / 2 + 5,
            trans: this
        });


        if (obj !== null && !obj.components.collider?.isTrigger && obj.properties.raycasable) {
            this.transform.position.y + obj.transform.position.y;
        }


        return obj !== null && !obj.components.collider?.isTrigger && obj.properties.raycastable;
    }
}