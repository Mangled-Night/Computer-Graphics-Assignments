class GL
{
	constructor()
	{
		var canvas = document.getElementById('canvas');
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
		this.gl.shaderSource(vertexShader,
		document.getElementById("vertexShader").text);
		this.gl.shaderSource(fragmentShader,
		document.getElementById("fragmentShader").text);
		
		// Compile Shaders (Like in C/C++)
		this.gl.compileShader(vertexShader);
		if (!this.gl.getShaderParameter(vertexShader, this.gl.COMPILE_STATUS)) {
			console.error('ERROR compiling vertex shader!',
			this.gl.getShaderInfoLog(vertexShader));
			this.gl.deleteShader(vertexShader);
			return;
		}
		
		this.gl.compileShader(fragmentShader);
		if (!this.gl.getShaderParameter(fragmentShader, this.gl.COMPILE_STATUS)) {
			console.error('ERROR compiling fragment shader!',
			this.gl.getShaderInfoLog(fragmentShader));
			this.gl.deleteShader(fragmentShader);
			return;
		}
		
		// Make a this.Program and Link
		this.program = this.gl.createProgram();
		this.gl.attachShader(this.program, vertexShader);
		this.gl.attachShader(this.program, fragmentShader);
		
		this.gl.linkProgram(this.program);
		if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
			console.error('ERROR linking program!', 
				this.gl.getProgramInfoLog(this.program));
			return;
		}
		
		this.gl.validateProgram(this.program);
		if (!this.gl.getProgramParameter(this.program, this.gl.VALIDATE_STATUS)) {
			console.error('ERROR validating program!', 
				this.gl.getProgramInfoLog(this.program));
			return;
		}

		this.gl.useProgram(this.program);
		return [this.gl, this.program];
	}
}

class Shape
{
	static verticies = [];
	static uniformLoc = [];

	constructor(GL, PROGRAM)
	{
		this.gl = GL;
		this.program = PROGRAM;

		this.loc = [0.0, 0.0, 0.0];
		this.rot = [0.0, 0.0, 0.0];
		this.scl = [1.0, 1.0, 1.0];
		this.dir = [0.0, 0.0, 0.0];
	}
	
	static createBuffer(gl, program)
	{
		this.verticies = [
		//	x			y			z		r  g  b
			
			//Very Top
			0,			0.35, 		0,		1, 0, 0,

			//Top Part
			0.15, 		0.15, 		0,		0, 0, 0,
			0.09,		0.15, 		-0.15,	1, 0, 1,
			-0.09,		0.15, 		-0.15,	1, 0, 1,
			-0.15,  	0.15, 		0,		0, 0, 0,
			-0.09,		0.15, 		0.15,	0, 1, 0,
			0.09,		0.15, 		0.15,	0, 1, 0,
			0.15, 		0.15, 		0,		0, 0, 0,
			

			//Very Bottom
			0,			-0.35, 		0,		1, 0, 0,

			//Bottom Part
			0.15, 		-0.15, 		0,		0, 0, 0,
			0.09,		-0.15, 		-0.15,	1, 0, 1,
			-0.09,		-0.15, 		-0.15,	1, 0, 1,
			-0.15,  	-0.15, 		0,		0, 0, 0,
			-0.09,		-0.15, 		0.15,	0, 1, 0,
			0.09,		-0.15, 		0.15,	0, 1, 0,
			0.15, 		-0.15, 		0,		0, 0, 0,

			//Middle Part
			-0.15,  	0.15, 		0,		0, 0, 0,
			-0.15,  	-0.15, 		0,		0, 0, 0,
			-0.09,		0.15, 		-0.15,	1, 0, 1,
			-0.09,		-0.15, 		-0.15,	1, 0, 1,
			0.09,		0.15, 		-0.15,	1, 0, 1,
			0.09,		-0.15, 		-0.15,	1, 0, 1,
			0.15,	  	0.15, 		0,		0, 0, 0,
			0.15,	  	-0.15, 		0,		0, 0, 0,
			0.09,		0.15, 		0.15,	0, 1, 0,
			0.09,		-0.15, 		0.15,	0, 1, 0,
			-0.09,		0.15, 		0.15,	0, 1, 0,
			-0.09,		-0.15, 		0.15,	0, 1, 0,
			-0.15,  	0.15, 		0,		0, 0, 0,
			-0.15,  	-0.15, 		0,		0, 0, 0,
		];


		var triangleVertexBufferObject = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, triangleVertexBufferObject);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.verticies), gl.STATIC_DRAW);

		var positionAttribLocation = gl.getAttribLocation(program, 'vertPosition');
		var colorAttribLocation = gl.getAttribLocation(program, 'vertColor');

		gl.vertexAttribPointer(
			positionAttribLocation, // Attribute location
			3, // Number of elements per attribute
			gl.FLOAT, // Type of elements
			gl.FALSE,
			6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
			0 // Offset from the beginning of a single vertex to this attribute
		);

		gl.vertexAttribPointer(
			colorAttribLocation, // Attribute location
			3, // Number of elements per attribute
			gl.FLOAT, // Type of elements
			gl.FALSE,
			6 * Float32Array.BYTES_PER_ELEMENT, // Size of an individual vertex
			3 * Float32Array.BYTES_PER_ELEMENT // Offset from the beginning of a single vertex to this attribute
		);

		gl.enableVertexAttribArray(positionAttribLocation);
		gl.enableVertexAttribArray(colorAttribLocation);

		gl.enable(gl.DEPTH_TEST);

		// Set the default uniform values
		var translationLocation = gl.getUniformLocation(program, "loc");
		var rotationLocation = gl.getUniformLocation(program, "rot");
		var scaleLocation = gl.getUniformLocation(program, "scl");
		this.uniformLoc = [translationLocation, rotationLocation, scaleLocation];

		gl.uniform3fv(translationLocation, [0, 0, 0]);
		gl.uniform3fv(rotationLocation, [0, 0, 0]);
		gl.uniform3fv(scaleLocation, [1, 1, 1]);

	}

	Render()
	{
		var rRot = [
			this.rot[0] * (Math.PI / 180),  
			this.rot[1] * (Math.PI / 180), 
			this.rot[2] * (Math.PI / 180)
		];

		this.gl.uniform3fv(Shape.uniformLoc[0], this.loc);
		this.gl.uniform3fv(Shape.uniformLoc[1], rRot);
		this.gl.uniform3fv(Shape.uniformLoc[2], this.scl);

		this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, 8);
		this.gl.drawArrays(this.gl.TRIANGLE_FAN, 8, 8);
		this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 16, Shape.verticies.length/6);
	}

	Move()
	{
		var mag = Math.sqrt(Math.pow(this.dir[0], 2) + Math.pow(this.dir[1], 2) + Math.pow(this.dir[2], 2));
		var normDir = [this.dir[0]/mag, this.dir[1]/mag, this.dir[2]/mag];

		this.loc[0] += 0.05 * normDir[0];
		this.loc[1] += 0.05 * normDir[1];
		this.loc[2] += 0.05 * normDir[2];
	}
}





