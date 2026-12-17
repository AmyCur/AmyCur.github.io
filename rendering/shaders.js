
const vsSource = `#version 300 es
    in vec4 aVertexPosition;
    in vec2 aTextureCoord;
    in highp vec3 aNormal;
    in vec3 aVertexNormal;

    uniform mat4 normalMatrix;

    uniform mat4 uModelViewMatrix;
    uniform mat4 uProjectionMatrix;
    uniform mat4 uModelMatrix;

    in highp vec3 aPosition;
    out highp vec3 vPosition;
    
    out highp vec3 vNormal;

    out highp vec2 vTextureCoord;

    void main() {
        vNormal = normalize(mat3(transpose(inverse(uModelMatrix))) * aNormal);
        vTextureCoord = aTextureCoord;
        vPosition = vec3(uModelMatrix * aVertexPosition);
        gl_Position = uProjectionMatrix * uModelViewMatrix * uModelMatrix  * aVertexPosition;
    }
`;

const fsSource = `#version 300 es

    struct Light {
        mediump vec3 position;
        mediump vec3 colour;
        mediump float constant;
        mediump float linear;
        mediump float quadratic;
    };

    in highp vec2 vTextureCoord;
    in highp vec3 vNormal;
    in highp vec3 vPosition;

    uniform sampler2D uTexture;
    uniform sampler2D uTransparency;

    uniform lowp float uHealth;
    uniform lowp float uDepth;

    uniform highp vec3 uLightPosition;
    uniform lowp vec3 uLightColor;
    uniform lowp vec3 uPlayerPosition;

    uniform highp float uKd;
    uniform mediump vec3 uCameraPosition;
    uniform lowp float uKs;
    uniform lowp float uShininess;

    const int numLights=10;

    uniform Light[numLights] uLights;

    uniform lowp float uFogFallOffRange;
    
    uniform lowp float uRand;

    const lowp vec3 color_limits = vec3(32.,32.,32.);    

    uniform mediump float uTime;

    out highp vec4 fragColor;

    uniform lowp vec2 uResolution;
    uniform lowp float uAlpha;

    const lowp float PIXEL_SIZE = 10.;
    const lowp float CELL_PIXEL_SIZE = 5. * PIXEL_SIZE;

    uniform lowp float uConstant;
    uniform lowp float uLinear;
    uniform lowp float uQuadratic;

    lowp float cot(lowp float theta){
        return 1. / tan(theta);
    }

    lowp float sec(lowp float theta){
        return 1. / cos(theta);
    }

    lowp float csc(lowp float theta){
        return 1. / sin(theta);
    }

    lowp float CalculateDither(lowp vec2 a){
        a = floor(a);
        return fract(a.x/2. + a.y/3. * a.y/0.75);
    }

    lowp float ScrollingBars(lowp vec2 a){
        a = floor(a)+cos(uTime);
        return fract(a.y/2. + a.y/2. * a.y/0.75);
    }

    void DarkenByDepth(inout highp vec4 tc){
        lowp float depth = length(uCameraPosition-vPosition)/uFogFallOffRange;

        // highp vec4 ctc = tc;

    


        tc=mix(
            tc, 
            mix(
                vec4(0,0,.2, uAlpha==1. ? 1. : 0.), 
                vec4(1.,0.,0., tc.a), 
                1.-uHealth), 
            clamp(depth, 0., 1.));
        
        // for(int i = 0; i < numLights; i++){
        //     Light l = uLights[i];
        //     lowp float lightDepth = length(uCameraPosition-vPosition+l.position)/100.;
        //     tc=mix(tc, ctc, lightDepth);
        // }
    }

    lowp vec4 BaseColor(highp vec4 tc){
        return mix(
            vec4(tc.r/2., 0. , tc.g +sin(uTime)/50., tc.a)+vec4(tc.rgb/3., tc.a), 
            tc, 
            .6
        );
    }

    void ApplyDamageColor(inout highp vec4 tc){
        lowp vec4 bc = BaseColor(tc);
        tc=mix(vec4(tc.r, 0., 0., tc.a), bc, uHealth);
    }

    lowp float rand(){
        return fract(sin(dot(vec2(uTime, uTime/300.), vec2(12.9898, 78.233))) * 43758.5453);
    }

    lowp vec3 Greyscale(highp vec4 tc){
        lowp float grey = (tc.r+tc.g+tc.b)/3.;
        
        return vec3(grey);
    }

    void ApplyLight(inout highp vec4 tc){
        highp vec3 N = normalize(vNormal);
        highp vec3 L = normalize(uLightPosition - vPosition);
        highp float diff = max(dot(N, L), 0.);

        highp vec3 V = normalize(uCameraPosition - vPosition);
        highp vec3 H = normalize(L+V);

        highp float spec = pow(max(dot(H, N), 0.), uShininess);
        highp vec4 specular = vec4(uKs * spec * uLightColor, 0.);
        highp vec4 diffuse = vec4(3. * diff * uLightColor * tc.rgb, 0.);

        lowp float distance = length(uLightPosition - vPosition);
        lowp float attenuation = 1. / (
            uConstant +
            uLinear * distance +
            uQuadratic * distance * distance
        );

        tc = vec4(tc+attenuation*(specular+diffuse));

        // tc = vec4(diffuse+uKd, tc.a);
    }
        
    void ApplyDithering(inout highp vec4 tc){
        lowp vec2 fragCoord = gl_FragCoord.xy;

        lowp float aspectRatio = uResolution.x/uResolution.y;

        lowp vec2 pixelId = floor(fragCoord / PIXEL_SIZE); 
        lowp vec2 cellId = floor(fragCoord/CELL_PIXEL_SIZE);
        lowp vec2 cellCoord = cellId*CELL_PIXEL_SIZE;

        lowp vec2 uv = cellCoord/uResolution * vec2(aspectRatio, 1.);

        lowp float dither = CalculateDither(fragCoord);
        
        lowp float ditherMult = cos(uTime*30.)/100.;
        // lowp float ditherMult = 0.;

        tc*=2.;
        tc-=vec4(vec3(dither+ditherMult),1.);
        
        tc=step(0.5, tc); 
    }

    void Glitch(inout lowp vec4 tc){
        lowp vec3 grey = Greyscale(tc);
        if(uHealth<=0.3)
        tc=vec4(mix(vec3(grey), tc.rgb, csc(step(sin(uTime*(uHealth*100.)), cot(uRand)))), tc.a);
    }

    void ApplyAlpha(inout lowp vec4 tc){
        tc = vec4(tc.rgb, tc.a);    
       
    }

    void ApplyShaders(inout highp vec4 tc){
        ApplyDamageColor(tc);
        Glitch(tc);
        ApplyDithering(tc);
        // ApplyLight(tc);
        ApplyAlpha(tc);
        DarkenByDepth(tc);
    }

    // 
    //
    //
    //
    //
    //  If you want to see the game without any post processing, comment out ApplyShaders(tc) in the main function
    //
    //
    //
    //
    //
    //

    void main() {
        highp vec4 tc = texture(uTexture, vTextureCoord);
        // highp vec4 transMap = texture(uTransparency, vTextureCoord);
        
        ApplyShaders(tc);

        fragColor = tc;
    }
`;

