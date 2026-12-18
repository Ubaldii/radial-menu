using System.Text.Json;
using RadialMenu.AspNetCore;

var geometry = new Dictionary<string, object>();
for (var n = 3; n <= 8; n++)
{
    var geo = new RadialMenuGeometry(n);
    geometry[n.ToString()] = Enumerable.Range(0, n).Select(i =>
    {
        var (x, y) = geo.Center(i);
        return new
        {
            slice = geo.Slice(i),
            arc = geo.Arc(i),
            center = $"{RadialMenuGeometry.N(x)},{RadialMenuGeometry.N(y)}",
            iconTranslate = $"{RadialMenuGeometry.N(x - 12)} {RadialMenuGeometry.N(y - 12)}",
        };
    }).ToArray();
}

Console.WriteLine(JsonSerializer.Serialize(new { geometry, icons = RadialMenuIcons.All }));
