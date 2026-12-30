using System.Reflection;
using Path = System.IO.Path;
using System.Runtime.Loader;
using Effekseer;
using Effekseer.Data;
using Effekseer.Data.Value;

// Original arrow contact: an amber shock ring, narrow hot sparks, and ochre fragments.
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
        Core.Initialize();Core.New();var ring=Core.Root.Children[0];Basic(ring,"Pulso de impacto / ouro antigo",1,15,15,10,AlphaBlendType.Add);
        ring.DrawingValues.Type.SetValue(RendererValues.ParamaterType.Ring);var r=ring.DrawingValues.Ring;r.Billboard.SetValue(RendererValues.BillboardType.Billboard);r.VertexCount.SetValue(48);r.Outer_Fixed.Location.X.SetValue(1.0f);r.Inner_Fixed.Location.X.SetValue(.77f);r.CenterRatio_Fixed.SetValue(.45f);r.OuterColor_Fixed.SetValue(255,154,50,0);r.CenterColor_Fixed.SetValue(255,214,124,185);r.InnerColor_Fixed.SetValue(255,194,80,0);
        ring.ScalingValues.Type.SetValue(ScaleValues.ParamaterType.SinglePVA);Range(ring.ScalingValues.SinglePVA.Scale,.10f,.10f);Range(ring.ScalingValues.SinglePVA.Velocity,.043f,.043f);
        var spark=Core.Root.AddChild();Basic(spark,"Fagulhas de metal quente",13,10,21,8,AlphaBlendType.Add);Sprite(spark,255,174,68,220,.018f,.034f,.065f,.13f);Vec(spark.LocationValues.PVA.Velocity,-.075f,.075f,.035f,.13f,-.075f,.075f);Vec(spark.LocationValues.PVA.Acceleration,0,0,-.008f,-.008f,0,0);
        var dust=Core.Root.AddChild();Basic(dust,"Fragmentos ocres",7,18,26,12,AlphaBlendType.Blend);Sprite(dust,174,139,88,150,.045f,.10f,.04f,.11f);Vec(dust.LocationValues.PVA.Velocity,-.045f,.045f,.025f,.07f,-.045f,.045f);Vec(dust.LocationValues.PVA.Acceleration,0,0,-.006f,-.006f,0,0);
        Core.SaveAsXmlDocument(Core.Root).Save(output);Console.WriteLine("WD_EFFEKSEER_PROJECT_OK "+output);
    }
    static int Main(string[] args){if(args.Length!=2)return 2;var lib=Path.GetFullPath(args[0]);AssemblyLoadContext.Default.Resolving+=(ctx,n)=>{var p=Path.Combine(lib,n.Name+".dll");return File.Exists(p)?ctx.LoadFromAssemblyPath(p):null;};Environment.SetEnvironmentVariable("PATH",lib+Path.PathSeparator+Environment.GetEnvironmentVariable("PATH"));try{Author(Path.GetFullPath(args[1]));return 0;}catch(Exception e){Console.Error.WriteLine(e);return 1;}}
}
