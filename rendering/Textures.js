
function isPowerOf2(value) {
    return (value & (value - 1)) === 0;
}

 const textures = {
    paths: {
        stone: "assets/stone.png",
        goomba: "assets/goomba.png",
        null: "assets/null.png",
        health_pack: "assets/health_pack.png",
        tung: "./assets/tung.png",
        grass: "assets/grass.png",
        generic015: "assets/generic015p.png",
        silo2_p2: "assets/0silo2_p2.png",
        out_qunst11: "assets/out_qunst11.png",
        silo2_w1: "assets/silo2_w1.png",
        silo2_p2b: "assets/0silo2_p2b.png",
        c2a4x_c1: "assets/c2a4x_c1.png",
        c2a4x_c3: "assets/c2a4x_c3.png",
        fifties_f02: "assets/3fifties_f02.png",
        fifties_flr02c: "assets/fifties_flr02c.png",
        c1a0_labflr: "assets/c1a0_labflr.png",
        lab1_floor4: "assets/lab1_floor4.png",
        generic015n: "assets/generic015n.png",
        babfl: "assets/0babfl.png",
        babfl1: "assets/1babfl.png",
        metalwall085a: "assets/metalwall085a.png",
        koopa: "assets/koopa.png"
    },

    MakeAllTung() {
        for (const p in this.paths) {
            this.paths[p] = "/assets/tung.png"
        }

    },

    loadTexture(data) {

        const gl = Global.gl;


        const texture = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            1,
            1,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])
        );

        const image = new Image();
        image.src = data.url;

        image.onload = () => {
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);


            if (isPowerOf2(image.width) && isPowerOf2(image.height)) {
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            }
            else {
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            }
        }


        return texture;
    },

    IsPowerOf2(x) {
        return (x & (x - 1)) === 0;
    },

    GetRandomTexture() {
        const ts = [];
        for (let prop in textures.paths) {
            ts.push(prop);
        }

        // Why does this work, js is an evil, evil language
        return this.paths[ts[Random.RandInt(0, ts.length - 1)]]
    }
}
