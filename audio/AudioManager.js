
const AudioManager = {
  clips: [],
  audioContext: new AudioContext(),
  baseAudioHolder: document.getElementById("AudioHolder"),
  loopAudioHolder: document.getElementById("LoopAudioHolder"),
  audioEnabled: true,

  CreateNewAudioElement(data) {
    const na = document.createElement("audio");

    if (data.loop) this.loopAudioHolder.appendChild(na);
    else this.baseAudioHolder.appendChild(na);

    na.src = data.url;
    na.id = Math.random();
    return na;
  },

  AdjustAudioLevels() {

    const pp = player.transform.position;

    for (const clip of this.clips) {
      // If it doesnt have a world position
      if (clip?.position == undefined) continue;

      const playerDistance = VectorUtil.GetLength(VectorUtil.Subtract(pp, clip.position));

      const playerInLine = Raycast.ShootRay({
        increments: 20,
        startPos: clip.position,
        direction: VectorUtil.Normalize(VectorUtil.Subtract(pp, clip.position)),
        maxRange: playerDistance,
      }) == null;


      clip.clip.volume = MathUtil.clamp(MathUtil.lerp(0, 1, 1 - playerDistance / clip.fallOffRange) - (playerInLine ? 0 : .4), 0, 1);

    }
  },

  PruneEmptyAudioClips() {
    for (const clip of this.clips) {
      if (clip.clip.ended) {
        if (!clip.loop) {
          this.baseAudioHolder.removeChild(clip.clip);
        }

        objects.RemoveItemFromArray(clip, this.clips);
      }
    }
  },

  Update() {
    this.AdjustAudioLevels();
    this.PruneEmptyAudioClips();
  },

  StopAudio(d) {
    this.clips.forEach((clip) => {
      if (clip.name == d) {
        clip.clip.pause();
      }
    })
  },


  PlayAudio(data) {
    if (!this.audioEnabled) return null;

    if (data.loop === undefined) data.loop = false;

    const audioElem = this.CreateNewAudioElement(data);
    audioElem.loop = data.loop;

    audioElem.preservesPitch = false;


    if (data.pitch != undefined) audioElem.playbackRate = 1 + ((1 - (Math.random() / 2)) / 5);

    const track = this.audioContext.createMediaElementSource(audioElem);
    track.connect(this.audioContext.destination);

    audioElem.play();


    const d = data;
    d.clip = audioElem;
    d.name = data.url.split("/").at(-1).split(".")[0];
    d.fallOffRange = data.fallOffRange !== undefined ? data.fallOffRange : 500;


    this.clips.push(d);

    return d;

  }
}