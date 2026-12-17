
"use strict";

class Player extends TransObject {
    idle = false;
    state = "walking"
    t = 0;


    // The player is special because theyre not actually a rendered thing, hence the no scale or rotation
    constructor(data) {

        super({
            transform: data.transform,
            components: {},
            properties: {
                name: "Player",
                static: false,
            },
            velocity: {
                current: Vector3.zero(),
                min: -30,
                max: 30
            }
        })

        this.properties.static = false;

        this.text = {
            position: document.getElementById("player-pos"),
            health: document.getElementById("Health"),
            stamina: document.getElementById("Stamina"),
            dev: document.getElementById("dev"),
        }

        this.gravityScale = 0.05;
        this.jumping = false;
        this.movementMode = "normal";

        this.movementStates = {
            dashed: false,
            jumped: false,
            slammed: false,

            UpdateState(state) {
                this[state] = true;
                setTimeout(() => this[state] = false, 300)
            }
        }

        //! Health
        //
        //
        //

        this.health = 100

        this.jumpForce = data.jumpForce;
        this.godMode = false;
        this.devMode = false;
        this.sprinting = false;

        this.angle = 0;

        this.speed = {
            base: 0.7,
            sprint: 0.8,
            current: 0.5,
            length: () => VectorUtil.GetLength(this.velocity.current)
        };
        this.stamina = 100;

        this.attackRange = 100;

        this.drag = new Vector3(0.7, 0.9, 0.7);
        this.entity = true;

        objects.trans.core.push(this);





        this.attack = new Attack(0.3, 10, () => {
            if (!this.dead) {
                const attackDir = camera.forward;

                AudioManager.PlayAudio({
                    url: sounds.Explosion,
                    pitch: true,
                })

                const hitObj = Raycast.ShootRay({
                    startPos: new Vector3(player.transform.position.x, player.transform.position.y + camera.transform.position.y, player.transform.position.z),
                    direction: attackDir,
                    maxRange: this.attackRange
                });

                if (hitObj != null) {
                    new ParticleSystem({
                        transform: Transform.default().SetPositionf(
                            hitObj.hitPos.x,
                            hitObj.hitPos.y,
                            hitObj.hitPos.z
                        ),
                        gravity: 0.05,
                        lifeTime: 1,
                        texture: hitObj.inTexture,
                        numParticles: 3
                    })

                    if (objects.mesh.enemies.includes(hitObj)) {
                        hitObj.health -= 10;
                        if (hitObj.health <= 0) {
                            objects.RemoveItemFromArray(hitObj, objects.mesh.enemies);
                        }
                    }
                    else {

                        if (hitObj.properties.destructable?.can) {

                            if (hitObj.properties.destructable.On != undefined) hitObj.properties.destructable.On();

                            objects.RemoveItemFromArray(hitObj, objects.mesh.static);
                            objects.RemoveItemFromArray(hitObj, objects.mesh.transparent);
                            if (hitObj.properties.destructable.sound != undefined) {
                                AudioManager.PlayAudio({
                                    url: hitObj.properties.destructable.sound
                                })
                            }
                        }
                    }

                }

           


                this.attack.Cooldown();
            }

        });
    }

    Die() {
        this.dead = true;
        let t = 0;
        const cp = camera.transform.position.y;

        const interval = setInterval(() => {
            camera.transform.position = new Vector3(camera.transform.position.x, MathUtil.lerp(cp, 0, t), camera.transform.position.z);
            t += 0.005;
            if (t >= 1) clearInterval(interval);
        }, 0)

    }

    TakeDamage(damage) {
        if (!this.godMode) this.health -= damage;
        if (this.health <= 0 && !this.dead) this.Die();
    }

    Attack() {
        this.attack.CheckCD();
    }

    Moving() {
        return this.velocity > 0.1;
    }

