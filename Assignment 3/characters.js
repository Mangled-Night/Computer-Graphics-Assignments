class Characters
{
    constructor(x, y, s, img, w, h, hp, mhp, def, atk, m)
    {
        this.HP = hp;
        this.MHP = mhp;
        this.ATK = atk;
        this.DEF = def;
        this.X = x;
        this.Y = y;
        this.IMG = new Image();
        this.IMG.src = img; 
        this.S = s;
        this.M = m;
        this.W = w;
        this.H = h;
        this.attacked = false;
        this.attack_flicker = 0;
        this.show = true;

        this.M.layout[this.X][this.Y] = this;
    }

    Render() 
    { 
        if(this.IMG == null || !this.show) { this.attack_flicker--; this.show = true; return; }
        if(this.show && this.attack_flicker != 0) { this.show = false; }


        var curX = this.X * this.S;
        var curY = this.Y * this.S;
        
        if(this.IMG.complete)
        {
            ctx.drawImage(this.IMG, curX + (this.S * 0.02), curY + (this.S * 0.02), this.S * 0.96, this.S * 0.96);

        }
        else
        {
            this.IMG.onload = () => 
            {
                ctx.drawImage(this.IMG, curX + (this.S * 0.02), curY + (this.S * 0.02), this.S * 0.96, this.S * 0.96);
            };
        }

        ctx.fillStyle = "rgb(255, 255, 255)";
        ctx.fillRect(curX + (this.S * 0.2/2), curY - (this.S * 0.1), this.S * 0.8, this.S * 0.1);

        ctx.fillStyle = "rgb(255, 0, 0)"
        ctx.fillRect(curX + (this.S * 0.2/2), curY - (this.S * 0.1), (this.S * 0.8) * (this.HP / this.MHP), this.S * 0.1);
    }

    
    CollisionDetection(x_mov, y_mov)
    {
        var eval_cell = this.M.layout[this.X + x_mov][this.Y - y_mov];
        
        if(eval_cell == null) { return false; }
        else if(eval_cell.tag == "Enviornment") { return true; }
        else if(eval_cell.tag == "Consumable" && this.tag == "Hero")
        {
            eval_cell.del();
            this.HP += 25;
            if(this.HP > this.MHP) { this.HP = this.MHP; }
        }
        else if(eval_cell.tag == "Consumable" && this.tag == "Enemy") { return true; }
        else if(eval_cell.tag == "Enemy" || eval_cell.tag == "Hero")
        {
            if(this.tag == eval_cell.tag) { return true; } //Enemies Cannot attack Each Other. Only 1 hero
            eval_cell.attacked = true; 
            eval_cell.attack_flicker = 6;

            var dmg = this.ATK - eval_cell.DEF;
            dmg = (dmg >= 0) ? dmg : 0;

            console.log(dmg);
            
            eval_cell.HP -= dmg;
            if(eval_cell.HP <= 0) 
            { 
                eval_cell.HP = 0; 
                eval_cell.del(); 
                this.kills++;
            }

            return true;
        }
    }

    Move(x, y)
    {
        if (this.X + x >= this.W || this.X + x < 0) { return; }

        if (this.Y - y >= this.H || this.Y - y < 0) { return; }
        
        if (this.CollisionDetection(x, y)) { return; }

        this.M.layout[this.X][this.Y] = null;

        this.X += x;
        this.Y -= y;

        this.M.layout[this.X][this.Y] = this;
    }
    
    
    del()
    {
        this.tag = null;
    }
    

}

class Player extends Characters
{
    constructor(x, y, s, img, w, h, hp, mhp, def, atk, m)
    {
        super(x, y, s, img, w, h, hp, mhp, def, atk, m);
        window.onkeydown = (event) => this.keyDown(event);
        this.horizontal = 0;
        this.vertical = 0;
        this.movementDetected = false;
        this.movementDisabled = false;
        this.tag = "Hero";
        this.kills = 0;
    }

    keyDown(event)
    {
        /*
        console.log("The number of the key pressed:  "+event.keyCode+
        ",the string of the event code: "+String.fromCharCode(event.keyCode));    
        */
        if(this.movementDisabled) { return; }

        this.movementDetected = true;
        switch(String.fromCharCode(event.keyCode))
        {
            case "W":
            case '&':
                this.vertical = 1;
                break;
            
            case 'A':
            case "%":
                this.horizontal = -1;
                break;

            case "S":
            case "(":
                this.vertical = -1;
                break;
            
            case 'D':
            case "'":
                this.horizontal = 1;
                break;
        }
    }

