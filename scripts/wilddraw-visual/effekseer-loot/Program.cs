using System.Reflection;
using Path = System.IO.Path;
using System.Runtime.Loader;
using Effekseer;
using Effekseer.Data;
using Effekseer.Data.Value;

// Original equipment-loot aura: rising motes, fine wisps, and rare gem glints.
// No texture/model/sound resources. Authored with the actual editor's Core API.
class Program
{
    static void Range(FloatWithRandom f,float min,float max){f.SetMin(min);f.SetMax(max);}
    static void Vec(Vector3DWithRandom v,float x1,float x2,float y1,float y2,float z1,float z2){Range(v.X,x1,x2);Range(v.Y,y1,y2);Range(v.Z,z1,z2);}
    static void Basic(Node n,string nome,int quantidade,int vidaMin,int vidaMax,float fade,AlphaBlendType blend){
        n.Name.SetValue(nome);n.CommonValues.MaxGeneration.Value.SetValue(quantidade);n.CommonValues.Life.SetMin(vidaMin);n.CommonValues.Life.SetMax(vidaMax);n.CommonValues.GenerationTime.SetCenter(1);n.CommonValues.GenerationTimeOffset.SetCenter(0);
        n.RendererCommonValues.AlphaBlend.SetValue(blend);n.RendererCommonValues.ZWrite.SetValue(false);n.RendererCommonValues.ZTest.SetValue(true);
        n.RendererCommonValues.FadeOutType.SetValue(RendererCommonValues.FadeOutMethod.WithinLifetime);n.RendererCommonValues.FadeOut.Frame.SetValue(fade);
    }
    static void Sprite(Node n,int r,int g,int b,int a,float minX,float maxX,float minY,float maxY){
        n.DrawingValues.Type.SetValue(RendererValues.ParamaterType.Sprite);n.DrawingValues.Sprite.Billboard.SetValue(RendererValues.BillboardType.RotatedBillboard);
        var sp=n.DrawingValues.Sprite;sp.Color.SetValue(RendererValues.SpriteParamater.ColorType.Fixed);sp.Color_Fixed_LL.SetValue(r,g,b,0);sp.Color_Fixed_LR.SetValue(r,g,b,0);sp.Color_Fixed_UL.SetValue(r,g,b,a);sp.Color_Fixed_UR.SetValue(r,g,b,a);sp.Position.SetValue(RendererValues.SpriteParamater.PositionType.Fixed);sp.Position_Fixed_UL.X.SetValue(-.12f);sp.Position_Fixed_UR.X.SetValue(.12f);n.LocationValues.Type.SetValue(LocationValues.ParamaterType.PVA);
        n.ScalingValues.Type.SetValue(ScaleValues.ParamaterType.PVA);Vec(n.ScalingValues.PVA.Scale,minX,maxX,minY,maxY,1,1);
        n.RotationValues.Type.SetValue(RotationValues.ParamaterType.PVA);Vec(n.RotationValues.PVA.Rotation,0,0,0,0,-180,180);Vec(n.RotationValues.PVA.Velocity,0,0,0,0,-8,8);
    }
    static void Author(string output){
        Core.Initialize();Core.New();
        // A soft rising rarity signal, designed to leave the physical chest legible.
        // Untinted white/cream particles; runtime tints by real item rarity.
        var motes=Core.Root.Children[0];Basic(motes,"Sopro de luz do tesouro",44,25,39,18,AlphaBlendType.Add);
        motes.CommonValues.GenerationTime.SetCenter(6);
        Sprite(motes,255,255,242,235,.065f,.095f,.10f,.18f);
        Vec(motes.LocationValues.PVA.Location,-.25f,.25f,.10f,.30f,-.20f,.20f);
        Vec(motes.LocationValues.PVA.Velocity,-.006f,.006f,.028f,.041f,-.004f,.004f);
        Vec(motes.LocationValues.PVA.Acceleration,0,0,-.0003f,-.0003f,0,0);
        Vec(motes.RotationValues.PVA.Velocity,0,0,0,0,-2.5f,2.5f);
        // Slender tapering light wisps, distinct from the combat impact ring.
        var strands=Core.Root.AddChild();Basic(strands,"Fios ascendentes de raridade",18,30,44,24,AlphaBlendType.Add);
        strands.CommonValues.GenerationTime.SetCenter(13);
        Sprite(strands,255,255,255,135,.055f,.095f,.24f,.41f);
        Vec(strands.LocationValues.PVA.Location,-.17f,.17f,.13f,.24f,-.17f,.17f);
        Vec(strands.LocationValues.PVA.Velocity,-.004f,.004f,.018f,.027f,-.004f,.004f);
        Vec(strands.RotationValues.PVA.Rotation,0,0,0,0,-12,12);
        Vec(strands.RotationValues.PVA.Velocity,0,0,0,0,-.2f,.2f);
        // Rare little bright crests near the chest. Slow, so they do not fight the HUD.
        var crests=Core.Root.AddChild();Basic(crests,"Cintilacao da gema",13,12,19,11,AlphaBlendType.Add);
        crests.CommonValues.GenerationTime.SetCenter(18);
        Sprite(crests,255,255,255,250,.095f,.14f,.12f,.18f);
        Vec(crests.LocationValues.PVA.Location,-.08f,.08f,.24f,.4f,-.12f,.12f);
        Vec(crests.LocationValues.PVA.Velocity,0,0,.015f,.024f,0,0);
        Vec(crests.RotationValues.PVA.Rotation,0,0,0,0,35,55);
        Vec(crests.RotationValues.PVA.Velocity,0,0,0,0,-1,1);
        Core.SaveAsXmlDocument(Core.Root).Save(output);Console.WriteLine("WD_EFFEKSEER_LOOT_PROJECT_OK "+output);
    }
    static int Main(string[] args){if(args.Length!=2)return 2;var lib=Path.GetFullPath(args[0]);AssemblyLoadContext.Default.Resolving+=(ctx,n)=>{var p=Path.Combine(lib,n.Name+".dll");return File.Exists(p)?ctx.LoadFromAssemblyPath(p):null;};Environment.SetEnvironmentVariable("PATH",lib+Path.PathSeparator+Environment.GetEnvironmentVariable("PATH"));try{Author(Path.GetFullPath(args[1]));return 0;}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
}
