"using strict";

class ParticleSystem extends TransObject {
  constructor(data) {
    super({
      transform: data.transform,
      components: {},
      properties: {
        name: "New Particle System",
        static: false,
      },
      velocity: {
        current: Vector3.zero(),
        min: -30,
        max: 30
      }
    })

    this.numParticles = data.numParticles;
    this.particles = [];
    this.gravity = data.gravity;
    this.lifeTime=data.lifeTime;
    this.currentLifetime=0;
    this.texture = data.texture;

    this.CreateParticles();

    objects.particles.systems.push(this);
  }

  Update() {
    this.UpdateParticles();
    this.ReduceParticleLifeTimes();
  }

  ReduceParticleLifeTimes() {
    for (const p of this.particles) {
      this.currentLifetime+=Global.Time.deltaTime/10;

      if(this.currentLifetime>=this.lifeTime){
        objects.RemoveItemFromArray(p, objects.mesh.other)
        objects.RemoveItemFromArray(p, this.particles)
      }
    }

    if(this.particles.length===0) objects.RemoveItemFromArray(this, objects.particles.systems);
  }

  UpdateParticles() {
    this.gravity*=1.001;
    for (const p of this.particles) {
      const div = MathUtil.clamp(this.currentLifetime, 1, 10000)*10;
      let nva = new Vector3(0, -this.gravity, 0);

      nva = VectorUtil.Add(nva, new Vector3(p.dir.x/div, 0, p.dir.z/div));
      p.velocity.current = VectorUtil.Add(p.velocity.current, nva);
  }
  }

  CreateParticles() {
    for (let i = 0; i < this.numParticles; i++) {
      const newParticle = MeshCreator.CreateMesh({
        shape: "cube",
        transform: Transform.default().SetPosition(this.transform.position),
        properties: {
          name: "New particle",
          raycastable: false,
          texture: this.texture,
          targetSize: 2,
        },
        components: {
          collider: null,
        },
        velocity: {
          current: new Vector3(0, 2, 0)
        },
        targetArray: (v) => {
          objects.mesh.other.push(v)
        },

        dir: new Vector3(Math.random() * (Math.random() > 0.5 ? 1 : -1), 0, Math.random() * (Math.random() > 0.5 ? 1 : -1))
      });

      this.particles.push(newParticle);

    }


  }
}