function InitShaders() {
    const vertexShader = loadShader(Global.gl.VERTEX_SHADER, vsSource);
    const fragmentShader = loadShader(Global.gl.FRAGMENT_SHADER, fsSource);

    // Create the shader program

    const shaderProgram = Global.gl.createProgram();
    Global.gl.attachShader(shaderProgram, vertexShader);
    Global.gl.attachShader(shaderProgram, fragmentShader);
    Global.gl.linkProgram(shaderProgram);

    // If creating the shader program failed, alert

    if (!Global.gl.getProgramParameter(shaderProgram, Global.gl.LINK_STATUS)) {
        console.warn(
            `Unable to initialize the shader program: ${Global.gl.getProgramInfoLog(
                shaderProgram,
            )}`,
        );
        return null;
    }

    return shaderProgram;
}

//
// creates a shader of the given type, uploads the source and
// compiles it.
//



function loadShader(type, source) {
    const shader = Global.gl.createShader(type);

    // Send the source to the shader object

    Global.gl.shaderSource(shader, source);

    // Compile the shader program

    Global.gl.compileShader(shader);

    // See if it compiled successfully

    if (!Global.gl.getShaderParameter(shader, Global.gl.COMPILE_STATUS)) {
        console.warn(
            `An error occurred compiling the shaders: ${Global.gl.getShaderInfoLog(shader)}`,
        );
        Global.gl.deleteShader(shader);
        return null;
    }

    return shader;
}
