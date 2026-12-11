
// Static class
 class Global {
  static gl
  static canvas
  static programInfo
  // This should be 400
  static renderDistance = 600; 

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
      let dt = this.deltaTime*1000;

      const invoker = setInterval(() => {
        dt = this.deltaTime*1000;
        t+=dt/increments;

        if(t>1) t=1;
        console.log(t);

        const c = new Vector3(
          MathUtil.lerp(a.x, b.x, t),
          MathUtil.lerp(a.y, b.y, t),
          MathUtil.lerp(a.z, b.z, t)
        )

        funcs.update(c);

        if(t>=1) {
          funcs.end();
          clearInterval(invoker);
        }

      }, (time*dt)/increments)
    }
  }
}

