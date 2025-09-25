class Shapes
{
    constructor(CAP, TYPE, PROGRAM)
    {
        this.fill = TYPE;
        this.verticies = [];
        this.cur_verticies = 0;
        this.isFinished = false;
        this.vertex_cap = CAP;

        var canvas = document.getElementById('canvas');
        this.gl = canvas.getContext("webgl");
        this.program = PROGRAM;
        this.SetBuffer();
    }

    SetBuffer()
    {
        this.VertexBufferObject = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.VertexBufferObject);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.verticies), this.gl.STATIC_DRAW);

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
    }

    BindBuffer()
    {
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.VertexBufferObject);
        if(!this.isFinished) 
            { this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.verticies), this.gl.STATIC_DRAW); }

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

    }

}    

class Rect extends Shapes
{
    constructor(TYPE, PROGRAM)
    {
        super(4, TYPE, PROGRAM);
    }

    addPoint(pos, color)
    {  

        if(this.verticies.length == 0)
        {
            this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
            console.log(this.verticies[0], this.verticies[1]);

            this.cur_verticies++; 
        }
        else
        {
            var pos1 = [pos[0], this.verticies[1], 0, color[0], color[1], color[2]];
            var pos2 = [this.verticies[0], pos[1], 0, color[0], color[1], color[2]];
            var pos3 = [pos[0], pos[1], 0, color[0], color[1], color[2]];
            
            if(this.fill)
            {
                this.verticies.push(...pos1, ...pos2, ...pos3);
            }
            else
            {
                this.verticies.push(...pos1, ...pos3, ...pos2);
            }

            super.BindBuffer();
           
            this.isFinished = true;
            this.cur_verticies += 3;
        }
    }


    Render(pos, color)
    {
        if(this.isFinished)
        {
            super.BindBuffer();

            if(this.fill)
            {
                this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
            }
            else
            {
                this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.cur_verticies);
            }
        }
        
        else 
        {
            var pos1 = [pos[0], this.verticies[1], 0, color[0], color[1], color[2]];
            var pos2 = [this.verticies[0], pos[1], 0, color[0], color[1], color[2]];
            var pos3 = [pos[0], pos[1], 0, color[0], color[1], color[2]];

            if(this.fill)
            {
                this.verticies.push(...pos1, ...pos2, ...pos3);
                super.BindBuffer();
                this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
            }
            else
            {
                this.verticies.push(...pos1, ...pos3, ...pos2);
                super.BindBuffer();
                this.gl.lineWidth(5);
                this.gl.drawArrays(this.gl.LINE_LOOP, 0, 4);
            }

            this.verticies.splice(6);
 
        }
        
    }
}

class Line extends Shapes
{
    constructor(TYPE, PROGRAM)
    {
        super(0, TYPE, PROGRAM);
    }


    addPoint(pos, color)
    {
        this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
        this.cur_verticies++;
    }

    Render(pos, color)
    {
        if(this.isFinished)
        {
            super.BindBuffer();

            this.gl.drawArrays(this.gl.LINE_STRIP, 0, this.cur_verticies);
        }
        else
        {
            //Add temp vertex
            this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
            super.BindBuffer();

            this.gl.drawArrays(this.gl.LINE_STRIP, 0, this.cur_verticies+1);

            //Remove Temp Vertex
            this.verticies.splice(this.verticies.length - 6);

        }
    }

}

class Triangle extends Shapes
{
    constructor(TYPE, PROGRAM)
    {
        super(3, TYPE, PROGRAM);
    }

    addPoint(pos, color)
    {
        this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
        this.cur_verticies++;

        if(this.cur_verticies == this.vertex_cap) { this.isFinished = true; } 
    }

