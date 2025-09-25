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

	    this.createTriBuffer();
    }

    createTriBuffer()
    {

        var triangleVertices = 
        [ // X, Y, Z,     R, G, B
            0.0, 0.5, 0,    0.6588, 0.4863, 0.5255,
            1, 0.5, 0,      0.7216, 0.7294, 0.7216,
            0.5, 1, 0,      0.5843, 0.8392, 0.7569,
	        0.5, 0, 0,	    0.8000, 0.4157, 0.8667,
	        0, -1, 0,	    0, 0.1569, 0.3882,
	        -0.5, 0, 0,	    0.4745, 0.9882, 0.6706,
        ];


        var triangleVertexBufferObject = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, triangleVertexBufferObject);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(triangleVertices), this.gl.STATIC_DRAW);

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
    
    Render(option)
    {
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        
        switch(option)
        {
            case "Triangle":
            this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
            break;
            case "Strip":
            this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 6);
            break;
            case "Fan":
            this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, 6);
            break
        }
	
    }

}