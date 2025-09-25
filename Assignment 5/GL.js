/*glsl*/
class GL
{
    constructor()
    {
        var canvas = document.getElementById('Canvas');
        this.gl = canvas.getContext("webgl");

        if (!this.gl) {
            console.log('WebGL not supported, falling back on experimental-webgl');
            this.gl = canvas.getContext('experimental-webgl');
        }

        if (!this.gl) {
            console.error('Your browser does not support WebGL');
            return;
	    }

        //Make Shaders
        var vertexShader = this.gl.createShader(this.gl.VERTEX_SHADER);
        var fragmentShader = this.gl.createShader(this.gl.FRAGMENT_SHADER);
    
        this.gl.shaderSource(vertexShader, document.getElementById("vertexShader").text);
        this.gl.shaderSource(fragmentShader, document.getElementById("fragmentShader").text);
        

        // Compile Shaders (Like in C/C++)
        this.gl.compileShader(vertexShader);
        if (!this.gl.getShaderParameter(vertexShader, this.gl.COMPILE_STATUS)) {
            console.error('ERROR compiling vertex shader!', this.gl.getShaderInfoLog(vertexShader));
            this.gl.deleteShader(vertexShader);
            return;
        }
    
        this.gl.compileShader(fragmentShader);
        if (!this.gl.getShaderParameter(fragmentShader, this.gl.COMPILE_STATUS)) {
            console.error('ERROR compiling fragment shader!', this.gl.getShaderInfoLog(fragmentShader));
            this.gl.deleteShader(fragmentShader);
            return;
        }


        // Make a Program and Link
        this.program = this.gl.createProgram();
        this.gl.attachShader(this.program, vertexShader);
        this.gl.attachShader(this.program, fragmentShader);
        this.gl.linkProgram(this.program);

        if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
            console.error('ERROR linking program!', this.gl.getProgramInfoLog(this.program));
            return;
        }
        this.gl.validateProgram(this.program);
        if (!this.gl.getProgramParameter(this.program, this.gl.VALIDATE_STATUS)) {
            console.error('ERROR validating program!', this.gl.getProgramInfoLog(this.program));
            return;
        }

	    this.createBuffer();
    }

    createBuffer()
    {
        
        this.vertexBuffer = [];

        this.triangleVertexBufferObject = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.triangleVertexBufferObject);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.vertexBuffer), this.gl.DYNAMIC_DRAW);

        var positionAttribLocation = this.gl.getAttribLocation(this.program, 'vertPosition');
        var colorAttribLocation = this.gl.getAttribLocation(this.program, 'vertColor');
        
        this.gl.vertexAttribPointer(
            positionAttribLocation, // Attribute location
            3, // Number of elements per attribute
            this.gl.FLOAT, // Type of elements
            this.gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            0 // Offset from the beginning of a single vertex to this attribute
        );

        this.gl.vertexAttribPointer(
            colorAttribLocation, // Attribute location
            3, // Number of elements per attribute
            this.gl.FLOAT, // Type of elements
            this.gl.FALSE,
            6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
            3 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
        );

        this.gl.enableVertexAttribArray(positionAttribLocation);
        this.gl.enableVertexAttribArray(colorAttribLocation);

        //
        // Main render loop
        //
        this.gl.useProgram(this.program);
        
    }
    
    RenderD(offset, r, g, b)
    {        
        this.vertexBuffer = [
            //X + offset    Y    Z        
            offset + -0.85, 0.75, 0,      r, g, b,
            offset + -0.85, -0.75, 0,     r, g, b,
            offset + -0.75, 0.75, 0,      r, g, b,
            offset + -0.75, -0.75, 0,     r, g, b,

            offset + -0.75, 0.75, 0,      r, g, b,
            offset + -0.4, 0, 0,          r, g, b,
            offset + -0.8, 0.7, 0,        r, g, b,
            offset + -0.45, -0.05, 0,     r, g, b,
            
            offset + -0.75, -0.75, 0,    r, g, b,
            offset + -0.4, 0, 0,         r, g, b,
            offset + -0.8, -0.7, 0,      r, g, b,
            offset + -0.45, 0.05, 0,     r, g, b
        ];

        //this.gl.drawArrays(this.gl.POINTS, 0, this.vertexBuffer.length / 6);
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.triangleVertexBufferObject);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.vertexBuffer), this.gl.STATIC_DRAW);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 4, 4);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 8, 4);
    }

    RenderK()
    {
        this.vertexBuffer = [
            //X     Y    Z        
            -0.3, 0.75, 0,              0, 1, 0,
            -0.3, -0.75, 0,             0, 1, 0,
            -0.25, 0.75, 0,             0, 1, 0,
            -0.25, -0.75, 0,            0, 1, 0,

            -0.255, 0, 0,               0, 1, 0,
            -0.3, 0, 0,                 0, 1, 0,
            0.3, 0.75, 0,               0, 1, 0,
            0.25, 0.75, 0,              0, 1, 0,
            
            -0.255, 0, 0,               0, 1, 0,
            -0.3, 0, 0,                 0, 1, 0,
            0.3, -0.75, 0,               0, 1, 0,
            0.25, -0.75, 0,              0, 1, 0,

        ];
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.triangleVertexBufferObject);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.vertexBuffer), this.gl.STATIC_DRAW);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 4, 4);
        this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 8, 4);

    }

}