    Update() 
    {
        this.movementDisabled = false;

        if(this.movementDetected)
        {
            this.movementDetected = false;
            this.movementDisabled = true;
            super.Move(this.horizontal, this.vertical);
            
            this.horizontal = this.vertical = 0;
            
        }
    }

    
}

class Enemy extends Characters
{
    constructor(x, y, s, img, w, h, hp, mhp, def, atk, m)
    {
        super(x, y, s, img, w, h, hp, mhp, def, atk, m);
        this.tag = 'Enemy';
        this.moveTimer = Math.floor(Math.random() * 3) + 1;
        this.curTimer = 0;
    }

    Update() 
    { 
        if(this.curTimer/1000 >= this.moveTimer || this.attacked)
        {

            this.curTimer = 0;
            
            var x = 0;
            var y = 0;


            if(this.attacked)
            {
                this.attacked = false;
                var attack = false;

                if(Math.random() <= 0.25)   
                {
                    x = y = 0;
                    var possibleDirections = [];

                    if (this.M.layout[this.X + 1][this.Y] == null) {
                        possibleDirections.push([1, 0]); 
                    }
                    if (this.M.layout[this.X - 1][this.Y] == null) {
                        possibleDirections.push([-1, 0]); 
                    }
                    if (this.M.layout[this.X][this.Y - 1] == null) {
                        possibleDirections.push([0, -1]);
                    }
                    if (this.M.layout[this.X][this.Y + 1] == null) {
                        possibleDirections.push([0, 1]); 
                    }

                    if (possibleDirections.length > 0) 
                    {
                        var randomIndex = Math.floor(Math.random() * possibleDirections.length);
                        var chosenDirection = possibleDirections[randomIndex];
                        x = chosenDirection[0]; 
                        y = chosenDirection[1]; 
                        attack = false; 
                    } 
                    else 
                    {
                        attack = true;
                    }
                    
                }
                else
                {
                    attack = true;
                }
                
                if(attack)
                {
                    x = y = 0;
                    if(this.M.layout[this.X + 1][this.Y - 0] != null) 
                    {
                        if(this.M.layout[this.X + 1][this.Y - 0].tag == "Hero")
                        {x = 1;}
                    }

                    if(this.M.layout[this.X + -1][this.Y - 0] != null) 
                    {
                        if(this.M.layout[this.X + -1][this.Y - 0].tag == "Hero")
                        {x = -1; }
                    }
                    
                    if(this.M.layout[this.X + 0][this.Y - 1] != null) 
                    {
                        if(this.M.layout[this.X + 0][this.Y - 1].tag == "Hero")
                        {y = 1; }
                    }
                    
                    if(this.M.layout[this.X + 0][this.Y - -1] != null) 
                    {
                        if(this.M.layout[this.X + 0][this.Y - -1].tag == "Hero")
                        {y = -1;}
                    }
                }
            }
                
            else
            {
                if(Math.random() >= 0.5) { x = (Math.random() >= 0.5) ? 1 : -1; }
                else if(Math.random() >= 0.5) {  y = (Math.random() >= 0.5) ? 1 : -1; }
            }

            super.Move(x, y);
        }
        else { this.curTimer += 16.67; }

    }
}

class Consumables
{
    constructor(X, Y, S, IMG)
    {
        this.x = X;
        this.y = Y;
        this.s = S;
        this.img = new Image();
        this.img.src = IMG;
        this.tag = "Consumable";
    }

    Render()
    {
        var curX = this.x * this.s;
        var curY = this.y * this.s;
        
        if(this.img.complete)
        {
            ctx.drawImage(this.img, curX + (this.s * 0.13), curY + (this.s * 0.13), this.s * 0.74, this.s * 0.74);

        }
        else
        {
            this.img.onload = () => 
            {
                ctx.drawImage(this.img, curX + (this.s * 0.13), curY + (this.s * 0.13), this.s * 0.74, this.s * 0.74);
            };
        }
    }
}

class HealthPotion extends Consumables
{
    constructor(X, Y, S, IMG)
    {
        super(X, Y, S, IMG);
    }

    del()
    {
        this.tag = null;
    }
}