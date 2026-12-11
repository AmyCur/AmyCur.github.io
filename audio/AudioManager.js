 const AudioManager = {
  clips: [],
  audioContext: new AudioContext(),
  baseAudioHolder: document.getElementById("AudioHolder"),
  loopAudioHolder: document.getElementById("LoopAudioHolder"),
  audioEnabled: false,

  CreateNewAudioElement(data) {
    const na = document.createElement("audio");

    if (data.loop) this.loopAudioHolder.appendChild(na);
    else this.baseAudioHolder.appendChild(na);

    na.src = data.url;
    return na;
  },

  PlayAudio(data) {
    if(!this.audioEnabled) return;
 
    if(data.loop===undefined) data.loop=false;
    
    const na = this.CreateNewAudioElement(data);

    const track = this.audioContext.createMediaElementSource(na);
    track.connect(this.audioContext.destination);
    na.play();

    this.clips.push({
      clip: na,
      name: data.url.split("/").at(-1),
    })

  }
}