    Render(pos, color)
    {
        if(this.isFinished)
        {
            if(this.fill)
            {
                super.BindBuffer();
                this.gl.drawArrays(this.gl.TRIANGLES, 0, this.vertex_cap);
            }
            else
            {
                super.BindBuffer();
                this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.vertex_cap);
            }
        }
        else
        {
            //Add temp vertex
            this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
            super.BindBuffer();
            
            if(this.cur_verticies == 1)
            {
                this.gl.drawArrays(this.gl.LINE_STRIP, 0, this.cur_verticies+1);
            }
            else
            {
                if(this.fill)
                {
                    this.gl.drawArrays(this.gl.TRIANGLES, 0, this.cur_verticies+1);
                }
                else
                {
                    this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.cur_verticies+1);
                }
            }

            //Remove Temp Vertex
            this.verticies.splice(this.verticies.length - 6);
        }
    }
}


class Circle extends Shapes
{
    constructor(TYPE, PROGRAM)
    {
        super(2, TYPE, PROGRAM);
        
        var canvas = document.getElementById('canvas');
        this.ratio = canvas.width / canvas.height;
    }

    addPoint(pos, color)
    {
        this.cur_verticies++;
        if(this.cur_verticies == this.vertex_cap) 
        { 
            this.isFinished = true; 
            
            if(!this.fill) { this.verticies = []; }
            var r = Math.sqrt(Math.pow(pos[0] - this.verticies[0], 2) + Math.pow(pos[1] - this.verticies[1], 2));
            for(let i = 0; i <= 100; i++)
            {
                var angle = (2 * Math.PI / 100) * i; 
                var x = r * Math.cos(angle) + this.verticies[0];
                var y = r * Math.sin(angle) + this.verticies[1];
                this.verticies.push(x, y, 0, color[0], color[1], color[2]);
            }
                   
            return; 
        }

        this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
    }

    Render(pos, color)
    {
        if(this.isFinished)
        {
            if(this.fill)
            {
                super.BindBuffer();
                this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, this.verticies.length/6);
            }
            else
            {
                super.BindBuffer();
                this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.verticies.length/6);
            }
        }

        else
        {
            // Hold Original Array, if set to outline, make the vert array empty
            var temp = [...this.verticies];
            if(!this.fill) { this.verticies = []; }
            
            //Push circle verts to the vertex arr
            var r = Math.sqrt(Math.pow(pos[0] - temp[0], 2) + Math.pow(pos[1] - temp[1], 2));
            for(let i = 0; i <= 100; i++)
            {
                var angle = (2 * Math.PI / 100) * i; 
                var x = (r * Math.cos(angle) / this.ratio) + temp[0];
                var y = r * Math.sin(angle) + temp[1];
                this.verticies.push(x, y, 0, color[0], color[1], color[2]);
            }

            //Bind and Render Based on Fill/Outline
            super.BindBuffer();
            if(this.fill)
            {
                this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, this.verticies.length/6);
                console.log(this.verticies.length);
            }
            else
            {
                this.gl.lineWidth(5);
                this.gl.drawArrays(this.gl.LINE_STRIP, 0, this.verticies.length/6);
                console.log(this.verticies.length);
            }

            //Reset the vert array back to original
            this.verticies = [...temp];
        } 
    }
}

class Polygon extends Shapes
{

constructor(TYPE, PROGRAM)
    {
        super(0, TYPE, PROGRAM);
    }


    addPoint(pos, color)
    {
        this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
        this.cur_verticies++;
    }

	Render(pos, color)
    {
        if(this.isFinished)
        {
            super.BindBuffer();
		
		if(this.fill){ this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, this.cur_verticies); }
		else
		{
            		this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.cur_verticies);
		}
        }
        else
        {
            //Add temp vertex
            this.verticies.push(pos[0], pos[1], 0, color[0], color[1], color[2]);
            super.BindBuffer();
		
	if(this.cur_verticies == 1)
            {
                this.gl.drawArrays(this.gl.LINE_STRIP, 0, this.cur_verticies+1);
            }
		else
		{

            		if(this.fill){ this.gl.drawArrays(this.gl.TRIANGLE_FAN, 0, this.cur_verticies + 1); }
			else
			{
            			this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.cur_verticies + 1);
			}
		}

            //Remove Temp Vertex
            this.verticies.splice(this.verticies.length - 6);

        }
    }

}