    Slam() {
        const mv = this.velocity.min;
        this.velocity.min = -100;
        this.velocity.current = Vector3.zero();
        this.AddVelocity(new Vector3(0, -30, 0));
        const invoker = setInterval(() => {
            if (this.Grounded()) {
                this.velocity.min = mv;
                clearInterval(invoker);
            }
        }, 200)
    }


    Create() {

    }

    Dash() {
        this.movementStates.UpdateState("dashed");

        this.gravityScale = 0.05;
        const backwards = input.forwards(camera.transform.rotation.x);
        const forwards = VectorUtil.Invert(input.forwards(camera.transform.rotation.x));
        const left = backwards.Rotate(90);
        const right = VectorUtil.Invert(left);
        const movementVector = new Vector2(0, 0);

        if (input.GetKey("KeyA")) movementVector.Add(left)

        if (input.GetKey("KeyD")) {
            movementVector.Add(right)
        }

        if (input.GetKey("KeyS")) {
            movementVector.Add(backwards);
        }
        else {
            movementVector.Add(forwards);

        }

        this.AddVelocity(VectorUtil.Multiply(VectorUtil.Normalize(movementVector.ToVector3()), 200));
    }

    HandleSprinting() {
        if (!this.Grounded()) {
            this.stamina += 0.1;
        }
        else {
            if (!this.Moving()) {
                this.stamina += 0.1;
            }
            else {
                this.stamina += 0.025;
            }
        }


        this.sprinting = input.GetKey("ShiftLeft") && this.Grounded() && this.stamina > 0;

        if (this.sprinting) {
            this.speed.current = this.speed.sprint;

            if (this.Moving()) this.stamina -= 0.2;
        }
        else {

            this.speed.current = this.speed.base;
        }

        this.stamina = MathUtil.clamp(this.stamina, 0, 100)
    }


    GetMovementInput() {

        this.HandleSprinting();

        const forwards = input.forwards(camera.transform.rotation.x);

        const backwards = VectorUtil.Invert(forwards);
        const right = forwards.Rotate(270);
        const left = VectorUtil.Invert(right);

        const movementVector = new Vector2(0, 0);

        if (input.GetKey("KeyW")) {

            movementVector.Add(backwards);
        }
        if (input.GetKey("KeyS")) {


            movementVector.Add(forwards);
        }
        if (input.GetKey("KeyD")) {
            movementVector.Add(right);
        }
        if (input.GetKey("KeyA")) {
            movementVector.Add(left);
        }

        // 0.1 of leeway to avoid floating point imprecision
        if (VectorUtil.GetLength(this.velocity.current) > 0.1 && player.Grounded()) input.angle += 0.5;
        if (!player.Grounded()) input.angle = 0;
        // if(this.GetKey("Space")) 

        // console.log(movementVector);


        return VectorUtil.Multiply(VectorUtil.Normalize(movementVector.ToVector3()), this.speed.current * (MathUtil.clamp(player.health / 100, 0.6, 1)));
    }


    Gravity() {
        if (this.Grounded()) {
            this.gravityScale = 0.05;
            // this.transform.position.y = 0;
        }

        else {
            this.gravityScale *= 1.05


            this.AddVelocity(new Vector3(0, -this.gravityScale, 0));
        }
    }

    Jump() {
        AudioManager.PlayAudio({
            url: sounds.Stone_Jump,
            pitch: true,
        })

        this.movementStates.UpdateState("jumped");

        this.gravityScale = 0.05;

        const iv = setInterval(() => {
            if (this.Grounded()) {
                AudioManager.PlayAudio({
                    url: sounds.Stone_Land,
                })
                clearInterval(iv);
            }
        }, 20)


        if (!this.jumping) {
            this.AddVelocity(new Vector3(0, this.jumpForce, 0));

            if (this.movementStates.dashed === true) {

                this.drag = new Vector3(0.8, 0.9, 0.8);

                const invoker = setInterval(() => {
                    if (this.Grounded()) {
                        this.drag = new Vector3(0.7, 0.9, 0.7);

                        clearInterval(invoker);
                    }
                }, 200)
            }
        }



        this.jumping = true;
        setTimeout(() => this.jumping = false, 600);
    }

