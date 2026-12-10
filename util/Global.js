
// Static class
 class Global {
  static gl
  static canvas
  static programInfo
  // This should be 400
  static renderDistance = 400; 

  static mag = (v) => MathUtil.magnitude(v);

  static Time = {
    elapsed: 0,
    deltaTime: 0,

    Trigonometry: {
      SinDeltaTime: (speed = 1) => Math.sin(this.Time.elapsed * speed),
      CosDeltaTime: (speed = 1) => Math.cos(this.Time.elapsed * speed),
      TanDeltaTime: (speed = 1) => Math.tan(this.Time.elapsed * speed),

      CscDeltaTime: (speed = 1) => 1 / Math.sin(this.Time.elapsed * speed),
      SecDeltaTime: (speed = 1) => 1 / Math.cos(this.Time.elapsed * speed),
      CotDeltaTime: (speed = 1) => 1 / Math.tan(this.Time.elapsed * speed),

      // Always positive (because of sqrt)
      CrdDeltaTime: (speed = 1) => Math.sqrt(2 - (2 * this.Time.Trigonometry.CosDeltaTime(speed))),
      ExsecDeltaTime: (speed = 1) => this.Time.Trigonometry.SecDeltaTime(speed) - 1,

      PositiveSinDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.SinDeltaTime(speed)),
      PositiveCosDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.CosDeltaTime(speed)),
      PositiveTanDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.TanDeltaTime(speed)),


      PositiveCscDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.CscDeltaTime(speed)),
      PositiveSecDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.SecDeltaTime(speed)),
      PositiveCotDeltaTime: (speed = 1) => this.mag(this.Time.Trigonometry.CotDeltaTime(speed)),
    },





    LerpOverTime(a, b, funcs, time) {
      funcs.start();
      const increments = 1000;
      let t = 0;

      const v = Vector3.zero();
      
      // https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbay3jitjZXR1EYMNrjMOdw6w56eYhhmql9UFGmckB3w&s
      const invoker = setInterval(() => {
        t += (1/increments)*5;
        if (t > 1) t = 1;

        if (typeof (v) === typeof (Vector3.zero())) {
          v.x = MathUtil.lerp(a.x, b.x, t);
          v.y = MathUtil.lerp(a.y, b.y, t);
          v.z = MathUtil.lerp(a.z, b.z, t);
        }

        funcs.set(v);

        if (t >= 1) clearInterval(invoker);
      }, 1)

      funcs.end();
    }
  }
}

