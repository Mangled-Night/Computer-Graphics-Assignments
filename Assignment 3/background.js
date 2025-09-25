class Enviornment
{
    constructor(X, Y, S)
    {
        this.x = X;
        this.y = Y;
        this.s = S;
        this.tag = "Enviornment";
    }

}

class Tree1 extends Enviornment
{
    constructor(X, Y, S)
    {
        super(X, Y, S);
    }

    Render()
    {
        var curX = this.x * this.s;
        var curY = this.y * this.s;

        ctx.fillStyle = "rgb(59, 40, 32)"
        ctx.fillRect(curX + (.35 * this.s), curY + (.5 * this.s), (.65 * 64 - .35 * this.s), (.5 * this.s));
        
        ctx.fillStyle = "rgba(42,126,25,1)"
        ctx.beginPath();
        ctx.arc(curX + (.5 * this.s), curY + (.4 * this.s), 20, 0, 360, false);
        ctx.fill();
    }
}

class Tree2 extends Enviornment
{
    constructor(X, Y, S)
    {
        super(X, Y, S);
    }

    Render()
    {
        var curX = this.x * this.s;
        var curY = this.y * this.s;

        ctx.fillStyle = "rgb(41, 28, 22)";
        ctx.fillRect(curX + (.45 * this.s), curY + (.5 * this.s), (.55 * this.s - .45 * this.s), (.5 * this.s));

        ctx.fillStyle = "rgb(30, 72, 8)";
        ctx.beginPath();

        //Left Spine
        ctx.moveTo(curX + (.45 * this.s), curY + (.8 * this.s));
        
            //out
        ctx.lineTo(curX + (.15 * this.s), curY + (.8 * this.s));
        //ctx.stroke();
        
            //in
        ctx.lineTo(curX + (.4 * this.s), curY + (.6 * this.s));
        //ctx.stroke();

            //out
        ctx.lineTo(curX + (.2 * this.s), curY + (.6 * this.s));
        //ctx.stroke();
            
            //in
        ctx.lineTo(curX + (.4 * this.s), curY + (.4 * this.s));
        //ctx.stroke();
            
            //out
        ctx.lineTo(curX + (.3 * this.s), curY + (.4 * this.s));
        //ctx.stroke();

        //Top
        ctx.lineTo(curX + (.5 * this.s), curY + (.15 * this.s));
        //ctx.stroke();

        //Right Spine

            //out
        ctx.lineTo(curX + (.7 * this.s), curY + (.4 * this.s));
        //ctx.stroke();
        
            //in
        ctx.lineTo(curX + (.6 * this.s), curY + (.4 * this.s));
        //ctx.stroke();

            //out
        ctx.lineTo(curX + (.8 * this.s), curY + (.6 * this.s));
        //ctx.stroke();

            //in
        ctx.lineTo(curX + (.6 * this.s), curY + (.6 * this.s));
        //ctx.stroke();

            //out
        ctx.lineTo(curX + (.85 * this.s), curY + (.8 * this.s));
        //ctx.stroke();
        
            //in
        ctx.lineTo(curX + (.45 * this.s), curY + (.8 * this.s));
        //ctx.stroke();
        
        //Finish and Fill
        ctx.fill();

    }

}


class Rock1 extends Enviornment
{
    constructor(X, Y, S)
    {
        super(X, Y, S);
    }

    Render()
    {
        var curX = this.x * this.s;
        var curY = this.y * this.s;

        //Mountain 1
        ctx.fillStyle = "rgb(196, 196, 196)";
        ctx.beginPath();
        ctx.moveTo(curX + (this.s * .04), curY + (this.s * .98));

        ctx.lineTo(curX + (this.s * .5), curY + (this.s * .1));
        //ctx.stroke();

        ctx.lineTo(curX + (this.s * .96), curY + (this.s * .98));
        //ctx.stroke();

        ctx.fill();

        //Mountain 2
        ctx.beginPath();
        ctx.fillStyle = "rgb(113, 113, 113)";
        ctx.moveTo(curX + (this.s * .99), curY + (this.s * .5));

        ctx.lineTo(curX + (this.s * .75), curY + (this.s * .2));
        //ctx.stroke();
        
        ctx.lineTo(curX + (this.s * .25), curY + (this.s * .98));
        //ctx.stroke();
        
        ctx.lineTo(curX + (this.s * .99), curY + (this.s * .98));
        //ctx.stroke();
        
        ctx.lineTo(curX + (this.s * .99), curY + (this.s * .5));
        //ctx.stroke();

        ctx.fill();

        //Mountain 3
        ctx.beginPath();
        ctx.fillStyle = "rgb(36, 36, 36)"
        ctx.moveTo(curX + (this.s * .8), curY + (this.s * .98));

        ctx.lineTo(curX + (this.s * .2), curY + (this.s * .17));
        //ctx.stroke();

        ctx.lineTo(curX + (this.s * .02), curY + (this.s * .65));
        //ctx.stroke();

        ctx.lineTo(curX + (this.s * .02), curY + (this.s * .98));
        //ctx.stroke();

        ctx.lineTo(curX + (this.s * .8), curY + (this.s * .98));
        //ctx.stroke();

        ctx.fill();

    }
}

class Rock2 extends Enviornment
{
    constructor(X, Y, S)
    {
        super(X, Y, S);
    }

    Render()
    {
        var curX = this.x * this.s;
        var curY = this.y * this.s;

        ctx.fillStyle = "rgb(55, 55, 55)";
        ctx.fillRect(curX + (this.s * .02), curY + (this.s * .02), this.s * .96, this.s * .96);

        ctx.beginPath();
        ctx.fillStyle = "rgb(117, 117, 117)";
        
        ctx.moveTo(curX + (this.s * .02), curY + (this.s * .96));
        ctx.arc(curX + (this.s * .02), curY + (this.s * .96), 15, 0, -Math.PI/2, true);
        //ctx.stroke();

        ctx.moveTo(curX + (this.s * .65), curY + (this.s * .55));
        ctx.arc(curX + (this.s * .65), curY + (this.s * .55), 20, 0, 2 * Math.PI, false);
        //ctx.stroke();

        ctx.moveTo(curX + (this.s * .02), curY + (this.s * .02));
        ctx.arc(curX + (this.s * .02), curY + (this.s * .02), 30, 0, Math.PI/2, false);
        //ctx.stroke();

        ctx.moveTo(curX + (this.s * .96), curY + (this.s * .02));
        ctx.arc(curX + (this.s * .96), curY + (this.s * .02), 16, Math.PI, Math.PI/2, true);
        //ctx.stroke();

        ctx.fill();
    }
}

class Background
{
    constructor(W, L, S)
    {
        this.w = W;
        this.l = L;
        this.s = S
    }

    Render()
    {

        ctx.fillStyle = "rgb(124, 205, 80)";
        ctx.lineWidth = 2;
        ctx.lineCap = "Square";
        ctx.fillRect(0, 0, this.w, this.l);

        for(let i = this.s; i < this.w; i+= this.s)
            {
                ctx.beginPath();

                //Line Along the y
                ctx.moveTo(i, 0);
                ctx.lineTo(i, this.l);
                ctx.stroke();
            }

            for(let i = this.s; i < this.l; i+= this.s)
            {
                ctx.beginPath();

                //Line along the x
                ctx.moveTo(0, i);
                ctx.lineTo(this.w, i);
                ctx.stroke();
            }
    }
}