    GetCollisions() {
        return ColliderUtils.IsColliding(this.transform.position, Vector3.zero);
    }

    GetTriggerHits(rayObj) {
        const medKit = rayObj?.components.medKit;
        if (medKit !== undefined && this.health !== 100) {
            objects.RemoveItemFromArray(rayObj, objects.mesh.other);
            player.health += medKit.heal;
        }
        else {
            try { rayObj?.OnRaycast(); }
            catch { }
        }
    }




    Update() {

        if(input.GetKeyThisFrame("KeyU")) this.TakeDamage(10);

        // this.GetCurrentTile();
        // camera.transform.rotation.x += (Global.Time.Trigonometry.PositiveSecDeltaTime(1))*MathUtil.Deg2Rad;

        // this.health=(Global.Time.Trigonometry.PositiveCosDeltaTime(1)*100);

        if (input.GetKeyThisFrame("KeyG")) console.log(this.transform.position);

        if (this.transform.position.y < 1000) {
            this.velocity.current = Vector3.zero();
            this.transform.position = new Vector3(2500, 2600, 2500);
        }

        this.health = MathUtil.clamp(this.health, 0, 100);



        if (!this.dead) {
            this.Gravity();
            this.UpdatePosition();

            if (input.GetKeyThisFrame("ShiftLeft")) this.Dash();
            // if (input.GetKeyThisFrame("ControlLeft")) this.Slam();
            if (input.GetKeyThisFrame("Space") && (player.Grounded() && !this.jumping)) player.Jump();

            this.angle++;

            if (this.angle >= 360) this.angle = 0;

            const rayObj = Raycast.ShootRay({
                startPos: this.transform.position,
                direction: Vector3.down(),
                maxRange: 2
            });

            this.GetTriggerHits(rayObj);


            if (MathUtil.magnitude(Math.round(Math.sin(input.angle) * 30) / 30) === 0.5 && VectorUtil.GetLength(this.velocity.current) > 1) {

                const sa = [
                    sounds.foley_footstep_vinyl_1,
                    sounds.foley_footstep_vinyl_2,
                    sounds.foley_footstep_vinyl_3,
                    sounds.foley_footstep_vinyl_4,
                ]

                AudioManager.PlayAudio({
                    url: sa[Random.RandInt(0, sa.length - 1)]
                })
            }


        }

        for (let key in input.keysDownThisFrame) {
            input.keysDownThisFrame[key] = false;
        }

    

        // if (this.transform.position.x >= 3250 && !platformMoved) {
        //     platformMoved = true;

        //     const plat = objects.FindFirstByName("Plat", objects.mesh.other);

        //     Global.Time.LerpOverTime(plat.transform.position, VectorUtil.Add(plat.transform.position, VectorUtil.MultiplyVector(new Vector3(0, -2, 0), tileSize)), {
        //         update: (v) => plat.transform.position = v,
        //         start: () => plat.properties.static = false,
        //         end: () => {
        //             CreateTileWithOffset(new Vector3(8, -2, 0), "Brick_20")
        //             objects.RemoveItemFromArray(plat, objects.mesh.other);
        //         },
        //     }, 5_000)

        //     console.log(plat);
        // }

    }

    UpdatePosition() {
        this.AddVelocity(this.GetMovementInput());
    }

}

const player = new Player(
    {
        transform: Transform
            .default()
            .SetPositionf((0 + 25) * 100, (1 + 25) * 100, (0 + 25) * 100)
            // .SetPositionf((10 + 25) * 100, (-1 + 25) * 100, (0 + 25) * 100)
            .SetScalef(5, 20, 5),
        jumpForce: 8,
    }
);