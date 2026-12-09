

class Fly  {
    "use strict";
    TargetVector() {
        const cp = this.position;
        const tp = new Vector3(player.transform.position.x, -5, player.transform.position.z);

        const difference = VectorUtil.Subtract(tp, cp);

        const differenceLength = difference.Length();

        const normal = VectorUtil.Normalize(difference);

        return {
            normalized: normal,
            length: differenceLength
        };
    }

    // constructor(position, rotation , scale, maxSpeed = 0.01, intelligent = true, health = 100) {
    //     super(position, rotation, scale, maxSpeed, intelligent, health);
    // }
}

 { Fly };