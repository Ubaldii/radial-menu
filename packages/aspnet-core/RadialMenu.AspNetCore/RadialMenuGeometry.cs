using System.Globalization;

namespace RadialMenu.AspNetCore;

/// <summary>
/// Wheel geometry for an SVG viewBox of 360×360. The output is identical, character for
/// character, to the JavaScript implementations (checked by <c>npm test</c>).
/// </summary>
public sealed class RadialMenuGeometry
{
    public const int ViewBox = 360;
    public const double CX = 180, CY = 180, RInner = 90, ROuter = 165;
    private const double GapDeg = 2;

    private readonly double _sliceDeg;
    private readonly double _start;

    public RadialMenuGeometry(int count)
    {
        if (count < 3 || count > 8)
            throw new ArgumentOutOfRangeException(nameof(count), "A radial menu needs 3 to 8 sections.");
        _sliceDeg = 360.0 / count;
        _start = -90 - _sliceDeg / 2; // slice 0 centred at the top
    }

    /// <summary>Path of slice <paramref name="i"/> (annulus sector with a small gap on both sides).</summary>
    public string Slice(int i)
    {
        var a1 = _start + i * _sliceDeg + GapDeg / 2;
        var a2 = _start + (i + 1) * _sliceDeg - GapDeg / 2;
        var large = a2 - a1 > 180 ? 1 : 0;
        var p1 = Polar(RInner, a1);
        var p2 = Polar(ROuter, a1);
        var p3 = Polar(ROuter, a2);
        var p4 = Polar(RInner, a2);
        return $"M{P(p1)}L{P(p2)}A{N(ROuter)} {N(ROuter)} 0 {large} 1 {P(p3)}" +
               $"L{P(p4)}A{N(RInner)} {N(RInner)} 0 {large} 0 {P(p1)}Z";
    }

    /// <summary>Path of the outer arc that highlights slice <paramref name="i"/>.</summary>
    public string Arc(int i)
    {
        var r = ROuter + 6;
        var a1 = _start + i * _sliceDeg + GapDeg / 2 + 1;
        var a2 = _start + (i + 1) * _sliceDeg - GapDeg / 2 - 1;
        var large = a2 - a1 > 180 ? 1 : 0;
        return $"M{P(Polar(r, a1))}A{N(r)} {N(r)} 0 {large} 1 {P(Polar(r, a2))}";
    }

    /// <summary>Centre point of slice <paramref name="i"/>, where its icon sits.</summary>
    public (double X, double Y) Center(int i) =>
        Polar((RInner + ROuter) / 2, _start + (i + 0.5) * _sliceDeg);

    private static (double X, double Y) Polar(double r, double deg)
    {
        var a = deg * Math.PI / 180;
        return (Round3(CX + r * Math.Cos(a)), Round3(CY + r * Math.Sin(a)));
    }

    // Same rounding as JavaScript's +(v).toFixed(3)
    private static double Round3(double v) =>
        double.Parse(v.ToString("F3", CultureInfo.InvariantCulture), CultureInfo.InvariantCulture);

    /// <summary>Formats a number the way JavaScript does (shortest round-trip form).</summary>
    public static string N(double v) => v.ToString("R", CultureInfo.InvariantCulture);

    private static string P((double X, double Y) p) => N(p.X) + "," + N(p.Y);
}
